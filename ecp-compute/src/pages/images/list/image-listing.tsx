import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { store } from "ecp-store/store";
import {
  ECPTable,
  ECPBackdrop,
  ECPTableSearch,
  ECPGrid,
  ECPBreadcrumb,
  ECPDivider,
  ECPSplitButtonV2,
  ECPMuiIcon,
  TypeDeleteModal,
  ConfirmDeleteModalModal,
  ECPAlert,
  ECPBox,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  deleteImage,
  fetchImageList,
  resetImgDetails
} from "../../../slices/image-list-slice";
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
  convertSizeToBytes
} from "ecp-utils-lib";
import { ECPButton } from "ecp-design-system";
import type { AlertType, ImageType, ModalType } from "../type/types";
import EditMetaDataModal from "./modal/edit-metaData-modal";
import { roundUpSize } from "../utils/helper";

interface ServerGroupRow {
  id: number;
  name: string;
  os_type?: string;
  type: string;
  status?: string;
  visibility?: string;
  protected?: string;
  disk_format?: string;
  size?: string;
}
const ImageListing = React.memo(() => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();

  const [rows, updateRows] = useState<ServerGroupRow[]>([]);
  type RootState = ReturnType<typeof store.getState>;
  const imageList = useSelector(
    (state: RootState) => state.imageListReducer?.items
  );
  const status = useSelector(
    (state: RootState) => state?.imageListReducer?.status
  );

  const updateMetaDataImageStatus = useSelector(
    (state: RootState) => state.imageListReducer?.apiStatus?.updateMetaDataImage
  );

  const deleteImgStatus = useSelector(
    (state: RootState) => state.imageListReducer?.apiStatus?.deleteImg
  );
  const bulkDeleteImgStatus = useSelector(
    (state: RootState) => state.imageListReducer?.apiStatus?.bulkDeleteImg
  );

  const savedPage = useSelector(
    (state: RootState) => state.imageListReducer?.pageNumber ?? 1
  );
  const savedPer = useSelector(
    (state: RootState) => state.imageListReducer?.rowsPerPage ?? 10
  );

  //permission-checklist
  const imagePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.glancePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'glance');
  const permissionList = imagePermissionList ? imagePermissionList : userPermissionData;
  //volume permission
  const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
  const userCinderPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'cinder');
  const volPermissionList = volumePermissionList ? volumePermissionList : userCinderPermissionData;
  ///compute permission
  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionComputeData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionCompList = computePermissionList ? computePermissionList : userPermissionComputeData;


  const isImgList = permissionList?.allowed_rules?.includes("get_images");
  const isImgDetails = permissionList?.allowed_rules?.includes("get_image");
  const isCreateImg = permissionList?.allowed_rules?.includes("add_image");
  //imgae action permission
  const isLaunchInstance = permissionCompList?.allowed_rules_grouped?.os_compute_api?.includes("servers:create");
  const isVolumeCreate = volPermissionList?.allowed_rules_grouped?.volume?.includes("create_from_image");
  const isEditImg = permissionList?.allowed_rules?.includes("modify_image");
  const isUpdateMetaDataImg = permissionList?.allowed_rules?.includes("modify_metadef_object");
  const isDeleteImg = permissionList?.allowed_rules?.includes("delete_image");

  const isTableMoreActionEnable = isVolumeCreate || isEditImg || isUpdateMetaDataImg || isDeleteImg;
  const isSplitBtnEnable = isLaunchInstance || isVolumeCreate || isEditImg || isUpdateMetaDataImg || isDeleteImg;

  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(savedPage);
  const [rowsPerPage, setRowsPerPage] = useState<any>(savedPer);
  const [activeFilters, setActiveFilters] = useState([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  //modal logic
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

  //data handling logic
  const [selectedRowIdData, setSelectedRowIdData] = useState<ImageType | null>(
    null
  );


  //alert state
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
      isLink: isImgDetails,
      link: "/compute/images/details",
    },
    {
      id: "type",
      type: "text",
      disablePadding: false,
      label: "Type",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "visibility",
      type: "text",
      disablePadding: false,
      label: "Visibility",
    },
    {
      id: "protected",
      type: "text",
      disablePadding: false,
      label: "Protection",
    },
    {
      id: "disk_format",
      type: "text",
      disablePadding: false,
      label: "Disk Format",
    },
    {
      id: "size",
      type: "text",
      disablePadding: false,
      label: "Size",
    },
    ...(isSplitBtnEnable ? [{
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    }] : []),
  ];

  const formatChecker = (format: string) => {
    if (format !== "AKI" && format !== "ARI") {
      return true;
    }
  }
  const getActionSelectType = (rowData: ImageType) =>
    [
      formatChecker(rowData?.disk_format) &&
      isVolumeCreate && {
        id: "action1_create_volume",
        label: "Create Volume",
        onClick: () =>
          navigate("/storage/alpha-block-storage/volumes", {
            state: {
              isImgredirect: {
                openAccordion: "create",
                imageName: rowData?.name,
                volumeSourceOption: "image",
                imageId: rowData?.id,
                availabilityZone: "zone1",
              },
            },
          }),
      },
      formatChecker(rowData?.disk_format) &&
      isEditImg && {
        id: "action2_edit_image",
        label: "Edit Image",
        onClick: () => navigate(`/compute/images/edit/${rowData.id}`),
      },
      isUpdateMetaDataImg && {
        id: "action3_update_metadata",
        label: "Update Metadata",
        onClick: () => handleDialogeModalOpen("update_MetaData"),
      },
      rowData?.protected === "No" &&
      isDeleteImg && {
        id: "action4_delete",
        label: "Delete",
        icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
        itemListColor: "#d32f2f",
        onClick: () => handleDialogeModalOpen("singleDelete"),
      },
    ].filter(Boolean)
    ;




  const expandableFields = [
    {
      label: "ID",
      value: "id",
    },
    {
      label: "Min. Disk",
      value: "min_disk",
    },
    {
      label: "Min. RAM",
      value: "min_ram",
    },
  ];

  const handleDialogeModalOpen = (type: ModalType) => {
    if (!type) return;
    setDialogType(type);
    setOpenModal(true);
    if (type === "singleDelete") {
      setDeleteType("delete_type");
    }
  };
  const handleDialogeModalClose = () => {
    setOpenModal(false);
  };

  const loadingStatus =
    status === "loading" ||
    updateMetaDataImageStatus === "loading" ||
    deleteImgStatus === "loading" ||
    bulkDeleteImgStatus === "loading";

  // Alert logic -- Show success/error Status notification alert
  const showAlert = useCallback(
    (message: string, type: AlertType) => {
      setAlert({ message, type });
    },
    [alert]
  );
  

  //single delete
  const handleSingleDelete = async () => {
    if (!selectedRowIdData) return;
    try {
      if (selectedRowIdData) {
        const res = await dispatch(deleteImage(selectedRowIdData?.id)).unwrap();
        doRefresh();
        showAlert(
          `${selectedRowIdData.name} ${res?.status?.message}`,
          "success"
        );
      }
    } catch (err: any) {
      const errorMsg = typeof (err?.error?.details) === "string" ? err?.error?.details : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to delete",
        "error"
      );
    } finally {
      handleDialogeModalClose();
      setSelectedRowIdData(null);
    }
  };



  useEffect(() => {
    dispatch(resetImgDetails());
  }, [dispatch]);


  useEffect(() => {
    if (status === "idle" && isImgList) {
      dispatch(fetchImageList({ refresh: false }));
    } else if (status === "succeeded" && imageList?.data) {
      const tempData: ServerGroupRow[] =
        imageList?.data?.map((list: any) => ({
          id: list?.id,
          name: list?.name,
          // os_type: list?.os_type,
          type: list?.type,
          status: list?.status,
          visibility: list?.visibility,
          protected: list?.protected,
          disk_format: list?.disk_format,
          size: list?.size,
          min_ram: list?.min_ram,
          min_disk: list?.min_disk,
          actionButton: (
            <ECPSplitButtonV2
              label={formatChecker(list?.disk_format) ? "LAUNCH" : "EDIT IMAGE"}
              actions={getActionSelectType(list)}
              onMainBtnClick={() => {
                if (formatChecker(list?.disk_format)) {
                  navigate("/compute/instance/launch", {
                    state: {
                      isImage: true,
                      imgDetails: {
                        ...list
                      },
                      imgSize: roundUpSize(Number(list?.size?.split(' ')[0])),
                      launchRequestId: crypto.randomUUID()
                    }
                  })
                }
                else {
                  navigate(`/compute/images/edit/${list.id}`)
                }
              }}
              onSecondBtnClick={() => {
                setSelectedRowIdData(list);
              }}
              mainBtnDisabled={formatChecker(list?.disk_format) && !isLaunchInstance ? true : !formatChecker(list?.disk_format) && !isEditImg ? true : false}
              moreActionDisabled={!isTableMoreActionEnable}
            />
          ),
        })) || [];
      const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
      const end = Number(start) + Number(rowsPerPage);
      setAllTableData(tempData);
      updateRows(tempData?.slice(start, end));
    }
  }, [status, dispatch]);

  useEffect(() => {
    const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
    const end = Number(start) + Number(rowsPerPage);
    updateRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (!columnInfo.isLink || !columnInfo.link) return;
    let finalPath = columnInfo.link;

    if (columnInfo.id === "name") {
      navigate(`${finalPath}/${rowInfo?.id}`);
    }
  };

  const doRowAction = (rowInfo: any, action: any) => {
    if (action.id === "view") {
      navigate(`/compute/images/details/${rowInfo.id}`);
    }
  };

  const doRefresh = () => {
    dispatch(fetchImageList({ refresh: true }));
  };

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    if (orderBy || activeFilters.length > 0) {
      // const sorted = sortTableData(allTableData, order, orderBy);
      let sorted = allTableData;
      // Custom sorting for size field
      if (orderBy === 'size') {
        sorted = [...allTableData].sort((a, b) => {
          const aBytes = convertSizeToBytes(a.size);
          const bBytes = convertSizeToBytes(b.size);
          return order === 'asc' ? aBytes - bBytes : bBytes - aBytes;
        });
      } else {
        sorted = sortTableData(allTableData, order, orderBy);
      }
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      updateRows(paginated);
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
      column: item.column,
      value: item.value,
    }));
    // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  //refresh after create check
  useEffect(() => {
    if (state?.refresh) {
      doRefresh();
      showAlert(state?.successMsg, "success");
    }
  }, []);

  //scroll to top 
  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  return (
    <>
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/compute/images"
          onNavigate={(path: any) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>
      <ECPBackdrop open={loadingStatus ? true : false} />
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
        <ECPBox sx={{ display: "flex", justifyContent: "space-between" }}>
          {isImgList &&
            <ECPTableSearch
              columns={columns.filter(
                (col) =>
                  col.id !== "action" &&
                  col.id !== "select" &&
                  col.type !== "action" && col.id !== 'actionButton'
              )}
              data={rows}
              label="Columns"
              allowEmpty={false}
              onFilter={getSearchDetail}
            />
          }
          <ECPBox>
            {isCreateImg &&
              <ECPButton
                iconName="AddCircleOutline"
                label="CREATE IMAGE"
                onClick={() => navigate("/compute/images/create")}
                sx={{
                  fontSize: "0.8rem",
                  background: "#0081A7",
                  gap: "0.5rem",
                  color: "white",
                  padding: "6px 32px",
                  borderRadius: "4px",
                  "& .MuiSvgIcon-root": {
                    width: "1.25rem",
                    height: "1.25rem",
                  },
                  "&:hover": {
                    background: "#006b87",
                  },
                }}
              />
            }
          </ECPBox>
        </ECPBox>

      </ECPGrid>

      <ECPGrid size={12}>
        {isImgList &&
          <ECPTable
            columns={columns}
            rows={rows}
            expandableFields={expandableFields}
            showRefreshButton={true}
            showExpandableRow={true}
            doRefresh={doRefresh}
            doRowAction={doRowAction}
            doClickCellLink={doClickCellLink}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={
              filteredData?.length > 0
                ? filteredData?.length
                : imageList?.data?.length
            }
            pageSize={Utils?.constants?.pageSize}
          />
        }
      </ECPGrid>

      {/* Modals */}

      {/* delete lev 1*/}
      <TypeDeleteModal
        isOpen={
          (dialogType === "singleDelete") &&
          deleteType === "delete_type" &&
          openModal
        }
        deleteItem={selectedRowIdData?.name}
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDeleteType}
      />
      {/* delete lev 2 */}
      <ConfirmDeleteModalModal
        isOpen={
          (dialogType === "singleDelete") &&
          deleteType === "delete_confirm" &&
          openModal
        }
        handleDelete={handleSingleDelete}
        handleModalClose={handleDialogeModalClose}
      />

      {/* Update meta data modal */}
      <EditMetaDataModal
        isOpen={dialogType === "update_MetaData" && openModal}
        handleModalClose={handleDialogeModalClose}
        showAlert={showAlert}
        imgId={selectedRowIdData?.id}
      />
    </>
  );
});

export default ImageListing;
