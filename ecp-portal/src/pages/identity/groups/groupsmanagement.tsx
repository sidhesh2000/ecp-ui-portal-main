// @ts-nocheck
import {
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPButton,
  ECPCheckbox,
  ECPDialog,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTypography,
  TypeDeleteModal,
  ConfirmDeleteModalModal,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  addUsersToGroup,
  fetchGroupMembers,
  fetchGroupsList,
  fetchUsersPool,
  removeUsersFromGroup,
} from "../../../slices/groups-list-slice";
import "./groupsmanagement.scss";

type RootState = ReturnType<typeof store.getState>;

// Stable empty-array reference so selectors don't create a new
// array on every render before data has loaded.
const EMPTY_ARRAY: any[] = [];

// ─────────────────────────────────────────────────────────────────────────────
// Add Group Assignment Modal
// ─────────────────────────────────────────────────────────────────────────────
function AddGroupAssignmentModal({
  isOpen,
  handleModalClose,
  existingMemberIds,
  showAlert,
  doRefresh,
  groupId,
}: {
  isOpen: boolean;
  handleModalClose: () => void;
  existingMemberIds: Set<string>;
  showAlert: (message: string, type: "success" | "error" | "info" | "warning") => void;
  doRefresh: () => void;
  groupId: string;
}) {
  const dispatch = useDispatch();

  const usersPool = useSelector(
    (state: RootState) => state?.groupsInfo?.usersPoolSummary?.data || EMPTY_ARRAY
  );
  const usersPoolStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.usersPoolStatus
  );
  const addUsersStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.addUsersStatus
  );

  const [allModalData, setAllModalData] = useState<any[]>([]);
  const [modalRows, setModalRows] = useState<any[]>([]);
  const [modalPageNumber, setModalPageNumber] = useState<number>(1);
  const [modalRowsPerPage, setModalRowsPerPage] = useState<number>(10);
  const [modalActiveFilters, setModalActiveFilters] = useState<any[]>([]);
  const [modalFilteredData, setModalFilteredData] = useState<any[]>([]);

  const [selectedUsersMap, setSelectedUsersMap] = useState<Map<string, any>>(
    new Map()
  );

  const modalColumns = [
    { id: "selectCol", type: "text", disablePadding: true, label: "" },
    { id: "name", type: "text", disablePadding: true, label: "User Name" },
    { id: "email", type: "text", disablePadding: false, label: "Email" },
    { id: "userId", type: "text", disablePadding: false, label: "User ID" },
    { id: "enabled", type: "text", disablePadding: false, label: "Enabled" },
  ];

  useEffect(() => {
    if (isOpen && usersPoolStatus !== "loading") {
      dispatch(fetchUsersPool());
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setSelectedUsersMap(new Map());
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const poolArray = Array.isArray(usersPool) ? usersPool : [];
    const available = poolArray
      .filter((u: any) => {
        const uId = u.user_id || u.id;
        return !existingMemberIds.has(uId);
      })
      .map((u: any) => ({
        id: u.user_id || u.id,
        name: u.user_name || u.name || "-",
        email: u.email ? u.email : "-",
        userId: u.user_id || u.id || "-",
        enabled: u.enabled === true || u.enabled === "Yes" || u.enabled === "true" ? "Yes" : "No",
      }));
    setAllModalData(available);
    const start = (modalPageNumber - 1) * modalRowsPerPage;
    setModalRows(available.slice(start, start + modalRowsPerPage));
  }, [isOpen, usersPool, existingMemberIds]);

  useEffect(() => {
    const start = (modalPageNumber - 1) * modalRowsPerPage;
    setModalRows(allModalData.slice(start, start + modalRowsPerPage));
  }, [modalPageNumber, modalRowsPerPage, allModalData]);

  const getModalSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setModalActiveFilters([]);
      setModalPageNumber(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setModalActiveFilters(newFilters);
    setModalPageNumber(1);
  };

  useEffect(() => {
    const filtered = applyClientSideFilters(allModalData, modalActiveFilters);
    setModalFilteredData(filtered);
    const paginated = applyPagination(filtered, modalPageNumber, modalRowsPerPage);
    if (filtered.length <= 10) {
      setModalRows(filtered);
      setModalPageNumber(1);
    } else {
      setModalRows(paginated);
    }
  }, [allModalData, modalActiveFilters, modalPageNumber, modalRowsPerPage]);

  const handleModalSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setModalRowsPerPage(Number(rowsPerPage));
    setModalPageNumber(Number(pageNumber));
    if (orderBy || modalActiveFilters.length > 0) {
      const sorted = sortTableData(allModalData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      setModalRows(sorted.slice(start, start + Number(rowsPerPage)));
      setAllModalData(sorted);
    }
  };

  const handleToggleSelect = useCallback((row: any) => {
    setSelectedUsersMap((prev) => {
      const next = new Map(prev);
      if (next.has(row.id)) {
        next.delete(row.id);
      } else {
        next.set(row.id, row);
      }
      return next;
    });
  }, []);

  const renderSelectCheckbox = useCallback(
    (row: any) => (
      <span onClick={(e: any) => e.stopPropagation()}>
        <ECPCheckbox
          checked={selectedUsersMap.has(row.id)}
          onChange={() => handleToggleSelect(row)}
          size="small"
        />
      </span>
    ),
    [selectedUsersMap, handleToggleSelect]
  );

  const displayedModalRows = useMemo(
    () =>
      modalRows.map((row: any) => ({
        ...row,
        selectCol: renderSelectCheckbox(row),
      })),
    [modalRows, renderSelectCheckbox]
  );

  const handleAddUsers = async () => {
    if (selectedUsersMap.size === 0) {
      showAlert("Please select at least one user.", "warning");
      return;
    }
    const userIds = Array.from(selectedUsersMap.keys());
    try {
      await dispatch(
        addUsersToGroup({ groupId, userIds })
      ).unwrap();
      showAlert(
        `${userIds.length} user(s) added successfully.`,
        "success"
      );
      doRefresh();
      handleModalClose();
      setSelectedUsersMap(new Map());
    } catch (err: any) {
      showAlert(
        err?.status?.message || err?.message || "Unable to add users.",
        "error"
      );
    }
  };

  return (
    <ECPDialog
      open={isOpen}
      title=""
      className="add-group-assignment"      
      body={
        <>
          {/* Search inside dialog */}
          <ECPGrid 
            size={12}
            className="assignment-body"
            >
              <ECPTypography
                variant="h6"
                className="group-title"
              >
                Add Group Assignment
              </ECPTypography>
            <ECPTableSearch
              columns={modalColumns}

              data={allModalData}
              label="Search"
              allowEmpty={false}
              onFilter={getModalSearchDetail}
              showColumnSelect={false}
            />
          </ECPGrid>
          
          {/* User pool table */}
          <ECPGrid 
            size={12}
            className="user-table"
            >
            <ECPBackdrop open={addUsersStatus === "loading" || usersPoolStatus === "loading"} />
            <ECPTable
              columns={modalColumns}
              rows={displayedModalRows}
              showRefreshButton={false}
              showActionButton={false}
              actionType="none"
              doPaginationAndSorting={handleModalSortingAndPagination}
              pageNumber={modalPageNumber}
              perPage={modalRowsPerPage}
              totalItem={
                modalFilteredData.length > 0
                  ? modalFilteredData.length
                  : allModalData.length
              }
              pageSize={Utils?.constants?.pageSize}
            />
          </ECPGrid>
        </>
      }
      actions={
        <ECPBox className="add-group-buttons-wrap">
          <ECPButton
            onClick={handleModalClose}
            label="CLOSE"
            variant="outlined"
            className="group-close-btn"
          />
          <ECPButton
            onClick={handleAddUsers}
            label="ADD USERS"
            variant="contained"
            disabled={selectedUsersMap.size === 0}
            className="group-add-users"
          />
        </ECPBox>
      }
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GroupManagement — main page
// ─────────────────────────────────────────────────────────────────────────────
export default function GroupManagement() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { groupId } = useParams<{ groupId: string }>();

  const groupMembersSummary = useSelector(
    (state: RootState) => state?.groupsInfo?.groupMembersSummary
  );
  const membersStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.groupMembersStatus
  );
  const removeUsersStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.removeUsersStatus
  );
  const groupsList = useSelector(
    (state: RootState) => state?.groupsInfo?.groupsListSummary?.data || EMPTY_ARRAY
  );
  const groupsListStatus = useSelector(
    (state: RootState) => state?.groupsInfo?.groupsListStatus
  );

  const groupMembers = groupMembersSummary?.data || EMPTY_ARRAY;

  const targetGroupId = groupId || "";
  const foundGroup = Array.isArray(groupsList)
    ? groupsList.find(
      (g: any) => (g.group_id || g.id) === targetGroupId
    )
    : null;
  const groupName = foundGroup?.name || targetGroupId || "Test";

  const loadingStatus =
    membersStatus === "loading" || removeUsersStatus === "loading";

  const [keyRows, setKeyRows] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

  // Rows selected via the table's bulk "REMOVE USERS" button, pending confirmation
  const [selectedRowsToRemove, setSelectedRowsToRemove] = useState<any[]>([]);

  //checking admin permission-for showing users and groups in menu
  const keystonePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.keystonePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'keystone');
  const permissionList = keystonePermissionList ? keystonePermissionList : userPermissionData;

  const isAddUser = permissionList?.allowed_rules?.includes("identity:add_user_to_group");
  const isRemoveUser = permissionList?.allowed_rules?.includes("identity:remove_user_from_group");

  const handleDialogModalOpen = (type: string) => {
    if (!type) return;
    setOpenModal(true);
    setDialogType(type);
    if (type === "removeUsers") {
      setDeleteType("delete_type");
    }
  };

  const handleDialogModalClose = () => {
    setOpenModal(false);
    setDialogType("");
    setDeleteType("");
    setSelectedRowsToRemove([]);
  };

  const [alert, setAlert] = useState<{ message: string; type: any }>({
    message: "",
    type: null,
  });

  const showAlert = useCallback(
    (message: string, type: any) => setAlert({ message, type }),
    []
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (!loadingStatus && alert.message) {
      const delay = alert.type === "success" ? 5000 : 60000;
      timer = setTimeout(() => setAlert({ message: "", type: null }), delay);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loadingStatus, alert.message]);

  useEffect(() => {
    if (groupsListStatus === "idle") {
      dispatch(fetchGroupsList());
    }
  }, [groupsListStatus, dispatch]);

  const handleRefresh = async () => {
    try {
      if (targetGroupId) {
        await dispatch(fetchGroupMembers({ groupId: targetGroupId, refresh: true }));
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err.status.code} : ${err.status.message}`
          : "Unable to refresh",
        "error"
      );
    }
  };

  // Called by the table's "REMOVE USERS" button — stashes the selection and opens the type-to-delete modal
  const doDelete = (selectedRows: any[]) => {
    if (!selectedRows || selectedRows.length === 0) {
      showAlert("Please select members to remove.", "warning");
      return;
    }
    setSelectedRowsToRemove(selectedRows);
    handleDialogModalOpen("removeUsers");
  };

  // Text shown/typed against in the TypeDeleteModal
  const deleteItemLabel =
    selectedRowsToRemove.length === 1
      ? selectedRowsToRemove[0]?.name || selectedRowsToRemove[0]?.id
      : `${selectedRowsToRemove.length} users`;

  // Called when the user confirms in ConfirmDeleteModalModal
  const handleConfirmRemoveUsers = async () => {
    const userIdsToRemove = selectedRowsToRemove.map((r: any) =>
      typeof r === "string" ? r : r.id || r.user_id
    );
    try {
      await dispatch(
        removeUsersFromGroup({ groupId: targetGroupId, userIds: userIdsToRemove })
      ).unwrap();
      showAlert(`${userIdsToRemove.length} user(s) removed successfully.`, "success");
      handleRefresh();
    } catch (err: any) {
      showAlert(
        err?.status?.message || err?.message || "Unable to remove users.",
        "error"
      );
    } finally {
      handleDialogModalClose();
    }
  };

  const removeUserActions = (userId: string) => [
  ];

  const columns = [
    { id: "name", type: "text", disablePadding: true, label: "User Name" },
    { id: "email", type: "text", disablePadding: false, label: "Email" },
    { id: "id", type: "text", disablePadding: false, label: "User ID" },
    { id: "enabled", type: "text", disablePadding: false, label: "Enabled" },
    // {
    //   id: "actionButton",
    //   label: "Action",
    //   type: "actionButton",
    //   isLink: false,
    //   disablePadding: false,
    //   textalign: "center",
    // },
  ];

  useEffect(() => {
    if (targetGroupId) {
      dispatch(fetchGroupMembers({ groupId: targetGroupId }));
    }
  }, [targetGroupId, dispatch]);

  const getGroupMembers = () => {
    try {
      if (membersStatus === "succeeded" && groupMembers) {
        const formattedRows = (Array.isArray(groupMembers) ? groupMembers : []).map(
          (item: any) => {
            const userId = item?.user_id || item?.id;
            return {
              id: userId,
              name: item?.user_name || item?.name || "-",
              email: item?.email ? item?.email : "-",
              enabled:
                item?.enabled === true || item?.enabled === "Yes" || item?.enabled === "true"
                  ? "Yes"
                  : "No",
              actionButton: (
                <ECPSplitButtonV2
                  label="REMOVE"
                  actions={removeUserActions(userId)}
                  labelColor="#D81C35"
                  onMainBtnClick={() => doDelete([{ id: userId }])}
                />
              ),
            };
          }
        );
        const start = (pageNumber - 1) * rowsPerPage;
        setAllTableData(formattedRows);
        setKeyRows(formattedRows.slice(start, start + rowsPerPage));
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err.status.code} : ${err.status.message}`
          : "Unable to fetch group members",
        "error"
      );
    }
  };

  useEffect(() => {
    getGroupMembers();
  }, [membersStatus, groupMembersSummary, dispatch]);

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    setKeyRows(allTableData.slice(start, start + rowsPerPage));
  }, [pageNumber, rowsPerPage]);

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
      const paginated = sorted.slice(start, start + Number(rowsPerPage));
      setKeyRows(paginated);
      setAllTableData(sorted);
    }
  };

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

  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  const existingMemberIds = useMemo(
    () =>
      new Set(
        (Array.isArray(groupMembers) ? groupMembers : []).map(
          (m: any) => m.user_id || m.id
        )
      ),
    [groupMembers]
  );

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
                pathname={`/Identity & Access/Groups/${groupName}`}
                onNavigate={(path: string) => navigate(`/identity/groups`)}
              />
            </div>
            <ECPDivider style={{ marginTop: "0.5rem" }} variant="fullWidth" />
          </ECPGrid>

          {/* Alert */}
          {alert.message && (
            <ECPGrid size={12}>
              <ECPAlert
                severity={alert.type || "info"}
                message={alert.message}
                showCloseButton={false}
              />
            </ECPGrid>
          )}

          {/* Filters & Add Users button */}
          <ECPGrid size={12}>
            <div style={{ marginTop: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
              <ECPGrid size={9}>
                <ECPTableSearch
                  columns={columns.filter(
                    (col) => col.id !== "actionButton" && col.type !== "actionButton"
                  )}
                  data={keyRows}
                  label="Column"
                  allowEmpty={false}
                  onFilter={getSearchDetail}
                />
              </ECPGrid>

              {isAddUser && <ECPGrid size={3} style={{ display: "flex", justifyContent: "flex-end" }}>
                <ECPButton
                  iconName="AddCircleOutline"
                  label="ADD USERS"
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
                  variant="contained"
                  color="primary"
                  onClick={() => handleDialogModalOpen("addUsers")}
                />
              </ECPGrid>}
            </div>
          </ECPGrid>

          {/* Members table */}
          <ECPGrid size={12}>
            <ECPBackdrop open={loadingStatus} />
            <ECPTable
              columns={columns}
              rows={keyRows}
              showRefreshButton
              showActionButton={isRemoveUser}
              showDynamicRightButton
              dynamicBtnColor="#D81C35"
              dynamicIcon="DeleteOutline"
              dynamicBtnLabel="REMOVE USERS"
              isRemoveEnable={true}
              showCheckBox
              doRefresh={handleRefresh}
              doDelete={doDelete}
              actionType="action"
              rowBtnLabel="Actions"
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={
                filteredData.length > 0 ? filteredData.length : groupMembers.length
              }
              pageSize={Utils?.constants?.pageSize}
            />
          </ECPGrid>

        </ECPGrid>
      </ECPBox>

      <AddGroupAssignmentModal
        isOpen={dialogType === "addUsers" && openModal}
        handleModalClose={handleDialogModalClose}
        existingMemberIds={existingMemberIds}
        showAlert={showAlert}
        doRefresh={handleRefresh}
        groupId={targetGroupId}
      />

      {/* Delete level 1 – type name */}
      <TypeDeleteModal
        isOpen={
          dialogType === "removeUsers" &&
          deleteType === "delete_type" &&
          openModal
        }
        deleteItem={deleteItemLabel}
        handleModalClose={handleDialogModalClose}
        handleModalOpen={setDeleteType}
		isRemoveAction={true}
      />

      {/* Delete level 2 – confirm */}
      <ConfirmDeleteModalModal
        isOpen={
          dialogType === "removeUsers" &&
          deleteType === "delete_confirm" &&
          openModal
        }
        handleDelete={handleConfirmRemoveUsers}
        handleModalClose={handleDialogModalClose}
		isRemoveAction={true}
      />
    </>
  );
}