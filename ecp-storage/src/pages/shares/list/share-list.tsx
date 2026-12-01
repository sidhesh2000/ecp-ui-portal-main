import {
  ECPTableSearch,
  ECPBreadcrumb,
  ECPDivider,
  ECPGrid,
  ECPAccordian,
  ECPTable,
  ECPBackdrop,
  ECPSplitButtonV2,
  ECPIcon,
  ECPAlert,
  ConfirmDeleteModalModal,
  TypeDeleteModal,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import CreateShareForm from "../create-share-form/create-share-form";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import "./share-list.scss";
import { createShare, fetchSharesList, resetCreateStatus, resetUpdateStatus, updateShare, deleteShare, resetDeleteStatus, resetSharesGroupList } from "../../../slices/shares-list-slice";
import { resetRevertShareStatus, resetRulesStatus, resetSnapshotsStatus, resetExtendShareStatus, resetCreateSnapshotStatus, resetUpdateMetadataStatus } from "../../../slices/shares-action-slice";
import { fetchSharesDetail, resetShareDetails } from "../../../slices/shares-details.slice";
import RevertShareModal from "../modal/revert-share/revert-share-modal";
import ExtendShareModal from "../modal/extend-share/extend-share-modal";
import CreateShareSnapshotModal from "../modal/create-share-snapshot/create-share-snapshot-modal";
import EditMetaDataModal from "../modal/edit-share-metadata/edit-metadata";

export interface SharesDataType {
  share_id: string;
  name: string;
  description: string;
  metadata: React.ReactNode;
  metadataForSorting: string;
  size: string;
  status: string;
  protocol: string;
  visibility: string;
  share_network: string;
  share_group: string;
  share_group_id: string;
}

const SharesList = React.memo(() => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [rows, updateRows] = useState<SharesDataType[]>([]);
  const [loadingOperation, setLoadingOperation] = useState('');
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [expand, setExpand] = useState(false);
  const [editMode, setEditMode] = useState<'create' | 'edit'>('create');
  const [sharesId, setShareId] = useState<string>('');

  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");
  const [selectedShareData, setSelectedShareData] = useState<any>(null);


  const [isExtendModalOpen, setIsExtendModalOpen] = useState<boolean>(false);
  const [extendShareName, setExtendShareName] = useState<string>("");
  const [extendSize, setExtendSize] = useState<number>(0);
  const [isCreateSnapshotModalOpen, setIsCreateSnapshotModalOpen] = useState<boolean>(false);

  const [shareData, setShareData] = useState(
    {
      name: "",
      description: "",
      share_protocol: "",
      size_gib: 1,
      share_type_id: "",
      availability_zone: "",
      share_group_id: "",
      share_network_id: "",
      metadata: [],
      make_visible_for_all: false,
      share_source: "empty",
      snapshot_id: ""
    });

  type AlertType = 'success' | 'error' | 'info' | 'warning' | null;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: null,
  });



  const alertTimeoutRef = useRef<NodeJS.Timeout | null>(null);


  const showAlert = useCallback(
    (message: string, type: AlertType) => {

      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }
      setAlert({ message, type });
    },
    []);



  const handleDialogeModalOpen = (type: string) => {
    if (!type) return;
    setDialogType(type);
    setOpenModal(true);
    if (type === "singleDelete") {
      setDeleteType("delete_type");
    }
  };

  const handleDialogeModalClose = () => {
    setOpenModal(false);
    setSelectedShareData(null);
    dispatch(resetRevertShareStatus())
    dispatch(resetSnapshotsStatus())
    dispatch(resetUpdateMetadataStatus())
  };

  const handleExtendModalClose = () => {
    setIsExtendModalOpen(false);
    setExtendShareName("");
    setExtendSize(0);
    setSelectedShareData(null);
  };

  const handleCreateSnapshotModalClose = () => {
    setIsCreateSnapshotModalOpen(false);
    setSelectedShareData(null);
  };

  type RootState = ReturnType<typeof store.getState>;
  const sharesDetailStatus = useSelector(
    (state: RootState) => state?.sharesDetailsReducer?.status
  );
  const sharesDetailsStore = useSelector(
    (state: RootState) => state.sharesDetailsReducer?.items?.data
  );
  const storeData = useSelector((state: RootState) => state.sharesListReducer);
  const shareList = storeData?.items;
  const sharesDetails = sharesDetailsStore?.core;

  // Loading status calculation like volume-snapshots
  const loadingStatus = storeData?.status === 'loading' ||
    storeData?.createStatus === 'loading' ||
    storeData?.updateStatus === 'loading' ||
    storeData?.deleteStatus === 'loading' ||
    loadingOperation !== '';

    const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
    const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='manila');
    const permissionList= manilaPermissionList ? manilaPermissionList : userPermissionData;

    const isCreateShare=permissionList?.allowed_rules_grouped?.share?.includes("create");
    const isDetailLink=permissionList?.allowed_rules_grouped?.share?.includes("get");
    const isShareList=permissionList?.allowed_rules_grouped?.share?.includes("get_all");

    const isEditShare=permissionList?.allowed_rules_grouped?.share?.includes("update");
    const isCreateSnapshot=permissionList?.allowed_rules_grouped?.share?.includes("create_snapshot");
    const isDeleteShare=permissionList?.allowed_rules_grouped?.share?.includes("delete");
    const isExtendShare=permissionList?.allowed_rules_grouped?.share?.includes("extend");
    const isManageShare=permissionList?.allowed_rules_grouped?.share?.includes("access_get_all");
    const isEditShareMeta=permissionList?.allowed_rules_grouped?.share?.includes("update_share_metadata");  
           
    const isMoreOptionsEnabled = isExtendShare ||isDeleteShare || isCreateSnapshot || isEditShareMeta || isManageShare;  
    const isSplitBtnEnable= isEditShare || isMoreOptionsEnabled

  const handleAlertClose = useCallback(() => {
    if (alertTimeoutRef.current) {
      clearTimeout(alertTimeoutRef.current);
      alertTimeoutRef.current = null;
    }

    setAlert({ message: "", type: null });
  }, []);


  useEffect(() => {
    dispatch(resetShareDetails());
  }, []);

  // Handle navigation from share snapshot auto-expand accordion and pre-populate form
  useEffect(() => {
    const navigationState = location.state as any;
    if (navigationState?.openCreateForm) {
      setExpand(true);

      // Pre-populate form if snapshot data is provided
      if (navigationState.sourceSnapshot) {
        const snapshot = navigationState.sourceSnapshot;
        setShareData(prev => ({
          ...prev,
          name: `share-from-${snapshot.name || 'snapshot'}`,
          description: `Share created from snapshot: ${snapshot.name || snapshot.id}`,
          share_source: "snapshot",
          snapshot_id: snapshot.id || ""
        }));

        showAlert(`Form opened to create share from snapshot: ${snapshot.name}`, "info");
      }

      // Clear the navigation state to prevent re-triggering
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);


  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: Utils.translate("storage.shares.listingTable.name"),
      isLink: isDetailLink,
      link: "/storage/overview/details",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.shares.listingTable.description"),
    },
    {
      id: "metadata",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.shares.listingTable.metadata"),
    },
    {
      id: "size",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.shares.listingTable.size"),
    },
    {
      id: "status",
      type: "text",
      disablePadding: true,
      label: Utils.translate("storage.shares.listingTable.status"),
      isLink: false,
    },
    {
      id: "protocol",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.shares.listingTable.protocol"),
    },
    {
      id: "visibility",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.shares.listingTable.visibility"),
    },
    {
      id: "share_network",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.shares.listingTable.shareNetwork"),
    },
    {
      id: "share_group",
      type: "text",
      disablePadding: false,
      label: Utils.translate("storage.shares.listingTable.shareGroup"),
      isLink: true,
    },
    
    ...(isSplitBtnEnable ? [{
      id: "action",
      label: Utils.translate("storage.shares.listingTable.actions"),
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    }]:[]),
  ];

  const requestParam = {
    refresh: false,
  };

  useEffect(() => {
    if (!shareList || shareList.length === 0) {
      dispatch(fetchSharesList(requestParam));
    }
  }, [dispatch, shareList]);

  useEffect(() => {
    return (
      () => {
        dispatch(resetRulesStatus());
        dispatch(resetSnapshotsStatus())
        dispatch(resetRevertShareStatus())
        dispatch(resetExtendShareStatus())
        dispatch(resetCreateSnapshotStatus())
      }
    )
  }, []);


