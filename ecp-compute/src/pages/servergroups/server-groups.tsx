
import { useState, useEffect } from "react";
import {
  Box,
//  Button,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import { ECPBreadcrumb, ECPTable, ECPBackdrop, ECPTableSearch, ECPMuiIcon, ECPGrid, ECPButton, ECPTypography, ECPDialog, ECPAlert, ECPTextField, ECPSelect } from "ecp-design-system";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import "./server-groups.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchServerGroupList,
  resetServerGroupList,
  createServerGroup,
  fetchServerGroupPolicy,
  deleteServerGroup,
  resetCreateStatus
} from "../../slices/server-group-list-slice";
import { store } from "ecp-store/store";
import { useNavigate } from "react-router-dom";
import { resetServerGroupDetails } from "../../slices/server-group-instance-slice";


interface ServerGroupRow {
  id: number;
  name: string;
  policy: string;
  description?: string;
  user_id?: string;
  project_id?: string;
}
const ServerGroups = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [rows, updateRows] = useState<ServerGroupRow[]>([]);
  const [accordionOpen, setAccordionOpen] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", policy: "" });
  const [nameError, setNameError] = useState<string | null>(null);
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
  const [rowToDelete, setRowToDelete] = useState<any>(null);


  const [deleteConfirmationDialog, setDeleteConfirmationDialog] = useState(false);
  const [finalDeleteDialog, setFinalDeleteDialog] = useState(false);
  const [deleteInputValue, setDeleteInputValue] = useState('');

  type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: undefined,
  });
  type RootState = ReturnType<typeof store.getState>;
  const servergroupList = useSelector(
    (state: RootState) => state.computeServerGroupListReducer?.items
  );
  // const status = useSelector(
  //   (state: RootState) => state.computeServerGroupListReducer?.status
  // );

  const listStatus = useSelector(
    (state: RootState) => state.computeServerGroupListReducer.listStatus
  );

  const createStatus = useSelector(
    (state: RootState) => state.computeServerGroupListReducer.createStatus
  );

  const policies = useSelector(
    (state: RootState) => state.computeServerGroupListReducer?.policies || []
  );

  //permission-checklist
  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionList = computePermissionList ? computePermissionList : userPermissionData;
  const isServerGrpList = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-server-groups:index");
  const isServerGrpDetailExp = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-server-groups:show");
  const isServerGrpCreate = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-server-groups:create");
  const isServerGrpDelete = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-server-groups:delete");


  const fields: { label: string; value: string }[] = [
    { label: 'ProjectID', value: 'project_id' },
    { label: 'UserID', value: 'user_id' },

  ];

  const columns: any[] = [
    {
      id: "name", type: "text", disablePadding: false, label: Utils.translate('compute.serverGroups.name'), isLink: true,
      link: '/compute/server-group/server-group-details'
    },
    { id: "id", type: "text", disablePadding: false, label: Utils.translate('compute.serverGroups.id') },
    { id: "policy", type: "text", disablePadding: false, label: Utils.translate('compute.serverGroups.policy') },
    ...(isServerGrpDelete ? [{
      label: '',
      id: 'server-group-delete',
      type: 'action',
      disablePadding: false,
      isDeleteButton: true

    }] : [])
  ];



  useEffect(() => {
    dispatch(resetServerGroupDetails());
  }, [])

  useEffect(() => {
    if (listStatus === "idle" && isServerGrpList) {
      dispatch(fetchServerGroupList());
    }
    else if (listStatus === "succeeded") {
      const tempData: ServerGroupRow[] =
        servergroupList?.map((group: any) => ({
          id: group?.id,
          name: group?.name,
          policy: group?.policy,
          user_id: group?.user_id,
          project_id: group?.project_id,
        })) || [];

      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(tempData)
      updateRows(tempData?.slice(start, end));
    }
  }, [listStatus, dispatch, servergroupList]);

//   useEffect(() => {
//   if (listStatus === "idle" && isServerGrpList) {
//     dispatch(fetchServerGroupList());
//   } else if (listStatus === "succeeded") {
//     const tempData: ServerGroupRow[] =
//       [...(servergroupList || [])]
//         .reverse()
//         .map((group: any) => ({
//           id: group?.id,
//           name: group?.name,
//           policy: group?.policy,
//           user_id: group?.user_id,
//           project_id: group?.project_id,
//         }));

//     const start = (pageNumber - 1) * rowsPerPage;
//     const end = start + rowsPerPage;

