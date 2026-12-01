import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  ECPAccordian,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import ChangePassword from "./change-password/change-password";
import { fetchGroupsList, fetchUsersList } from "../../../slices/users-list-slice";
import { fetchProjectList } from "../../../slices/project-list-slice";
import { applyClientSideFilters, applyPagination, sortTableData, Utils } from "ecp-utils-lib";
import CreateUserForm from "./create-user/create-user-form";
import type { Group } from "./types";
import { fetchUserDetails, resetUserDetails } from "../../../slices/user-details-slice";
import { deleteUser, disableUser, enableUser } from "../../../slices/create-user-slice";

// ── Types ────────────────────────────────────────────────────────────────────
interface UserType {
  user_id: string;
  user_name: string;
  description?: string;
  email?: string;
  enabled?: boolean;
  domain_name?: string;
}

interface UserRow {
  user_id: string;
  user_name: string;
  description?: string;
  email?: string;
  enabled?: string;
  domain_name?: string;
}


type RootState = ReturnType<typeof store.getState>;

const UserListing = React.memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [rows, updateRows] = useState<UserRow[]>([]);




  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  // modal logic
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

  // data handling logic
  const [selectedRowIdData, setSelectedRowIdData] = useState<UserType | null>(
    null
  );

  const [expand, setExpand] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<"create" | "edit">("create");

  //USERS LIST
  const usersList = useSelector(
    (state: RootState) => state.usersListReducer?.items
  );
  const usersStatus = useSelector(
    (state: RootState) => state.usersListReducer?.usersStatus
  );
  const usersError = useSelector(
    (state: RootState) => state.usersListReducer?.usersError
  );

  const userDetailsStatus = useSelector(
    (state: RootState) => state?.userDetailsReducer.status
  );

  const createUserStatus = useSelector(
    (state: RootState) => state.createUserReducer?.createUserStatus
  );
  const editUserStatus = useSelector(
    (state: RootState) => state.createUserReducer?.editUserStatus
  );
  const changePasswordStatus = useSelector(
    (state: RootState) => state.createUserReducer?.changePasswordStatus
  );

  //GROUP LIST
  const groupsList = useSelector(
    (state: RootState) => state.usersListReducer?.groups
  );
  const groupsStatus = useSelector(
    (state: RootState) => state.usersListReducer?.groupsStatus
  );
  const groupsError = useSelector(
    (state: RootState) => state.usersListReducer?.groupsError
  );

  //PROJECT LIST
  const projectList = useSelector(
    (state: RootState) => state.projectListReducer?.items
  );
  const projecStatus = useSelector(
    (state: RootState) => state.projectListReducer?.status
  );

  //DELETE USER
  const deleteUserStatus = useSelector(
    (state: RootState) => state.createUserReducer?.deleteUserStatus
  );

  //USER STATUS
  const enableUserStatus = useSelector(
    (state: RootState) => state.createUserReducer?.enableUserStatus
  );
  const disableUserStatus = useSelector(
    (state: RootState) => state.createUserReducer?.disableUserStatus
  );

  // alert state
  type AlertType = 'success' | 'error' | 'info' | 'warning' | null;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  const loginData = useSelector((state: RootState) => state?.loginReducer?.items);

  useEffect(() => {
    const projectId = loginData?.selected_project?.id;
    if (projectId) {
      localStorage.setItem("selectedProjectId", projectId);
    }
  }, [loginData?.selected_project?.id]);

  const defaultProjectId =
    loginData?.selected_project?.id ??
    localStorage.getItem("selectedProjectId") ??
    "";

  //checking admin permission-for showing users and groups in menu
  const keystonePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.keystonePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'keystone');
  const permissionList = keystonePermissionList ? keystonePermissionList : userPermissionData;


  const isListUsers = permissionList?.allowed_rules?.includes("identity:list_users");
  const isGetUser = permissionList?.allowed_rules?.includes("identity:get_user");
//   const isListGroupsforUser = permissionList?.allowed_rules?.includes("identity:list_groups_for_user");
  const isCreateUser = permissionList?.allowed_rules?.includes("identity:create_user");
  const isUpdateUserAction = permissionList?.allowed_rules?.includes("identity:update_user");
  const isDeleteUser = permissionList?.allowed_rules?.includes("identity:delete_user");
  const isEditorDisableUser = permissionList?.allowed_rules?.includes("identity:update_user");

  // If no create permission, always show Edit mode
  const showCreateMode = editMode === "create" && isCreateUser;
  const accordionTitle = showCreateMode ? "Create User" : "Edit User";
  const buttonLabel = showCreateMode ? "Create" : "Update";
  const accordionIcon = showCreateMode ? "add" : "edit";

