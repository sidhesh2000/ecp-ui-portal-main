//@ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchGroupsList } from "../../../slices/groups-list-slice";
import CreateGroupForm from "./create-group-form";
// import DeleteGroupModal from "../modals/delete-group-modal";
// import DeleteBulkGroupModal from "../modals/delete-bulk-group-modal";


export default function GroupsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const groupsList = useSelector(
    (state: RootState) => state?.groupsInfo?.groupsListSummary?.data
  );
  const groupsListStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.groupsListStatus
  );


  const groupsListError = useSelector(
    (state: RootState) => state?.groupsInfo?.groupsListError
  );


  const createGroupStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.createGroupStatus
  );
  const deleteGroupStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.deleteGroupStatus
  );
  const deleteAllGroupsStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.deleteAllGroupsStatus
  );

  const loadingStatus =
    groupsListStatus === "loading" ||
    createGroupStatus === "loading" ||
    deleteGroupStatus === "loading" ||
    deleteAllGroupsStatus === "loading";

  const [keyRows, setKeyRows] = useState<GroupDataType[]>([]);
  const [allTableData, setAllTableData] = useState<GroupDataType[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<GroupDataType[]>([]);
  const [filteredData, setFilteredData] = useState<GroupDataType[]>([]);

  // Dialog state
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [dialogType, setDialogType] = useState<string>("");
  const [bulkDelete, setBulkDelete] = useState<string[]>([]);

  //checking admin permission-for showing users and groups in menu
  const keystonePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.keystonePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'keystone');
  const permissionList = keystonePermissionList ? keystonePermissionList : userPermissionData;

  const isGroupsList = permissionList?.allowed_rules?.includes("identity:list_groups");
  const isGetUser = permissionList?.allowed_rules?.includes("identity:list_users_in_group");
  //const isCreategroup = permissionList?.allowed_rules?.includes("identity:create_group");
  const isDeleteGroup = permissionList?.allowed_rules?.includes("identity:delete_group");
  const isEditorDisableUser = permissionList?.allowed_rules?.includes("identity:update_group");

  const isSplitBtnEnable = isGetUser || isDeleteGroup

  // Dialog handlers
  const handleDialogModalOpen = (
    type?: DialogType,
    item?: GroupDataType
  ) => {
    if (!type) return;
    setOpenModal(true);
    setDialogType(type);
    if (type === "deleteGroup" && item) {
      setSelectedGroup(item.id);
    }
  };

  const handleDialogModalClose = (type: string) => {
    setOpenModal(false);
    setDialogType("");
  };

  // Columns
  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
    },
    {
      id: "group_id",
      type: "text",
      disablePadding: false,
      label: "Group ID",
    },
    {
      id: "actionButton",
      label: "Actions",
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    },
  ];

  const actionSelectType = [
    ...(isDeleteGroup) ? [{
      id: "action1",
      label: "Delete Group",
      isDisabled: false,
      itemListColor: "#D81C35",
      onClick: () => handleDialogModalOpen("deleteGroup"),
    }] : [],
  ];

  // Alert
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  const showAlert = useCallback(
    (message: string, type: AlertType) => {
      setAlert({ message, type });
    },
    [alert]
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (!loadingStatus && alert.message) {
      if (alert.type === "success") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
        }, 5000);
      } else if (alert.type === "error") {
        timer = setTimeout(() => {
          setAlert({ message: "", type: null });
        }, 60000);
      }
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loadingStatus, alert.message]);

  // Accordion
  const [expand, setExpand] = useState<boolean>(false);

  const requestParam = { refresh: true };

  // Fetch groups list
  const getGroupsList = async () => {
    try {
      if (groupsListStatus === "idle") {
        dispatch(fetchGroupsList({ refresh: false }));
      } else if (groupsListStatus === "succeeded" && groupsList && isGroupsList) {
        const formattedRows = groupsList?.map((item: any) => ({
          id: item?.group_id || item?.id,
          name: item?.name,
          description: item?.description ?? "-",
          group_id: item?.group_id || item?.id,
          actionButton: (
            <ECPSplitButtonV2
              label="MANAGE MEMBERS"
              actions={actionSelectType}
              labelColor="black"
              onMainBtnClick={() => {
                const gId = item?.group_id || item?.id;
                navigate(`/identity/groups/${gId}/members`);
              }}
              onSecondBtnClick={() => {
                setSelectedGroup(item?.group_id || item?.id);
              }}
              mainBtnDisabled={!isGetUser}
              moreActionDisabled={true}
              disabled={!isSplitBtnEnable}
            />
          ),
        }));

        const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
        const end = Number(start) + Number(rowsPerPage);
        setAllTableData(formattedRows);
        setKeyRows(formattedRows?.slice(start, end));
      }
    } catch (err: any) {
      // showAlert(
      //   err?.status?.code
      //     ? `${err?.status?.code} : ${err?.status?.message}`
      //     : "Unable to fetch Groups List",
      //   "error"
      // );
      // if (groupsListStatus === "failed") {
      //   showAlert("groupsListError is not autherized", "error");
      //   return;
      // }
      console.log(err)
    }
  };

  useEffect(() => {
    getGroupsList();
  }, [groupsListStatus, groupsList, dispatch]);

  // Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setKeyRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  // Sorting and Pagination
  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    if (orderBy || activeFilters.length > 0) {
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      setKeyRows(paginated);
      return setAllTableData(sorted);
    }
  };

  // Client search
  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  // Filtering
  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    if (filtered.length <= 10) {
      setKeyRows(filtered);
      setPageNumber(1);
    } else {
      setKeyRows(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  // Refresh
  const handleRefresh = async () => {
    try {
      await dispatch(fetchGroupsList(requestParam));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to refresh",
        "error"
      );
    }
  };

  // Bulk delete
  const doDelete = (selectedRow: any) => {
    setBulkDelete(selectedRow);
    handleDialogModalOpen("deleteBulkGroup");
  };

  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  useEffect(() => {
    if (groupsListStatus === "failed" && groupsListError) {
      showAlert(groupsListError?.status?.message, "error");
      return;
    }
  }, [
    groupsListStatus,
    groupsListError,
  ]);
  return (
    <>
      <ECPBox sx={{
        marginLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        marginRight: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
      }}>
        <ECPGrid container columns={12}
          rowSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
          columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>

          {/* Header */}
          <ECPGrid size={12}>
            <div style={{ backgroundColor: "white" }}>
              <ECPBreadcrumb
                pathname="/Identity & Access/groups"
                onNavigate={(path: string) => navigate(path)}
              />
            </div>
            <ECPDivider sx={{ marginTop: "0.3rem" }} variant="fullWidth" />
          </ECPGrid>

          {/* Alert */}
          {alert.message && (
            <ECPGrid size={5}>
              <ECPAlert
                severity={alert.type || "info"}
                message={alert.message}
                showCloseButton={false}
              />
            </ECPGrid>
          )}

          {/* Accordion — Create Group Form */}
          {/* <ECPGrid style={{marginTop:"1rem", marginBottom:"1rem"}} size={12}>
            <ECPAccordian
              expanded={expand}
              handleExpand={() => setExpand((prev) => !prev)}
              title="Create Groups"
              leftIcon="AddCircleOutline"
            >
              <CreateGroupForm
                isExpand={expand}
                showAlert={showAlert}
                setExpand={setExpand}
                doRefresh={handleRefresh}
              />
            </ECPAccordian>
          </ECPGrid> */}

          {/* Filters & Table */}

          {/* Search */}
          <ECPGrid size={12}>
            <div style={{ marginTop: "16px" }}>
              <ECPTableSearch
                columns={columns.filter(
                  (col) => col.id !== "actionButton" && col.type !== "actionButton"
                )}
                data={keyRows}
                label="Column"
                allowEmpty={false}
                onFilter={getSearchDetail}
              />
            </div>
          </ECPGrid>

          {/* Groups Listing Table */}
          {isGroupsList && <ECPGrid size={12}>
            <ECPBackdrop open={loadingStatus} />
            <ECPTable
              columns={columns}
              rows={keyRows}
              showRefreshButton
              showActionButton={true}
              // showDynamicRightButton={true}
              dynamicBtnColor="#D81C35"
              dynamicIcon="DeleteOutline"
              dynamicBtnLabel="DELETE GROUPS"
              //showCheckBox={true}
              doRefresh={handleRefresh}
              doDelete={doDelete}
              actionType="action"
              rowBtnLabel="Actions"
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={
                filteredData?.length > 0
                  ? filteredData?.length
                  : groupsList?.length
              }
              pageSize={Utils?.constants?.pageSize}
            />
          </ECPGrid>}

        </ECPGrid>
      </ECPBox>

      {/* Delete single group modal */}
      {/* <DeleteGroupModal
        isOpen={dialogType === "deleteGroup" && openModal}
        handleModalClose={handleDialogModalClose}
        selectedGroup={selectedGroup}
        showAlert={showAlert}
        doRefresh={handleRefresh}
      /> */}

      {/* Delete bulk groups modal */}
      {/* <DeleteBulkGroupModal
        isOpen={dialogType === "deleteBulkGroup" && openModal}
        handleModalClose={handleDialogModalClose}
        selectedGroups={bulkDelete}
        showAlert={showAlert}
        doRefresh={handleRefresh}
      /> */}
    </>
  );
}