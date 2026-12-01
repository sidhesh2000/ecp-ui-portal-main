import { useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from 'react';
import './volume-snapshots.scss';
import { ECPBreadcrumb, ECPTable, ECPTableSearch, ECPGrid, ECPBackdrop, ECPDivider, ECPSplitButtonV2, ConfirmDeleteModalModal, TypeDeleteModal, ECPAlert, ECPTypography, ECPTooltip } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { bulkDeleteVolumeSnapshot, fetchVolumeSnapshotList, resetVolumeSnapshotDetails, singleDeleteVolumeSnapshot } from "../../../slices/volume-snapshot-slice";
import { Utils, sortTableData, applyClientSideFilters, applyPagination, convertSizeToBytes } from "ecp-utils-lib";
import type { AlertType, RootState } from "../../common/Types/commonTypes";
import type { ModalType, VolumeSnapshotListType, VolumeSnapshotRowType } from "./Type/types";
import VolumeSnapshotEditModal from "./Modal/volume-snapshot-edit";
import EditMetaDataModal from "./Modal/update-metadata/update-metaData-modal";
import { snapshotChartSummary } from "../../../slices/volume-action-slice";
import snapshotEncIcon from '../../../assets/Snapshot with ENC.svg'
import snapshotIcon from '../../../assets/Snapshot.svg'
import { fetchVolumeDetails, resetVolumeDetails } from "../../../slices/volume-details-slice";
import LunchInstanceInfo from "./Modal/launch-instance-info-poup/launch-instance-info";



export default function VolumeSnapshots() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();

  const volumeSnapshotListData = useSelector((state: RootState) =>
    state.volumeSnapshotReducer.items?.data);

  const volumeSnapshotStatus = useSelector(
    (state: RootState) => state?.volumeSnapshotReducer.status.volSnapshotListStatus
  );
  const volumeSnapshotError = useSelector((state: RootState) => state.volumeSnapshotReducer.error);

  const volumeSnapShotEditStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.items?.status?.volSnapShotEditStatus
  );
  const volSnapShotSingleDeleteStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.items?.status?.volSnapShotSingleDeleteStatus
  );

  const volSnapShotBulkDeleteStatus = useSelector(
    (state: RootState) =>
      state.volumeSnapshotReducer.items?.status?.volSnapShotBulkDeleteStatus
  );
  const volSSUpdateMetadataStatus = useSelector((state: RootState) => state.volumeSnapshotReducer.status.volSnapShotUpdateMetadata);

  const volumeStatus = useSelector(
    (state: RootState) => state?.volumeDetailsReducer.status
  );

  const ceateVolumeSnapshotStatus = useSelector(
    (state: RootState) => state?.volumeActionsReducer?.status?.ceateVolumeSnapshotStatus
  );

  console.log(ceateVolumeSnapshotStatus, "ceateVolumeSnapshotStatus")
  //permission-checklist
  const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'cinder');
  const permissionList = volumePermissionList ? volumePermissionList : userPermissionData;

  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionComputeData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionCompList = computePermissionList ? computePermissionList : userPermissionComputeData;


  const isLaunchInstance = permissionCompList?.allowed_rules_grouped?.os_compute_api?.includes("servers:create");
  const isGroupSnapshotDetails = permissionList?.allowed_rules_grouped?.group?.includes("get_group_snapshot");


  const isVolumeSnapshotList = permissionList?.allowed_rules_grouped?.volume?.includes("get_all_snapshots");
  const isVolumeSnapshotDetails = permissionList?.allowed_rules_grouped?.volume?.includes("get_snapshot");
  const isVolumeCreate = permissionList?.allowed_rules_grouped?.volume?.includes("create");
  const isVolSnapshotUpdateMetaData = permissionList?.allowed_rules_grouped?.volume?.includes("update_snapshot_metadata");
  const isVolSnapshotEdit = permissionList?.allowed_rules_grouped?.volume?.includes("update_snapshot");
  const isVolSnapshoDelete = permissionList?.allowed_rules_grouped?.volume?.includes("delete_snapshot");

  const isVolumeDetailsPermission = permissionList?.allowed_rules_grouped?.volume?.includes("get");

  const isSplitBtnEnable = isVolumeCreate || isLaunchInstance || isVolSnapshotUpdateMetaData || isVolSnapshotEdit || isVolSnapshoDelete;
  const isTableMoreActionBtnEnable = isLaunchInstance || isVolSnapshotUpdateMetaData || isVolSnapshotEdit || isVolSnapshoDelete;


  const [tableRows, setTableRows] = useState<VolumeSnapshotRowType[]>([]);
  //Sorting and Pagination
  const [allTableData, setAllTableData] = useState<VolumeSnapshotRowType[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [filteredData, setFilteredData] = useState<VolumeSnapshotRowType[]>([]); // Store filtered data
  const [activeFilters, setActiveFilters] = useState<any[]>([]);

  //data handling logic
  const [selectedRowIdData, setSelectedRowIdData] = useState<VolumeSnapshotListType | null>(null);
  const [bulkDelete, setBulkDelete] = useState<string[]>([]);
  const [isDeleteExist, setIsDeleteExist] = useState<boolean>(false);
  const [launchInstanceInfoOpen, setLaunchInstanceInfoOpen] = useState<boolean>(false);


  const columns: any[] = [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotName'),
      isLink: isVolumeSnapshotDetails,
      link: '/storage/alpha-block-storage/snapshots/snapshot-details'
    },
    {
      id: 'description',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotDesc'),
    },
    {
      id: 'size',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotSize'),
    },
    {
      id: 'status',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotStatus'),
    },
    {
      id: 'group_snapshot_name',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotGroupSnapName'),
      isLink: isGroupSnapshotDetails,
      link: '/storage/alpha-block-storage/group-snapshot/details'
    },
    {
      id: 'volume_name',
      type: 'text',
      disablePadding: false,
      label: Utils.translate('storage.volumeSnapshotListData.volumeSnapshotVolumeSnapName'),
      isLink: isVolumeDetailsPermission,
      link: '/storage/alpha-block-storage/volumes/details'
    },
    ...(isSplitBtnEnable ? [{
      id: 'actionButton',
      label: 'Action',
      type: 'actionButton',
      isLink: false,
      disablePadding: true,
      textalign: 'center'
    }] : []),
  ];



  const handleLaunchInstance = async () => {
    if (!selectedRowIdData?.volume_id) {
      return;
    }

    try {
      const response = await dispatch(
        fetchVolumeDetails({ volumeId: selectedRowIdData?.volume_id })
      ).unwrap();

      const bootable = response?.data?.specs?.bootable;

      if (bootable?.toLowerCase() === "yes") {
        navigate("/compute/instance/launch", {
          state: {
            isVolumeSnapshot: true,
            volSnapShotDetails: {
              ...selectedRowIdData,
            },
            launchRequestId: crypto.randomUUID()
          },
        });
      } else {
        setLaunchInstanceInfoOpen(true);
      }
    } catch (err: any) {
      showAlert(
        err?.error?.details ||
        err?.details ||
        err?.message ||
        "Unable to fetch volume details",
        "error"
      );
    }
  }

  const actionSelectType = [
    ...(isLaunchInstance &&
      // selectedRowIdData?.bootable?.toLowerCase() === "yes" &&
      selectedRowIdData?.status?.toLowerCase() === "available" &&
      selectedRowIdData?.volume_id !== "-"
      ? [
        {
          id: "action1",
          label: Utils.translate("storage.volumeSnapshotActionMenu.action1"),
          isDisabled: false,
          onClick: handleLaunchInstance
        }
      ]
      : []),
    (isVolSnapshotEdit &&
    {
      id: "action2",
      label: Utils.translate("storage.volumeSnapshotActionMenu.action2"),
      isDisabled: false,
      onClick: () => handleDialogeModalOpen("edit_snapshot"),
    }
    ),
    (isVolSnapshoDelete && selectedRowIdData?.group_snapshot_id === "-"
      &&
    {
      id: "action3",
      label: Utils.translate("storage.volumeSnapshotActionMenu.action3"),
      isDisabled: false,
      itemListColor: "#d32f2f",
      onClick: () => handleDialogeModalOpen("singleDelete"),
    }
    ),
    (isVolSnapshotUpdateMetaData &&
    {
      id: "action4",
      label: Utils.translate("storage.volumeSnapshotActionMenu.action4"),
      isDisabled: false,
      onClick: () => handleDialogeModalOpen("update_MetaData"),
    }
    ),
  ].filter(Boolean);

  const requestParam = {
    refresh: true
  }



  //modal logic
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

  const handleDialogeModalOpen = (type: ModalType) => {
    if (!type) return;
    setDialogType(type);
    setOpenModal(true);
    if (type === "singleDelete" || type === "bulkDelete") {
      setDeleteType("delete_type")
    }
  };
  const handleDialogeModalClose = () => {
    setOpenModal(false);
  };

  useEffect(() => {
    dispatch(resetVolumeSnapshotDetails());
    dispatch(resetVolumeDetails());
  }, [])
  //Fetch volumeSnap list
  useEffect(() => {
    if (volumeSnapshotStatus === "idle" && isVolumeSnapshotList) {
      dispatch(fetchVolumeSnapshotList({
        refresh: false
      }));
    } else if (volumeSnapshotStatus === "succeeded" && volumeSnapshotListData) {

      const formattedRows = volumeSnapshotListData?.map((item: any) => {
        if (item.status === 'DELETING') {
          setTimeout(() => {
            setIsDeleteExist(true);
          }, 15000)
        }

        const isEncrypted = item?.metadata?.enc?.toLowerCase() === "yes";
        const encryptionTooltip = isEncrypted ? "Snapshot with Encryption" : "Snapshot without Encryption";
        const selectedImage = isEncrypted ? snapshotEncIcon : snapshotIcon;

        return {
          id: item?.id,
          // name is JSX below, so keep a plain string copy for search / filter / sort
          name_text: item?.name,
          name: (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ECPTooltip
                title={encryptionTooltip}
                placement="top"
                arrow={true}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img
                    src={selectedImage}
                    alt={encryptionTooltip}
                    style={{
                      width: '24px',
                      height: '24px'
                    }}
                  />
                </span>
              </ECPTooltip>
              <ECPTypography
                variant="body2"
                sx={{
                  cursor: isVolumeSnapshotDetails ? "pointer" : "default",
                  userSelect: "text",
                  WebkitUserSelect: "text",
                  MozUserSelect: "text",
                  msUserSelect: "text"
                }}
              >
                {item?.name}
              </ECPTypography>
            </div>
          ),
          description: item?.description,
          size: item?.size,
          status: item?.status,
          group_snapshot_name: item?.group_snapshot_name,
          group_snapshot_id: item?.group_snapshot_id,
          volume_name: item?.volume_name,
          volume_id: item?.volume_id,
          actionButton:
            (
              <ECPSplitButtonV2
                label="CREATE VOLUME"
                actions={actionSelectType}
                disabled={item?.status === "DELETING" ? true : !isSplitBtnEnable ? true : false}
                onMainBtnClick={() => {
                  //create volume click
                  navigate("/storage/alpha-block-storage/volumes", {
                    state: {
                      openAccordion: "create",
                      snapshotDetails: {
                        snapshotName: item?.name,
                        volumeSourceOption: "snapshot",
                        snapshotId: item?.id
                      }
                    }
                  })
                }}
                onSecondBtnClick={() => {
                  setSelectedRowIdData(item)
                }}
                mainBtnDisabled={!isVolumeCreate}
                moreActionDisabled={!isTableMoreActionBtnEnable}
              />
            ),
        }
      });


      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(formattedRows)
      setTableRows(formattedRows?.slice(start, end));
    } else if (volumeSnapshotStatus === "failed") {

      const errMsg = typeof volumeSnapshotError === 'string'
        ? volumeSnapshotError
        : volumeSnapshotError?.details || volumeSnapshotError?.message || volumeSnapshotError?.error ||
        (typeof volumeSnapshotError?.data === 'string' ? volumeSnapshotError.data : 'Something went wrong');
      showAlert(errMsg, "error");
      // dispatch(resetVolumeSnapshotList());
    }
  }, [volumeSnapshotStatus, volumeSnapshotListData, dispatch, selectedRowIdData])

  //Pagination
  useEffect(() => {
    // Slice data for current page
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setTableRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);


  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (!columnInfo.isLink || !columnInfo.link) return;
    let finalPath = columnInfo.link;

    //  Volume Snapshot Details page
    if (columnInfo.id === "name") {
      navigate(`${finalPath}/${rowInfo?.id}`);
      return;
    }

    //  Volume Details page
    if (columnInfo.id === "volume_name") {
      navigate(`${finalPath}/${rowInfo?.volume_id}`);
      return;
    }

    //  Group Snapshot Name link
    if (columnInfo.id === "group_snapshot_name") {
      navigate(`${finalPath}/${rowInfo?.group_snapshot_id}`);
      return;
    }

    // Default fallback
    navigate(`${finalPath}/${rowInfo?.id}`);
  };


  //Refresh
  const doRefresh = async () => {
    try {
      showAlert("", null);
      dispatch(fetchVolumeSnapshotList(requestParam));
    } catch (err: any) {
      showAlert(err?.status?.code ? `${err?.status?.code} : ${err?.status?.message}` : "Unable to refresh", "error");
    }
  }


  //===pagination page Change===//
  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    if (orderBy || activeFilters.length > 0) {
      // name is JSX now, so sort on the plain-string copy
      const sortKey = orderBy === "name" ? "name_text" : orderBy;
      let sorted = allTableData;
      if (orderBy === 'size') {
        sorted = [...allTableData].sort((a, b) => {
          const aBytes = convertSizeToBytes(a[orderBy]?.toString() || '0');
          const bBytes = convertSizeToBytes(b[orderBy]?.toString() || '0');
          return order === 'asc' ? aBytes - bBytes : bBytes - aBytes;
        });
      } else {
        sorted = sortTableData(allTableData, order, sortKey);
      }
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      setTableRows(paginated);
      return setAllTableData(sorted);
    }
  };

  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      // Clear all filters
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    // Convert search data to filter format
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(), // Unique ID
      // name is JSX now, so filter on the plain-string copy
      column: item.column === "name" ? "name_text" : item.column,
      value: item.value
    }));
    // Set new filters (this triggers the useEffect below to apply filtering)
    setActiveFilters(newFilters);
    setPageNumber(1);
  }

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    if (filtered.length <= rowsPerPage) {
      setTableRows(filtered);
      setPageNumber(1);
    } else {
      setTableRows(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  // ECPTableSearch needs a plain-string name to search on
  const searchRows = useMemo(
    () => tableRows.map((r: any) => ({ ...r, name: r.name_text })),
    [tableRows]
  );


  const loadingStatus = volumeSnapshotStatus === 'loading' ||
    volumeStatus === 'loading' ||
    volumeSnapShotEditStatus === 'loading' ||
    volSnapShotSingleDeleteStatus === "loading" ||
    volSnapShotBulkDeleteStatus === "loading" ||
    volSSUpdateMetadataStatus === "loading" ||
    ceateVolumeSnapshotStatus === "loading";

  // for alert generation
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });



  // Show success/error Status notification alert
  // const showAlert = useCallback(
  //   (message: string, type: AlertType) => {
  //     setAlert({ message, type });
  //   },
  //   [alert]
  // );
  const showAlert = useCallback(
    (message: string | any, type: any) => {
      // Ensure message is always a string
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });

      // Reset instance action state after showing alert
      // dispatch(resetInstanceAction());
    },
    [dispatch] // Add dispatch to dependency array
  );

  
  //single delete
  const handleSingleDelete = async () => {
    if (!selectedRowIdData) return;
    try {
      if (selectedRowIdData) {
        const res = await dispatch(singleDeleteVolumeSnapshot(selectedRowIdData?.id)).unwrap();
        doRefresh();
        dispatch(snapshotChartSummary());
        showAlert(`${selectedRowIdData.name} ${res?.status?.message}`, "success");
      }

    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to delete",
        "error"
      );
    } finally {
      handleDialogeModalClose();
      setSelectedRowIdData(null);
    }
  };

  //row multiple delete logic
  const handleBulkDelete = async () => {
    try {
      const payload = { snapshot_ids: bulkDelete };
      const res = await dispatch(bulkDeleteVolumeSnapshot(payload)).unwrap();
      doRefresh();
      showAlert(`${bulkDelete.length} ${res?.status?.message}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to delete",
        "error"
      );
    } finally {
      handleDialogeModalClose();
      setBulkDelete([]);
    }
  };

  //multi table delete handler
  const doDelete = (selectedRows: any) => {
    //handling excluded row logic
    const hasGroupSnapshot = volumeSnapshotListData?.filter((el: VolumeSnapshotListType) => el.group_snapshot_id !== "-");
    const idToName = new Map<string, string>(hasGroupSnapshot?.map((el: VolumeSnapshotListType) => [el.id, el.name]));
    const excludedIdSet = new Set(hasGroupSnapshot?.map((el: VolumeSnapshotListType) => el.id));
    const excludedIds = selectedRows?.filter((id: string) => excludedIdSet.has(id));
    if (excludedIds.length > 0) {
      const excludedNames = excludedIds.map((id: string) => idToName.get(id));
      showAlert(`${excludedNames?.length > 1 ? excludedNames.join(",") : excludedNames[0]} cannot be deleted as there are group snapshot(s) associated. Please unselect to continue`, "error");
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
    else {
      setBulkDelete(selectedRows);
      handleDialogeModalOpen("bulkDelete");
    }

  };

  useEffect(() => {
    if (isDeleteExist) {
      doRefresh();
      dispatch(snapshotChartSummary());
      setIsDeleteExist(false);
    }
  }, [isDeleteExist]);

  //create-snapshot redirect from volume
  useEffect(() => {
    if (state?.sucessMsg) {
      showAlert(`${state?.sucessMsg}`, "success");
      doRefresh();
    }
  }, [])

  //watch for create volume snapshot success status
  useEffect(() => {
    if (ceateVolumeSnapshotStatus === "succeeded" && !loadingStatus) {
      showAlert("Volume snapshot created successfully", "success");
      // doRefresh();
    }
  }, [ceateVolumeSnapshotStatus, dispatch,]);

  //scroll to top 
  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);



  // if (volumeSnapshotStatus === 'failed') return <div>Error: {volumeSnapshotError}</div>;
  return (
    <>
      <ECPGrid size={12}>

        <ECPBreadcrumb
          pathname='/storage/alpha-block-storage/snapshot'
          onNavigate={(path: any) => navigate(path)} />

        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {!loadingStatus && alert.message && (
        <ECPGrid size={alert.message.length > 90 ? 8 : 5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
          />
        </ECPGrid>
      )}



      <ECPGrid size={12}>
        {isVolumeSnapshotList &&
          <ECPTableSearch
            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action' && col.id !== 'actionButton')}
            data={searchRows}
            label='Columns'
            allowEmpty={false}
            onFilter={getSearchDetail}
          />
        }
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop open={loadingStatus} />
        {isVolumeSnapshotList &&
          <ECPTable
            columns={columns}
            rows={tableRows}
            showRefreshButton
            showActionButton={true}
            showDeleteButton={false}
            showCheckBox={false}
            doRefresh={doRefresh}
            doDelete={doDelete}
            doClickCellLink={isVolumeSnapshotDetails ? doClickCellLink : undefined}
            actionType="action"
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={activeFilters.length > 0 ? filteredData.length : allTableData.length}
            pageSize={Utils?.constants?.pageSize}
          />
        }
      </ECPGrid>

      {/* Modals */}
      {/* Edit Modal */}
      <VolumeSnapshotEditModal
        isOpen={dialogType === "edit_snapshot" && openModal}
        handleModalClose={handleDialogeModalClose}
        showAlert={showAlert}
        doRefresh={doRefresh}
        editRowData={selectedRowIdData ? { id: selectedRowIdData.id, name: selectedRowIdData?.name, description: selectedRowIdData?.description, encrypted: selectedRowIdData?.metadata?.enc } : { id: "", name: "", description: "", encrypted: "" }}
      />

      {/* delete lev 1*/}
      <TypeDeleteModal
        isOpen={
          (dialogType === "singleDelete" || dialogType === "bulkDelete") &&
          deleteType === "delete_type" &&
          openModal
        }
        deleteItem={
          dialogType === "singleDelete"
            ? selectedRowIdData?.name
            : bulkDelete.length
        }
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDeleteType}
      />
      {/* delete lev 2 */}
      <ConfirmDeleteModalModal
        isOpen={
          (dialogType === "singleDelete" || dialogType === "bulkDelete") &&
          deleteType === "delete_confirm" &&
          openModal
        }
        handleDelete={
          dialogType === "singleDelete" ? handleSingleDelete : handleBulkDelete
        }
        handleModalClose={handleDialogeModalClose}
      />

      {/* Update meta data modal */}
      <EditMetaDataModal
        isOpen={dialogType === "update_MetaData" && openModal}
        handleModalClose={handleDialogeModalClose}
        showAlert={showAlert}
        snapshotId={selectedRowIdData?.id}
      />
      <LunchInstanceInfo
        isOpen={launchInstanceInfoOpen}
        handleModalClose={setLaunchInstanceInfoOpen}
      />
    </>
  );
}