const isMoreActionenabled = isEditorDisableUser || isDeleteUser || isUpdateUserAction
const isSplitBtnEnable = isMoreActionenabled || isEditorDisableUser
  const primaryProjectOptions = useMemo(() => {
    const primaryProjects = projectList?.data?.[0]?.projects?.map((project: any) =>
      ({ label: project?.name, value: project?.id })) ?? [];
    return primaryProjects;
  }, [projectList]);


  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "User Name",
      isLink: isGetUser,
      link: "/identity/users/details",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
    },
    {
      id: "email",
      type: "text",
      disablePadding: false,
      label: "Email",
    },
    {
      id: "id",
      type: "text",
      disablePadding: false,
      label: "User ID",
    },
    {
      id: "enabled",
      type: "text",
      disablePadding: false,
      label: "Enabled",
    },
    {
      id: "domain_name",
      type: "text",
      disablePadding: false,
      label: "Domain Name",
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

  const getActionSelectType = (user: any) => [    
    
	...(isUpdateUserAction) ? [
	{
      id: "change_password",
      label: "Change Password",
      onClick: () => {
        setSelectedRowIdData(user);
        handleDialogeModalOpen("change_password");
      }
    },
	]:[],
    ...(isEditorDisableUser) ? [
		{
      id: "toggle_user_status",
      label: user.enabled? "Disable User": "Enable User",
      onClick: () => {handleUserStatus(user);},
    },
	]:[],
    ...(isDeleteUser) ? [
{
      id: "delete",
      label: "Delete",
      icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
      itemListColor: "#d32f2f",
      onClick: () => {
        setSelectedRowIdData(user);
        handleDialogeModalOpen("singleDelete");
      }
    },
	]:[],
    
  ];

  const loadingStatus = usersStatus === "loading" ||
    groupsStatus === "loading" ||
    projecStatus === "loading" ||
    createUserStatus === "loading" ||
    changePasswordStatus === "loading" ||
    editUserStatus === "loading" ||
    enableUserStatus === "loading" ||
    disableUserStatus === "loading" ||
    userDetailsStatus === "loading" ||
    deleteUserStatus === "loading";



  // ── Modal helpers ──────────────────────────────────────────────────────────
  const handleDialogeModalOpen = (type: any) => {
    if (!type) return;
    setDialogType(type);
    setOpenModal(true);
    if (type === "singleDelete") {
      setDeleteType("delete_type");
    }
  };

  const handleDialogeModalClose = () => {
    setOpenModal(false);
    setDialogType("");
    setDeleteType("");
    setSelectedRowIdData(null);
  };



  // ── Alert logic ────────────────────────────────────────────────────────────

  const showAlert = useCallback(
    (message: string | any, type: AlertType) => {
      const safeMessage = typeof message === 'string' ? message :
        message?.status?.message || message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });
    }, [dispatch]);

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
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [loadingStatus, alert.message]);


  useEffect(() => {
    dispatch(resetUserDetails());
  }, [dispatch])

  const handleSingleDelete = async () => {
    if (!selectedRowIdData) return;
    try {
      const res = await dispatch(deleteUser(selectedRowIdData?.user_id)).unwrap();
      showAlert(`${selectedRowIdData.user_name} ${res?.status?.message}`, "success");
      await dispatch(fetchUsersList()).unwrap();
    } catch (err: any) {
      showAlert(err?.status?.code ? `${err?.status?.message}` : "Unable to delete", "error");
    } finally {
      handleDialogeModalClose();
    }
  };

  const handleUserStatus = async(user: UserType) => {
    if(!user.user_id){
      return
    }

    try {
      if(user.enabled){
        const res = await dispatch(disableUser(user.user_id)).unwrap();
        showAlert(res?.status?.message??"User disabled successfully","success");
      }else{
        const res = await dispatch(enableUser(user.user_id)).unwrap();
        showAlert(res?.status?.message??"User enabled successfully","success");
      }

      await dispatch(fetchUsersList());
    } catch (err:any) {
      showAlert(err?.status?.message,"error")
    }

  }

  useEffect(() => {
    if (usersStatus === "idle") {
      dispatch(fetchUsersList());
    }
    if (groupsStatus === "idle") {
      dispatch(fetchGroupsList())
    }
    if (projecStatus === "idle") {
      dispatch(fetchProjectList())
    }
  }, [usersStatus, groupsStatus, projecStatus, dispatch])

  useEffect(() => {
  if (usersStatus === "failed" && usersError) {
    showAlert(usersError, "error");
    return;
  }
  if (groupsStatus === "failed" && groupsError) {
    showAlert(groupsError, "error");
    return;
  }  
}, [
  usersStatus,
  usersError,
  groupsStatus,
  groupsError,  
]);

  useEffect(() => {
    if (usersStatus === "succeeded") {
      const tempData: UserRow[] =
        usersList.map((user: UserType) => ({
          id: user.user_id,
          name: user.user_name,
          description: user.description,
          email: user.email,
          enabled: user.enabled === true ? "Yes" : "No",
          domain_name: user.domain_name,
          actionButton: (
            <ECPSplitButtonV2
              label="Edit"
              actions={getActionSelectType(user)}
              onMainBtnClick={() => doRowAction(user)}
			  mainBtnDisabled={!isEditorDisableUser}
          	  moreActionDisabled={!isMoreActionenabled}
              disabled={!isSplitBtnEnable}
            />
          ),
        })) || [];

      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(tempData)
      updateRows(tempData?.slice(start, end));
    }
  }, [usersStatus, dispatch, usersList]);

  //Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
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
    // Convert search data to filter format
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(), // Unique ID
      column: item.column,
      value: item.value
    }));
    // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
    setActiveFilters(newFilters);
    setPageNumber(1);
  }

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    // setPageNumber(pageNumber);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (!columnInfo.isLink || !columnInfo.link) return;
    if (columnInfo.id === "name") {
      navigate(`${columnInfo.link}/${rowInfo?.id}`);
    }
  };

  const doRowAction = async(selectedItem: any) => {    
    if(!selectedItem?.user_id) return;
    try {
      const res = await dispatch(fetchUserDetails({user_id:selectedItem.user_id})).unwrap();
      const userDetails = res?.data?? res;
      setSelectedRowIdData({
        ...selectedItem,
        ...userDetails
      });
    setEditMode("edit");
    setExpand(true);
    } catch (err:any) {
      showAlert(err?.status?.message,"error");
    }
  };


  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);


  const groupOptoins = useMemo(
    () =>
      groupsList.map((group: Group) => ({
        label: group.name,
        value: group.group_id,
      })),
    [groupsList]
  );

  const handleCloseAccordian = () => {
    setExpand(false);
    setEditMode("create");
    setSelectedRowIdData(null);
  };


  return (
    <ECPBox
      sx={{
        marginLeft: {
          laptop: "16px",
          desktop: "24px",
          monitorL: "24px",
          monitorXL: "32px",
        },
        marginRight: {
          laptop: "16px",
          desktop: "24px",
          monitorL: "24px",
          monitorXL: "32px",
        },
      }}
    >
      <ECPGrid
        container
        columns={12}
        rowSpacing={{
          laptop: "16px",
          desktop: "16px",
          monitorL: "24px",
          monitorXL: "24px",
        }}
        columnSpacing={{
          laptop: "16px",
          desktop: "16px",
          monitorL: "24px",
          monitorXL: "24px",
        }}
      >
        <ECPGrid size={12}>
          <ECPGrid container size={12}>
            <ECPGrid
              container
              size={10}
              columns={10}
              sx={{ justifyContent: "flex-start" }}
            >
              <ECPBreadcrumb
                pathname="/Identity & Access/users"
                onNavigate={(path: any) => navigate(path)}
              />
            </ECPGrid>
          </ECPGrid>
          <ECPDivider variant="fullWidth" />
        </ECPGrid>
        {!loadingStatus && alert.message && (
          <ECPGrid size={5} >
            <ECPAlert severity={alert.type || "info"} message={alert.message} showCloseButton={false} />
          </ECPGrid>
        )}

        <ECPBackdrop open={loadingStatus} />
		{ (isCreateUser || isEditorDisableUser) && 
        <ECPGrid size={12}>
          <ECPAccordian
            expanded={expand}
            leftIcon={accordionIcon}
            title={accordionTitle}
            handleExpand={() => setExpand((prev) => !prev)}
			
          >
            <CreateUserForm
              close={handleCloseAccordian}
              buttonLabel={buttonLabel}
              editMode={editMode}
              groupOptoins={groupOptoins}
              primaryProjectOptions={primaryProjectOptions}
              showAlert={showAlert}
              selectedUser={selectedRowIdData}
              defaultProjectId={defaultProjectId}
            />
          </ECPAccordian>
        </ECPGrid>
}
		
{ isListUsers && <>
        <ECPGrid size={12}>
          <ECPBox sx={{ display: "flex", justifyContent: "space-between" }}>
            <ECPTableSearch
              columns={columns.filter(
                (col) =>
                  col.id !== "action" &&
                  col.id !== "select" &&
                  col.type !== "action" &&
                  col.id !== "actionButton"
              )}
              data={rows}
              label="Columns"
              allowEmpty={false}
              onFilter={getSearchDetail}
            />
          </ECPBox>
        </ECPGrid>

        <ECPGrid size={12}>
          <ECPTable
            columns={columns}
            rows={rows}
            doRowAction={doRowAction}
            doClickCellLink={doClickCellLink}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={
              filteredData?.length > 0
                ? filteredData?.length
                : usersList?.length
            }
            pageSize={Utils?.constants?.pageSize}
          />
        </ECPGrid>
		</>
		
}
        {/* Delete level 1 – type name */}
        <TypeDeleteModal
          isOpen={
            dialogType === "singleDelete" &&
            deleteType === "delete_type" &&
            openModal
          }
          deleteItem={selectedRowIdData?.user_name}
          handleModalClose={handleDialogeModalClose}
          handleModalOpen={setDeleteType}
        />

        {/* Delete level 2 – confirm */}
        <ConfirmDeleteModalModal
          isOpen={
            dialogType === "singleDelete" &&
            deleteType === "delete_confirm" &&
            openModal
          }
          handleDelete={handleSingleDelete}
          handleModalClose={handleDialogeModalClose}
        />
        {selectedRowIdData && (
          <ChangePassword
            isOpen={dialogType === "change_password" && openModal}
            handleModalClose={handleDialogeModalClose}
            selectedItem={selectedRowIdData}
            showAlert={showAlert}
          />
        )}

      </ECPGrid>
    </ECPBox>
  );
});

export default UserListing;