//     setAllTableData(tempData);
//     updateRows(tempData.slice(start, end));
//   }
// }, [listStatus, dispatch, servergroupList]);

  useEffect(() => {
    // Fetch policies when component mounts or when not available
    if (!policies || policies.length === 0) {
      dispatch(fetchServerGroupPolicy());
    }
  }, [dispatch, policies?.length]);

  // Ensure policies are available when accordion opens
  useEffect(() => {
    if (accordionOpen && (!policies || policies.length === 0)) {
      dispatch(fetchServerGroupPolicy());
    }
  }, [accordionOpen, dispatch, policies?.length]);

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    updateRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);



  const validateName = (value: string) => {
    const regex = /^[a-zA-Z0-9_\-\s]+$/;
    if (!value) {
      setNameError("Server Group name is required");
    } else if (!regex.test(value)) {
      setNameError("Only letters, numbers, spaces, underscores, and hyphens are allowed");
    } else {
      setNameError(null);
    }
  };



  const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setAlert({ message, type });
  }


  const handleCreateGroup = () => {
    if (!newGroup.name || !newGroup.policy || nameError) return;

    dispatch(
      createServerGroup({
        name: newGroup.name,
        policy: newGroup.policy,
      })
    )
      .unwrap()
      .catch((err: any) => {
        console.error("Error creating server group:", err);
        const errorMsg =
          err?.error?.details || err?.message || "Failed to create server group";
        showAlert(errorMsg, "error");
        setNewGroup({ name: "", policy: "" });
        setAccordionOpen(false);
      });
  };

  useEffect(() => {
    if (createStatus === 'succeeded') {
      showAlert("Server Group Created Successfully.", "success");
      setNewGroup({ name: "", policy: "" });
      setAccordionOpen(false);
      setNameError(null);
      // Reset create status and refresh the list
      dispatch(resetCreateStatus());
      dispatch(fetchServerGroupList({ refresh: true }));
    }
  }, [createStatus, dispatch]);


  const handleDelete = (selectedIds: readonly (string | number)[]) => {
    const numericIds = selectedIds?.map((id) => Number(id));
    const filteredRows = rows.filter((r) => !numericIds.includes(r.id));
    updateRows(filteredRows);
  };


  const handleRowDelete = (row: any) => {
    setRowToDelete(row);
    setDeleteConfirmationDialog(true); // Show first dialog
  };

  const handleCloseAllDeleteDialogs = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(false);
    setDeleteInputValue('');
    setRowToDelete(null);
  };

  const handleContinueDelete = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(true); // Show final dialog
  };

  const confirmDeleteKeyPair = () => {
    if (!rowToDelete?.id) return;

    dispatch(deleteServerGroup(rowToDelete.id))
      .unwrap()
      .then(() => {
        showAlert(`Server Group "${rowToDelete.name}" deleted successfully`, 'success');
        handleCloseAllDeleteDialogs();
        dispatch(fetchServerGroupList({ refresh: true }));
      })
      .catch((err: unknown) => {
        console.error("Error deleting server group:", err);
        handleCloseAllDeleteDialogs();
      });
  };



  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo?.id}`, { state: { name: rowInfo?.name } });
  }

  const handleRefresh = () => {
    dispatch(resetServerGroupList());
    dispatch(fetchServerGroupList({
      refresh: true
    }));
  };

  const handleCancel = () => {
    setNewGroup({ name: "", policy: "" });
    setNameError(null);
    setAccordionOpen(false);
  };

  //Searching  Sorting and Pagination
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

  return (
    <Box className="server-groups-page">
      <ECPGrid size={12}>
        <div style={{ backgroundColor: "white" }}>
          <ECPBreadcrumb
            pathname='/compute/server-group'
            onNavigate={(path: any) => navigate(path)} />
        </div>
      </ECPGrid>
      {/* <ECPDivider variant="fullWidth" /> */}
      <hr className="header-divider" />

      <ECPBackdrop open={listStatus === 'loading'} />

      {/* <ECPGrid size={6}>
        {successMessage && (
          <Box className="success-message"
          >
            {successMessage}
          </Box>
        )}
      </ECPGrid> */}

      {/* Alert */}
      {alert.type && (
        <ECPGrid size={6} className="alert-grid">
          <ECPAlert severity={alert.type || "info"} message={alert.message} />
        </ECPGrid>
      )}

      {/* Accordion */}
     <ECPGrid size={12} sx={{ marginTop: "24px" }}>
        {isServerGrpCreate &&
          <Accordion
            expanded={accordionOpen}
            onChange={() => setAccordionOpen(!accordionOpen)}
            className={`create-group-accordion ${accordionOpen ? "expanded" : ""}`}
          >
            <AccordionSummary
              expandIcon={<ECPMuiIcon iconName="ExpandMore" />}
              className="accordion-header"
            >
              <Typography sx={{ display: "flex", alignItems: 'center', gap: '8px' }}><ECPMuiIcon iconName="AddBoxOutlined" /> {Utils.translate('compute.serverGroups.createServerGroup')}</Typography>
            </AccordionSummary>

  <AccordionDetails className="accordion-details">
    
          <ECPGrid size={12}>
        <ECPGrid
    container
    columns={12}
    columnSpacing={2}
    alignItems="flex-start"
  >
    {/* Server Group Name - 4 columns */}
    <ECPGrid size={6}>
      <ECPTextField
        key={accordionOpen ? "server-group-form-open" : "server-group-form-closed"}
        required
        variant="outlined"
        label={Utils.translate(
          'compute.serverGroups.serverGroupName'
        )}
        value={newGroup.name}
        fullWidth
         size="small"
        error={!!nameError}
        helperText={nameError || ""}
        onChange={(e) => {
          setNewGroup({
            ...newGroup,
            name: e.target.value
          });
          validateName(e.target.value);
        }}
      />
    </ECPGrid>

    {/* Policy - 4 columns */}
    <ECPGrid size={3}>
      <ECPSelect
        label={Utils.translate(
          'compute.serverGroups.selectPolicy'
        )}
        value={newGroup.policy}
        fullWidth
        options={
          policies?.map((policy: any) => ({
            label: policy.name,
            value: policy.name,
          })) || []
        }
        onSelect={(value) =>
          setNewGroup({
            ...newGroup,
            policy: value,
          })
        }
      />
    </ECPGrid>

    {/* Buttons - 4 columns */}
    <ECPGrid size={3}>
      <Box
        className="form-buttons"
        sx={{
          display: "flex",
          gap: "12px",
          width: "100%",
        }}
      >
        <ECPButton
          variant="contained"
          // className={`create-btn ${
          //   !newGroup.name ||
          //   !newGroup.policy ||
          //   !!nameError
          //     ? "disabled"
          //     : ""
          // }`}
          onClick={handleCreateGroup}
          disabled={
            !newGroup.name ||
            !newGroup.policy ||
            !!nameError
          }
          //sx={{ flex: 1 }}
          label= {Utils.translate("common.create")}
        />
         
        

        <ECPButton
          variant="outlined"
          //className="cancel-btn"
          onClick={handleCancel}
          //sx={{ flex: 1 }}
          label={Utils.translate('common.cancel')}
        />
      </Box>
    </ECPGrid>
         </ECPGrid>
  </ECPGrid>
  
</AccordionDetails>
          </Accordion>
        }
      </ECPGrid>

      <ECPGrid size={12} style={{ marginTop: "16px" }}>
        <ECPTableSearch
          columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
          data={rows}
          label='Columns'
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      <ECPGrid size={12}>
        <ECPTable
          columns={columns}
          //rows={filteredData ?? filteredRows}
          rows={rows}
          showCheckBox={false}
          showExpandableRow={isServerGrpDetailExp}
          showDeleteButton={false}
          showRefreshButton
          doDelete={handleDelete}
          doRefresh={handleRefresh}
          doClickCellLink={doClickCellLink}
          doRowAction={isServerGrpDelete ? handleRowDelete : undefined}
          expandableFields={fields}
          showRowDeleteButton={true}
          doPaginationAndSorting={handleSortingAndPagination}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={filteredData?.length > 0 ? filteredData?.length : servergroupList?.length}
          pageSize={Utils?.constants?.pageSize}
          actionType={isServerGrpDelete ? "delete" : undefined}
          rowBtnLabel={isServerGrpDelete ? "DELETE" : undefined}
        />
      </ECPGrid>



      {/* Confrimation Dialog for Delete */}
      <ECPDialog
        open={deleteConfirmationDialog}
        title='Delete Confirmation'
        className='ECP-dialog'
        body={
          <>
            <div className="delete-dialog-content">
              <ECPTypography className="delete-dialog-text">
                You are about to delete "<strong>{rowToDelete?.name}</strong>".
              </ECPTypography>
              <ECPTypography className="delete-dialog-text">
                This action is permanent and cannot be undone.
              </ECPTypography>

              <ECPTypography className="delete-dialog-text">
                To confirm deletion, type <strong className="danger-text">DELETE</strong> (case-sensitive) in the text box below.
              </ECPTypography>
            </div>

            <div className="delete-dialog-input">
              <ECPTextField
                variant='outlined'
                value={deleteInputValue}
                onChange={(e: any) => setDeleteInputValue(e.target.value)}
                placeholder='DELETE'
                className="delete-textfield"
                ishelpertext={false}
                sx={{
                  width: "100%",
                  "& .MuiInputBase-root": {
                    width: "100%",
                  },
                }}
              />
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={handleCloseAllDeleteDialogs}
              //className='cancel-button'
              label='CANCEL'
              variant='outlined'
              sx={{width:"auto"}}
            />

            <ECPButton
              label='CONTINUE'
              //className='continue-button'
              onClick={handleContinueDelete}
              disabled={deleteInputValue !== 'DELETE'}
              sx={{width:"auto"}}
            />
          </>
        }
      />

      <ECPDialog
        open={finalDeleteDialog}
        className='Delete-dialog'
        title='Final Delete Confirmation'
        body={
          <div className="final-delete-content">
            <ECPTypography className="delete-dialog-text">
              Are you sure you want to permanently delete this item ?
            </ECPTypography>

            <ECPTypography className="delete-dialog-text">
              This action cannot be undone later.
            </ECPTypography>
          </div>
        }
        actions={
          <>
            <ECPButton
              onClick={handleCloseAllDeleteDialogs}
              //className='cancel-button'
              label='CANCEL'
              variant='outlined'
              sx={{width:"auto"}}
            />

            <ECPButton
              label='DELETE'
              onClick={confirmDeleteKeyPair}
              className='delete-button'
              sx={{width:"auto"}}
            />
          </>
        }
      />



    </Box>
  );
};

export default ServerGroups;