{isShareList && 
  useEffect(() => {
    if (storeData?.status === "succeeded" && shareList?.data) {
      const formattedRows = shareList?.data?.map((item: SharesDataType) => {

        // Create dynamic actions with item context
        const createActionsForItem = (item: SharesDataType) => [
      ...(isExtendShare ? [          {
            id: "action1",
            label: Utils.translate("storage.shares.actionButtons.extendShare"),
            isDisabled: false,
            onClick: () => {
              setSelectedShareData(item);
              setExtendShareName(item?.name);
              setExtendSize(parseInt(item?.size));
              setIsExtendModalOpen(true);
            },
          },]:[]),

          // @ts-ignore
          ...(item?.revert_to_snapshot_support == "True" ? [{
            id: "action2",
            label: Utils.translate("storage.shares.actionButtons.revertShare"),
            isDisabled: false,
            onClick: () => {
              setSelectedShareData(item);
              handleDialogeModalOpen("revertShare");
              dispatch(resetRevertShareStatus())
              dispatch(resetSnapshotsStatus())
            },
          }] : []),
       ...(isCreateSnapshot ? [
          {
            id: "action3",
            label: Utils.translate("storage.shares.actionButtons.createShareSnapshot"),
            isDisabled: false,
            onClick: () => {
              setSelectedShareData(item);
              setIsCreateSnapshotModalOpen(true);
            },
          }
          ]:[])
          ,
          ...(isManageShare ? [
                      {
            id: "action4",
            label: Utils.translate("storage.shares.actionButtons.manageRules"),
            isDisabled: false,
            onClick: () => {
              navigate(`/storage/alpha-file-storage/shares/manage-rules/${item.share_id}`, {
                state: { shareName: item?.name }
              });
            },
          },
          ]:[]),
          ...(isEditShareMeta ? [          {
            id: "action5",
            label: Utils.translate("storage.shares.actionButtons.editShareMetadata"),
            isDisabled: false,
            onClick: () => {
              handleDialogeModalOpen("editShareMetadata");
              setSelectedShareData(item);
            },
          },]:[]),

    ...(isDeleteShare ? [
      {
            id: "action6",
            label: Utils.translate("storage.shares.actionButtons.deleteShare"),
            isDisabled: false,
            onClick: () => {
              setSelectedShareData(item);
              handleDialogeModalOpen("singleDelete");
            },
            icon: (
              <span style={{ color: "#D81C35" }}>
                <ECPIcon iconName="trash" />
              </span>
            ),
            itemListColor: "#D81C35",
          },]:[])
        ];

        const actionsForItem = item?.status.toLocaleLowerCase() === "error"
          ? createActionsForItem(item).filter((a) => a.id === "action6")
          : createActionsForItem(item);

        // --- Metadata chips ---
        const metadataEntries = Object.entries(item?.metadata || {});
        const maxChips = 3;
        const chipsToShow = metadataEntries.slice(0, maxChips);
        const overflowEntries = metadataEntries.slice(maxChips);
        const hasOverflow = overflowEntries.length > 0;

        return {
          id: item?.share_id,
          share_id: item?.share_id,
          name: item?.name,
          description: item?.description,
          size: item?.size ? `${item.size} GiB` : '',
          status: item?.status,
          protocol: item?.protocol,
          visibility: item?.visibility,
          share_network: item?.share_network,
          metadata: (
            <div className="meta-cell">
              {chipsToShow?.length > 0 ? chipsToShow.map(([key, value], idx) => (
                <span key={`${key}-${idx}`} className="chip">
                  {`${key} = ${value}`}
                </span>
              )) : '-'}

              {hasOverflow && (
                <span className="chip-wrapper">
                  <span
                    className="chip chip-ellipsis"
                    aria-label="View more metadata"
                  >
                    <span className="dots">⋮</span>
                  </span>

                  <div className="chip-tooltip">
                    {overflowEntries.map(([k, v], i) => (
                      <span key={`${k}-${i}`} className="chip">
                        {`${k} = ${v}`}
                      </span>
                    ))}
                    <span className="chip-tooltip-caret" />
                  </div>
                </span>
              )}
            </div>
          ),
          metadataForSorting: Object.keys(item?.metadata || {}).join(':'),
          share_group: item?.share_group || '-',
          share_group_id: item?.share_group_id,
          action: (
            <ECPSplitButtonV2
              label={
                item?.status.toLocaleLowerCase() === "error"
                  ? "MANAGE RULES"
                  : "EDIT SHARE"
              }
              onMainBtnClick={() => {
                item?.status.toLocaleLowerCase() !== "error" ? editShare(item) :
                  navigate(`/storage/alpha-file-storage/shares/manage-rules/${item?.share_id}`, {
                    state: { shareName: item?.name, isDisable: true }
                  });
              }}
              onSecondBtnClick={() => {
                setSelectedShareData(item);
              }}
              actions={actionsForItem}
              mainBtnDisabled={!isEditShare}
              moreActionDisabled={!isMoreOptionsEnabled}
              disabled={!isSplitBtnEnable}
              startIcon
            />
          ),
        };
      });

      const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
      const end = Number(start) + Number(rowsPerPage)

      setAllTableData(formattedRows)
      updateRows(formattedRows?.slice(start, end));
    } else if (storeData?.status === "failed") {
      setLoadingOperation("");
      const errMsg = typeof storeData?.error === 'string'
        ? storeData?.error
        : storeData?.error?.details || storeData?.error?.message || storeData?.error?.error ||
        (typeof storeData?.error?.data === 'string' ? storeData?.error.data : 'Something went wrong');                    
        showAlert(errMsg?.details, "error");
      // dispatch(resetSharesList());

    }
  }, [dispatch, storeData?.status, shareList]);
}  

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    updateRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  //Sorting and Pagination
  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    if (orderBy || activeFilters.length > 0) {
      if (orderBy === 'metadata') {
        orderBy = 'metadataForSorting';
      }
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      updateRows(paginated);
      return setAllTableData(sorted);
    }
  };

  //Client search
  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      // Clear all filters
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(), // Unique ID
      column: item.column,
      value: item.value
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  }

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);


  const doClickCellLink = (rowInfo: any, _columnInfo: any) => {
    navigate(
      `/storage/alpha-file-storage/shares/details/${rowInfo?.share_id}`,
      {
        state: { name: rowInfo?.name },
      }
    );
  };

  const doRefresh = () => {
    showAlert("", null);  
    dispatch(fetchSharesList({ refresh: true }));
  };

  const handleCancel = () => {
    setShareData({
      "name": "",
      "description": "",
      "share_protocol": "",
      "size_gib": 1,
      "share_type_id": "",
      "availability_zone": "",
      "share_group_id": "",
      "share_network_id": "",
      "metadata": [],
      "make_visible_for_all": false,
      "share_source": "empty",
      "snapshot_id": ""

    });
    setEditMode('create');
    setExpand(false);
  }
  const handleHelp = () => {
    console.log('Help')
  }

  useEffect(() => {
    if (storeData?.createStatus === 'succeeded') {
      setLoadingOperation('');
      dispatch(fetchSharesList({ refresh: true }));
      setTimeout(() => {
        showAlert(storeData?.createdItems?.message || 'Share created successfully', "success");
      }, 2000);
      handleCancel();
      dispatch(resetCreateStatus());
    } else if (storeData?.createStatus === 'failed') {
      setLoadingOperation('');
      showAlert(storeData?.createError?.error?.details || 'Failed to create', "error");
      setTimeout(() => {
        dispatch(resetCreateStatus());
      }, 2000);
    }
  }, [storeData?.createStatus])

  useEffect(() => {
    if (storeData?.updateStatus === 'succeeded') {
      setLoadingOperation('');
      dispatch(fetchSharesList({ refresh: true }));
      setTimeout(() => {
        showAlert(storeData?.updatedItems?.message || 'Share updated successfully', "success");
      }, 2000);
      handleCancel();
      dispatch(resetUpdateStatus());
    } else if (storeData?.updateStatus === 'failed') {
      setLoadingOperation('');
      showAlert(storeData?.createError?.error?.details || 'Failed to update', "error");
      setTimeout(() => {
        dispatch(resetUpdateStatus());
      }, 2000);
    }
  }, [storeData?.updateStatus])

  useEffect(() => {
    if (storeData?.deleteStatus === 'succeeded') {
      setLoadingOperation('');
      dispatch(fetchSharesList({ refresh: true }));
      dispatch(resetDeleteStatus());
    } else if (storeData?.deleteStatus === 'failed') {
      setLoadingOperation('');
      showAlert(storeData?.deleteError?.error?.details || 'Failed to delete share', "error");
      setTimeout(() => {
        dispatch(resetDeleteStatus());
      }, 2000);
    }
  }, [storeData?.deleteStatus])

  const editShare = (item: SharesDataType) => {
    dispatch(resetShareDetails());
    setEditMode('edit');
    setShareId(item?.share_id)
    setExpand(true);
  }
  useEffect(() => {
    if (sharesDetailStatus === 'idle' && editMode === 'edit') {
      setLoadingOperation('Working...');
      dispatch(fetchSharesDetail({ sharesId }));
    } else if (sharesDetailStatus === 'succeeded' && editMode === 'edit') {
      // Extract numeric value from size (e.g., "1 GiB" -> 1)
      const sizeNumeric = sharesDetails?.size ? parseInt(sharesDetails.size.split(' ')[0]) : 1;

      // Determine share_source based on snapshot_id
      const shareSource = sharesDetails?.snapshot_id ? "snapshot" : "empty";
      const protocolOption = storeData?.protocolItems?.data?.protocols?.find(
        (item: any) => item?.label === sharesDetails?.protocol
      );
      const protocolValue = protocolOption?.value || sharesDetails?.protocol;
      const azOption = storeData?.AZItems?.data?.find(
        (item: any) => item?.name === sharesDetails?.availability_zone
      );
      const azValue = azOption?.id || sharesDetails?.availability_zone;

      const formattedShareData = {
        ...sharesDetails,
        size_gib: sizeNumeric,  // Convert "1 GiB" to just 1
        share_protocol: protocolValue,
        availability_zone: azValue,
        share_source: shareSource,
        metadata: sharesDetailsStore?.metadata
      };
      setShareData(formattedShareData);
      setLoadingOperation('');
    } else if (sharesDetailStatus === 'failed') {
      setLoadingOperation('');
    }
  }, [sharesDetailStatus, sharesDetails, editMode])

  const handleCreate = () => {
    if (editMode === 'edit' && sharesDetails?.id) {
      const obj = {
        name: shareData?.name,
        description: shareData?.description,
        visibility: 'private',
        shareId: sharesDetails?.id
      }
      setLoadingOperation('Working...');
      dispatch(updateShare(obj as any));
    } else {
      const obj = {
        ...shareData,
      };
      setLoadingOperation('Working...');
      dispatch(createShare(obj as any));
      try {
        // API call success will be handled by useEffect
      }
      catch (err) {
        //  handleCancel();
        const errorMessage = editMode === 'edit'
          ? "Error updating port."
          : "Error creating port.";
        showAlert(storeData?.createdItems?.message || errorMessage, 'error');
      }
    }
  }


  //single delete
  const handleSingleDelete = async () => {
    if (!selectedShareData) return;
    try {
      if (selectedShareData) {
        const res = await dispatch(deleteShare(selectedShareData?.share_id)).unwrap();
        showAlert(`${selectedShareData?.name} ${res?.status?.message}`, "success");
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
      setSelectedShareData(null);
    }
  };

  //row multiple delete logic




  //scroll to top 
  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"))
    }
  }, [loadingStatus]);
  // if (storeData?.status === "failed") return <div>Error: {storeData?.error}</div>;

  return (
    <>
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/storage/alpha-file-storage/shares"
          onNavigate={(path: any) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>


      {alert?.message && (
        <ECPGrid size={12}>
          <ECPAlert
            severity={alert?.type || "info"}
            message={alert?.message}
            onClose={handleAlertClose}  // Pass the handler here
          />
        </ECPGrid>
      )}
      { isCreateShare && 
      <ECPGrid size={12}>
        <ECPAccordian
          title={editMode === 'edit' ? "Edit Share" : "Create Share"}
          leftIcon={editMode === 'edit' ? "edit" : "add"}
          expanded={expand ?? false}
          handleExpand={() => {
            setExpand && setExpand((prev: boolean) => {
              const newExpandState = !prev;
              if (newExpandState) {
                // Call API when accordion opens
                dispatch(resetSharesGroupList());
              }
              return newExpandState;
            });
          }}
        >
          <CreateShareForm
            mode={editMode}
            expanded={expand ?? false}
            onCancel={() => { handleCancel() }}
            onHelp={() => { handleHelp() }}
            shareData={shareData}
            setShareData={setShareData}
            onCreate={handleCreate}
            readOnly={editMode === 'edit'}
          />
        </ECPAccordian>
      </ECPGrid>
      }

      <ECPGrid size={12}>
         {isShareList && 
        <ECPTableSearch
          columns={columns.filter(
            (col) =>
              col.id !== "action" &&
              col.id !== "select" &&
              col.type !== "action" &&
              col.id !== 'metadata' && col.type !== 'actionButton'
          )}
          data={rows}
          label="Columns"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />}
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPBackdrop
          statusText={loadingOperation || 'Loading...'}
          open={loadingStatus}
        />
        {isShareList && 
        <ECPTable
          columns={columns}
          rows={rows}
          showRefreshButton={true}
          showActionButton={true}
          showCheckBox={false}
          actionType="action"
          rowBtnLabel="ACTION"
          doRefresh={doRefresh}
          doClickCellLink={doClickCellLink}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={filteredData?.length > 0 ? filteredData?.length : shareList?.data?.length}
          pageSize={Utils?.constants?.pageSize || [10, 25, 50, 100]}
        />
}
      </ECPGrid>

      {/* Create Share Snapshot Modal */}
      <CreateShareSnapshotModal
        isOpen={isCreateSnapshotModalOpen}
        selectedShare={selectedShareData}
        closeModal={handleCreateSnapshotModalClose}
        handleRefresh={doRefresh}
        showAlert={showAlert}
      />

      {/* Extend Share Modal */}
      <ExtendShareModal
        isOpen={isExtendModalOpen}
        extendShareName={extendShareName}
        extendSize={extendSize}
        selectedShare={selectedShareData}
        closeModal={handleExtendModalClose}
        handleRefresh={doRefresh}
        showAlert={showAlert}
      />

      {/* Edit Modal */}
      <RevertShareModal
        isOpen={dialogType === "revertShare" && openModal}
        handleModalClose={handleDialogeModalClose}
        showAlert={showAlert}
        doRefresh={doRefresh}
        shareId={selectedShareData?.share_id}
      />

      {/* Edit Share Metadata Modal */}
      <EditMetaDataModal
        isOpen={dialogType === "editShareMetadata" && openModal}
        handleModalClose={handleDialogeModalClose}
        shareId={selectedShareData?.share_id}
        showAlert={showAlert}
        doRefresh={doRefresh}
        metadataSelection={selectedShareData?.metadata}
      />

      {/* delete modal for single delete only */}
      <TypeDeleteModal
        isOpen={
          dialogType === "singleDelete" &&
          deleteType === "delete_type" &&
          openModal
        }
        deleteItem={selectedShareData?.name}
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDeleteType}
      />
      <ConfirmDeleteModalModal
        isOpen={
          dialogType === "singleDelete" &&
          deleteType === "delete_confirm" &&
          openModal
        }
        handleDelete={handleSingleDelete}
        handleModalClose={handleDialogeModalClose}
      />
    </>
  );
});

export default SharesList;
