import * as React from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
} from "@mui/material";

import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from 'react';
import './key-pair-listing.scss';
import { store } from 'ecp-store/store';
import { ECPBreadcrumb, ECPTable, ECPBackdrop, ECPTableSearch, ECPDivider, ECPGrid, ECPAlert, ECPButton, ECPTypography, ECPDialog, ECPTextField, ECPMuiIcon } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchKeyPairList,
  // resetKeyPairList, 
  addKeyPairList, detailsKeyPairList, deleteKeyPair
} from '../../../slices/key-pair-list-slice';
import KeyPairForm from "../key-pair-form/key-pair-form";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";

type RootState = ReturnType<typeof store.getState>;

export default function KeypairListing() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { type } = useParams();
  const keyPairListDetails = useSelector((state: RootState) => state.keyPairListReducer.items?.data);
  const expandedRowDetails = useSelector((state: RootState) => state.keyPairListReducer.details);
  const keyPairListStatus = useSelector(
    (state: RootState) => state?.keyPairListReducer.status
  );
  //const keyPairError = useSelector((state: RootState) => state.keyPairListReducer.error);

  //permission-checklist
  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionList = computePermissionList ? computePermissionList : userPermissionData;
  const isKeyPairList = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-keypairs:index");
  const isKeyPairDetailExpand = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-keypairs:show");
  const isKeyPairCreate = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-keypairs:create");
  const isKeyPairDelete = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-keypairs:delete");


  const [expanded, setExpanded] = React.useState(type ? true : false);
  const [importOption, setImportOption] = React.useState(type ? type === 'import' ? 'yes' : 'no' : "no");
  const [keyRows, setKeyRows] = useState<any[]>([]);
  const [newKey, setNewKey] = useState({ name: "", type: "", public_key: "" });
  //Pagination
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
  const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data

  // const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<any>(null);
  const [deleteConfirmationDialog, setDeleteConfirmationDialog] = useState(false);
  const [finalDeleteDialog, setFinalDeleteDialog] = useState(false);
  const [deleteInputValue, setDeleteInputValue] = useState('');

  type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: undefined,
  });

  interface KeyPairCreateType {
    name: string;
    type: 'ssh' | 'x509';
    public_key: string;
  }

  const columns: any[] = [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: 'Name',
    },
    {
      id: 'type',
      type: 'text',
      disablePadding: false,
      label: 'Type',
    },
    {
      id: 'fingerprint',
      type: 'text',
      disablePadding: false,
      label: 'Fingerprint',
    },
    ...(isKeyPairDelete ? [{
      label: '',
      id: 'key-pair-action-delete',
      type: 'action',
      disablePadding: false
    }] : [])

  ];

  const fields: { label: string; value: string }[] = [
    { label: 'Key Id', value: 'id' },
    { label: 'Public Key', value: 'public_key' },
    { label: 'Name', value: 'name' },
    { label: 'User Id', value: 'user_id' },
    { label: 'Fingerprint', value: 'fingerprint' },
    { label: 'Created', value: 'created' },
  ];


  const requestParam = {
    refresh: true
  }

  //Fetch keyPair list
  useEffect(() => {
    if (keyPairListStatus === "idle" && isKeyPairList) {
      dispatch(fetchKeyPairList(requestParam));
    } else if (keyPairListStatus === "succeeded" && keyPairListDetails) {
      const formattedRows = keyPairListDetails?.map((item: any) => ({
        id: item?.name,
        name: item?.name,
        type: item?.type,
        fingerprint: item?.fingerprint,
        public_key: item?.public_key
      }));
      //setKeyRows(formattedRows);
      const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
      const end = Number(start) + Number(rowsPerPage)

      setAllTableData(formattedRows)
      setKeyRows(formattedRows?.slice(start, end));
    }
  }, [keyPairListStatus, keyPairListDetails, dispatch])

  //Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage; // Slice data for current page
    const end = start + rowsPerPage;
    setKeyRows(allTableData?.slice(start, end));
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
      setKeyRows(paginated);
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
    setKeyRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);


  const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setAlert({ message, type });
  }

  // Get existing keypair names for duplicate validation
  const getExistingKeyPairNames = (): string[] => {
    return keyPairListDetails?.map((item: any) => item.name) || [];
  };


  //SetExpand for key Details
  const handleRowExpand = async (rowId: string | number) => {
    console.log("Expanding row:", rowId);
    const id = String(rowId);
    try {
      const resultAction = await dispatch(detailsKeyPairList(id));

      if (detailsKeyPairList.fulfilled.match(resultAction)) {
        return;
      } else {
        showAlert("Failed to load key pair details.", "error");
        console.error(resultAction);
      }
    } catch (err) {
      console.error("Error fetching details:", err);
      showAlert("Unexpected error loading details.", "error");
    }
  };


  //Download file
  const getDownloadKey = (fileName: string, privateKey: string) => {
    if (privateKey) {
      const pemContent = privateKey;
      const blob = new Blob([pemContent], { type: 'application/x-pem-file' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileName}.pem`; // Set the desired filename
      document.body.appendChild(a);
      a.click();

      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  }


  //Create KeyPair
  const handleCreateKey = async () => {
    // Ensure correct type value
    if (!['ssh', 'x509'].includes(newKey?.type)) {
      showAlert("Invalid key type. Must be 'ssh' or 'x509'.", "error");
      return;
    }

    // Check for duplicate names
    const existingNames = getExistingKeyPairNames();
    const isDuplicate = existingNames.some(
      (existingName: string) => existingName.toLowerCase() === newKey?.name.toLowerCase()
    );
    if (isDuplicate) {
      showAlert("A keypair with this name already exists.", "error");
      return;
    }

    //payload 
    const payload: KeyPairCreateType = {
      name: newKey?.name,
      type: newKey?.type as 'ssh' | 'x509',
      public_key: newKey?.public_key,
    };

    try {
      const resultAction = await dispatch(addKeyPairList(payload as any));
      // Check if API call succeeded
      if (addKeyPairList.fulfilled.match(resultAction)) {
        const privateKey = resultAction?.payload?.data[0]?.private_key;
        const downloadFileName = resultAction?.payload?.data[0]?.name;
        if (privateKey)
          getDownloadKey(downloadFileName, privateKey)
        dispatch(fetchKeyPairList(requestParam));
        setNewKey({ name: "", type: "", public_key: "" });
        setExpanded(false);
        showAlert(resultAction?.payload?.status?.message || "Key pair created successfully", "success");
        return;
      }

      // Check already exists key
      if (addKeyPairList.rejected.match(resultAction)) {
        const payload = resultAction.payload as any;

        const backendMessage =
          payload?.error?.details ||
          payload?.details ||
          payload?.status?.message ||
          "Failed to create key pair.";

        showAlert(backendMessage, "error");
      }

    } catch (err) {
      showAlert("Error adding key pair.", 'error');
    }
  };

  //Import KeyPair
  const handleImportKey = async () => {
    if (!["ssh", "x509"].includes(newKey?.type)) {
      showAlert("Invalid key type. Must be 'ssh' or 'x509'.", "error");
      return;
    }

    // Check for duplicate names
    const existingNames = getExistingKeyPairNames();
    const isDuplicate = existingNames.some(
      (existingName: string) => existingName.toLowerCase() === newKey?.name.toLowerCase()
    );
    if (isDuplicate) {
      showAlert("A keypair with this name already exists.", "error");
      return;
    }

    const payload: KeyPairCreateType = {
      name: newKey?.name,
      type: newKey?.type as "ssh" | "x509",
      public_key: newKey?.public_key,
    };

    try {
      const resultAction = await dispatch(addKeyPairList(payload as any));
      if (addKeyPairList.fulfilled.match(resultAction)) {
        const importedKey = resultAction?.payload?.data[0];

        setKeyRows((prevRows) => [importedKey, ...prevRows]);
        setNewKey({ name: "", type: "", public_key: "" });

        setExpanded(false);
        showAlert("Key pair imported successfully!", 'success');
        dispatch(fetchKeyPairList(requestParam));
        return;
      }

      if (addKeyPairList.rejected.match(resultAction)) {
        const payload = resultAction.payload as any;

        const backendMessage =
          payload?.error?.details ||
          payload?.details ||
          payload?.status?.message ||
          "Import failed.";


        showAlert(backendMessage, "error");
      }
    } catch (err: any) {
      console.error("Error importing key pair:", err);
      const message = typeof err === "string" ? err : err?.message || "Error importing key pair.";
      showAlert(message, 'error');
    }
  };

  //reset
  // useEffect(() => {
  //   return (
  //     () => {
  //       dispatch(resetKeyPairList());
  //     }
  //   )
  // }, []);


  const doRefresh = () => {
    dispatch(fetchKeyPairList(requestParam));
  }

  //Delete row
  const confirmDeleteKeyPair = async () => {
    if (!rowToDelete) return;

    try {
      const resultAction = await dispatch(deleteKeyPair(rowToDelete.name));

      if (deleteKeyPair.fulfilled.match(resultAction)) {
        dispatch(fetchKeyPairList(requestParam));
        showAlert("Key pair deleted successfully!", "success");
      } else {
        showAlert("Failed to delete key pair.", "error");
      }
    } catch (err: any) {
      showAlert(err?.message || "Delete failed", "error");
    } finally {
      handleCloseAllDeleteDialogs();
    }
  };


  //Single row action
  const doRowAction = (selectedRow: any) => {
    setRowToDelete(selectedRow);
    setDeleteInputValue('');
    setDeleteConfirmationDialog(true);
  };


  const handleCloseAllDeleteDialogs = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(false);
    setDeleteInputValue('');
    setRowToDelete(null);
  };

  const handleContinueDelete = () => {
    setDeleteConfirmationDialog(false);
    setFinalDeleteDialog(true);
  };


  const handleAccordionChange = () => setExpanded(!expanded);

  //Change Radio option Import Or Create
  const handleOptionChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    //setImportOption(event?.target?.value);
    const value = event.target.value;
    setImportOption(value);

    if (value === "no") {
      setNewKey((prev) => ({
        ...prev,
        public_key: "",
      }));
    }

    if (value === "yes") {
      setNewKey((prev) => ({
        ...prev,
        public_key: "",
      }));
    }
  };


  return (
    <>
      {/* Header */}
      <ECPGrid size={12}>

        <ECPGrid size={12}>
          <ECPBreadcrumb
            pathname='/compute/key-pair'
            onNavigate={(path: any) => navigate(path)} />
          <ECPDivider variant="fullWidth" />
        </ECPGrid>

        {/* Alert */}
        {alert.message && (
          <ECPGrid size={5} className="alert-grid">
            <ECPAlert severity={alert.type || "info"} message={alert.message} />
          </ECPGrid>
        )}



        {/* Accordion */}
       <ECPGrid size={12} sx={{ marginTop: "24px" }}>
          {isKeyPairCreate &&
            <Accordion expanded={expanded} onChange={handleAccordionChange} className="key_pair_accordion" style={{ marginTop: "5px" }}>
              <AccordionSummary expandIcon={<ECPMuiIcon iconName="ExpandMore" className="expand-icon" />}>
                <Typography className="accordion-title">
                  <ECPMuiIcon iconName="AddBoxOutlined" />
                  {Utils.translate("compute.KeyPairs.keypairAccordionTitle")}
                </Typography>
              </AccordionSummary>

              <AccordionDetails className="keypair_accordion-details">
                <Box className="radio-group-box">
                  <Typography variant="subtitle1" className="radio-title">
                    {Utils.translate("compute.KeyPairs.keyPairAccordionOption")}
                  </Typography>
                  <FormControl>
                    <RadioGroup row value={importOption} onChange={handleOptionChange}>
                      <FormControlLabel
                        value="yes"
                        control={<Radio size="small" />}
                        label={Utils.translate("compute.KeyPairs.yes")}
                      />
                      <FormControlLabel
                        value="no"
                        control={<Radio size="small" />}
                        label={Utils.translate("compute.KeyPairs.no")}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>


                <KeyPairForm
                  key={expanded ? "accordion-open" : "accordion-closed"}
                  mode={importOption === "yes" ? "import" : "create"}
                  newKey={newKey}
                  setNewKey={setNewKey}
                  onCreate={handleCreateKey}
                  onImport={handleImportKey}
                  existingKeyPairNames={getExistingKeyPairNames()}
                  onCancel={() => {
                    setNewKey({ name: "", type: "", public_key: "" });
                    setExpanded(false);
                  }}
                />
              </AccordionDetails>
            </Accordion>
          }
        </ECPGrid>

        {/* Table Search */}
        <ECPGrid size={12}>
          <div style={{ marginTop: '1rem' }}>
            <ECPTableSearch
              columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
              data={keyRows}
              label='Columns'
              allowEmpty={false}
              onFilter={getSearchDetail}
            />
          </div>
        </ECPGrid>

        <ECPGrid size={12}>
          <ECPBackdrop open={keyPairListStatus === 'loading'} />
          <ECPTable
            columns={columns}
            rows={keyRows}
            expandableFields={fields}
            expandedDetails={expandedRowDetails}
            onRowExpand={handleRowExpand}
            showRefreshButton
            showRowDeleteButton
            showCheckBox={false}
            showExpandableRow={isKeyPairDetailExpand}
            doRefresh={doRefresh}
            doRowAction={isKeyPairDelete ? doRowAction : undefined}
            actionType={isKeyPairDelete ? "delete" : undefined}
            rowBtnLabel={isKeyPairDelete ? "DELETE" : undefined}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={filteredData?.length > 0 ? filteredData?.length : keyPairListDetails?.length}
            pageSize={Utils?.constants?.pageSize}
          /></ECPGrid>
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
                You are about to delete  “<strong> {rowToDelete?.name}</strong>”.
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
                  margin: "0 !important",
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
          <>
            <div className="final-delete-content">
              <ECPTypography className="delete-dialog-text">
                Are you sure you want to permanently delete this item ?
              </ECPTypography>

              <ECPTypography className="delete-dialog-text">
                This action cannot be undone later.
              </ECPTypography>
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={handleCloseAllDeleteDialogs}
             // className='cancel-button'
              label='CANCEL'
              variant='outlined'
              sx={{width:"auto"}}
            />

            <ECPButton
              label='DELETE'
              onClick={confirmDeleteKeyPair}
              //className='delete-button'
              sx={{width:"auto"}}
            />
          </>
        }
      />
    </>
  );
}
