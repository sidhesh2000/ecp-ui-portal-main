// @ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPGrid,
  ECPSplitButtonV2,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
  ECPSelect,
  ECPMuiIcon,
  ECPPasswordInput,
  ECPInput
} from "ecp-design-system";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import EditCredentialModal from "../modals/EditCredentialModal";
import {
  fetchAwxCredentialsList,
  createAwxCredential,
  deleteAwxCredential,
  resetCredentialPageStatus,
  fetchAwxCredentialTypes,
} from "../../slices/awx-credential-slice";

const CONFIRM_KEYWORD = "DELETE";

export default function AwxCredentialsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const credentials = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialsList || []
  );
  const totalCredentials = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.totalCredentials || credentials.length
  );
  const loading = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialsListStatus === "loading"
  );
  const credentialsListStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialsListStatus
  );
  const createStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.createCredentialStatus
  );
  const deleteStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.deleteCredentialStatus
  );
  const credError = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.error
  );
  const credentialTypes = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialTypes || []
  );
  const credentialTypesStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialTypesStatus
  );

  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  // Alert state
  const [alert, setAlert] = useState<{ message: string; type: "success" | "error" | "info" | "warning" | undefined }>({
    message: "",
    type: undefined,
  });

  // Accordion form state (Create Credential)
  const [expand, setExpand] = useState<boolean>(false);
  const [credentialType, setCredentialType] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [sshKeyData, setSshKeyData] = useState<string>("");
  const [sshKeySign, setSshKeySign] = useState<string>("");
  const [sshKeyUnlock, setSshKeyUnlock] = useState<string>("");
  const [becomeMethod, setBecomeMethod] = useState<string>("");
  const [becomeUsername, setBecomeUsername] = useState<string>("");
  const [becomePassword, setBecomePassword] = useState<string>("");

  // Edit / Delete Modals
  const [editingCred, setEditingCred] = useState<any | null>(null);
  const [deletingCred, setDeletingCred] = useState<any | null>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState<string>("");

  const showAlert = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "info"
  ) => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: "", type: undefined }), 6000);
  };

  const handleToggleAccordion = () => {
    setExpand((prev) => !prev);
  };

  useEffect(() => {
    if (credError) {
      showAlert(typeof credError === "string" ? credError : JSON.stringify(credError), "error");
    }
  }, [credError]);

  const columns = [
    { id: "display_name", label: "Display Name", type: "link", disablePadding: false, isLink: true, link: "/iac/credentials" },
    { id: "name", label: "Internal Credential Name", type: "text", disablePadding: false },
    { id: "organization_name", label: "Organization", type: "text", disablePadding: false },
    { id: "modified", label: "Updated", type: "text", disablePadding: false },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false },
  ];

  const handleClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo.id}`);
  };

  const loadData = () => {
    if (credentialsListStatus === "idle") {
      dispatch(fetchAwxCredentialsList());
    }
    if (credentialTypesStatus === "idle") {
      dispatch(fetchAwxCredentialTypes());
    }
  };

  const doRefresh = () => {
    dispatch(fetchAwxCredentialsList());
    dispatch(fetchAwxCredentialTypes());
  };

  useEffect(() => {
    loadData();
  }, [dispatch, credentialsListStatus, credentialTypesStatus]);

  useEffect(() => {
    if (Array.isArray(credentials)) {
      const formattedRows = credentials.map((item) => ({
        id: item.id,
        display_name: item.display_name || item.name,
        name: item.name,
        organization_name: item.organization_name || "-",
        modified: item.modified ? new Date(item.modified).toLocaleDateString() : "-",
        actionButton: (
          <ECPSplitButtonV2
            label="Edit"
            actions={[
              {
                id: "delete",
                label: "Delete",
                itemListColor: "#D81C35",
                onClick: () => {
                  setDeletingCred(item);
                  setConfirmDeleteText("");
                },
              },
            ]}
            labelColor="black"
            onMainBtnClick={() => setEditingCred(item)}
          />
        ),
      }));

      setAllTableData(formattedRows);
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setTableData(formattedRows.slice(start, end));
    } else {
      setAllTableData([]);
      setTableData([]);
    }
  }, [credentials, pageNumber, rowsPerPage]);

  // Client-side filtering
  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    if (filtered.length <= rowsPerPage) {
      setTableData(filtered);
      setPageNumber(1);
    } else {
      setTableData(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    newPageNumber: number,
    newRowsPerPage: string
  ) => {
    setRowsPerPage(Number(newRowsPerPage));
    setPageNumber(Number(newPageNumber));
    if (orderBy || activeFilters.length > 0) {
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (newPageNumber - 1) * Number(newRowsPerPage);
      const end = start + Number(newRowsPerPage);
      setTableData(sorted.slice(start, end));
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

  // Create Credential
  const handleCreate = async () => {
    if (!name.trim() || !credentialType) {
      showAlert("Name and credential type are required", "error");
      return;
    }

    try {
      const payload: any = {
        credential_type: credentialType,
        name: name.trim(),
        description: description.trim(),
      };

      // Add fields based on credential type
      if (credentialType === "machine") {
        if (username.trim()) payload.username = username.trim();
        if (password.trim()) payload.password = password.trim();
        if (sshKeyData.trim()) payload.ssh_key_data = sshKeyData.trim();
        if (sshKeySign.trim()) payload.ssh_key_sign = sshKeySign.trim();
        if (sshKeyUnlock.trim()) payload.ssh_key_unlock = sshKeyUnlock.trim();
        if (becomeMethod.trim()) payload.become_method = becomeMethod.trim();
        if (becomeUsername.trim()) payload.become_username = becomeUsername.trim();
        if (becomePassword.trim()) payload.become_password = becomePassword.trim();
      } else if (credentialType === "gitlab_token" || credentialType === "github_token") {
        if (password.trim()) payload.token = password.trim();
      }

      const res = await dispatch(createAwxCredential(payload as any));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to create credential";
        throw new Error(errorMsg);
      }
      showAlert("Credential created successfully", "success");
      // Reset form
      setCredentialType("");
      setName("");
      setDescription("");
      setUsername("");
      setPassword("");
      setSshKeyData("");
      setSshKeySign("");
      setSshKeyUnlock("");
      setBecomeMethod("");
      setBecomeUsername("");
      setBecomePassword("");
      setExpand(false);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to create credential", "error");
    } finally {
      dispatch(resetCredentialPageStatus());
    }
  };

  const handleCancelCreate = () => {
    setCredentialType("");
    setName("");
    setDescription("");
    setUsername("");
    setPassword("");
    setSshKeyData("");
    setSshKeySign("");
    setSshKeyUnlock("");
    setBecomeMethod("");
    setBecomeUsername("");
    setBecomePassword("");
    setExpand(false);
  };

  // Delete Credential
  const handleDeleteConfirm = async () => {
    if (!deletingCred || confirmDeleteText !== CONFIRM_KEYWORD) return;
    try {
      const res = await dispatch(deleteAwxCredential(deletingCred.id));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to delete credential";
        throw new Error(errorMsg);
      }
      showAlert("Credential deleted successfully", "success");
      setDeletingCred(null);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to delete credential", "error");
    } finally {
      dispatch(resetCredentialPageStatus());
    }
  };

  return (
    <ECPBox sx={{ width: "100%" }}>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBox sx={{ display: "flex", alignItems: "center", padding: "15px 6px 8px 6px" }}>
          <ECPTypography sx={{ color: "#8A8A8A", fontSize: "14px" }}>
            IAC&nbsp;/&nbsp;Credentials
          </ECPTypography>
        </ECPBox>
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={12} sx={{ my: 1 }}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      {/* Accordion - Create Credential */}
      <ECPGrid style={{ paddingTop: "0.5rem", paddingBottom: "1rem" }} size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={handleToggleAccordion}
          title="Create Credential"
          leftIcon="AddCircleOutline"
        >
          <ECPGrid container spacing={2} sx={{ padding: "20px 4px" }}>
            <ECPGrid size={3}>
              <ECPTextField
                label="Name"
                placeholder="Enter credential name"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Description"
                placeholder="Enter description"
                variant="outlined"
                size="small"
                fullWidth
                value={description}
                onChange={(e: any) => setDescription(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Credential Type"
                value={credentialType}
                onChange={(e: any) => setCredentialType(e.target.value)}
                options={credentialTypes.map((type: any) => ({
                  label: type.label,
                  value: type.value,
                }))}
                size="small"
                fullWidth
              />
            </ECPGrid>

            {/* TYPE DETAILS - Machine */}
            {credentialType === "machine" && (
              <>
                <ECPGrid size={12}>
                  <ECPTypography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, color: "#1A1A1A", mb: 1 }}
                  >
                    TYPE DETAILS
                  </ECPTypography>
                </ECPGrid>

                <ECPGrid size={3}>
                  <ECPTextField
                    label="Username"
                    placeholder="Enter username"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={username}
                    onChange={(e: any) => setUsername(e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={3}>
                  <ECPPasswordInput 
                  label="Password"
                  placeholder="Enter password"
                  type="password"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={password}
                  onChange={(e: any) => setPassword(e.target.value)}
                  />
                </ECPGrid>

                {/* SSH Fields - Separate Row */}
                <ECPGrid size={12}>
                <ECPGrid container spacing={2}>

                    {/* SSH Private Key */}
                    <ECPGrid size={3}>
                      <ECPInput
                        label="SSH Private Key"
                        placeholder="Enter SSH private key"
                        variant="outlined"
                        size="small"
                        fullWidth
                        multiline
                        rows={2}
                        value={sshKeyData}
                        onChange={(e: any) => setSshKeyData(e.target.value)}
                      />
                    </ECPGrid>

                  {/* Signed SSH Certificate */}
                  <ECPGrid size={3}>
                    <ECPInput
                      label="Signed SSH Certificate"
                      placeholder="Enter signed SSH certificate"
                      variant="outlined"
                      size="small"
                      fullWidth
                      multiline
                      rows={2}
                      value={sshKeySign}
                      onChange={(e: any) => setSshKeySign(e.target.value)}
                    />
                  </ECPGrid>

               </ECPGrid>
              </ECPGrid>

                <ECPGrid size={3}>
                  <ECPTextField
                    label="Private Key Passphrase"
                    placeholder="Enter passphrase"
                    type="password"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={sshKeyUnlock}
                    onChange={(e: any) => setSshKeyUnlock(e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={3}>
                  <ECPTextField
                    label="Privilege Escalation Method"
                    placeholder="e.g., sudo"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={becomeMethod}
                    onChange={(e: any) => setBecomeMethod(e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={3}>
                  <ECPTextField
                    label="Privilege Escalation Username"
                    placeholder="Enter username"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={becomeUsername}
                    onChange={(e: any) => setBecomeUsername(e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={3}>
                  <ECPTextField
                    label="Privilege Escalation Password"
                    placeholder="Enter password"
                    type="password"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={becomePassword}
                    onChange={(e: any) => setBecomePassword(e.target.value)}
                  />
                </ECPGrid>
              </>
            )}

            {/* TYPE DETAILS - GitLab/GitHub */}
            {(credentialType === "gitlab_token" || credentialType === "github_token") && (
              <>
                <ECPGrid size={12}>
                  <ECPTypography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, color: "#1A1A1A", mb: 1 }}
                  >
                    TYPE DETAILS
                  </ECPTypography>
                </ECPGrid>

                <ECPGrid size={12}>
                  <ECPTypography variant="body2" sx={{ color: "#666", mb: 2 }}>
                    Secrets are accepted only for the mock action and are not saved or displayed.{" "}
                    {credentialType === "gitlab_token" ? "GitLab" : "GitHub"} token maps to IAC Source Control credential.
                  </ECPTypography>
                </ECPGrid>

                <ECPGrid size={6}>
                  <ECPTextField
                    label="Token"
                    placeholder="Enter token"
                    type="password"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={password}
                    onChange={(e: any) => setPassword(e.target.value)}
                  />
                </ECPGrid>
              </>
            )}

            <ECPGrid size={12}>
              <ECPBox
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  marginTop: "10px",
                }}
              >
                <ECPButton
                  sx={{
                    fontSize: "0.8rem",
                    background: "#0081A7",
                    gap: "0.5rem",
                    color: "white",
                    padding: "6px 12px",
                    borderRadius: "4px",
                    "&:hover": { background: "#006b87" },
                  }}
                  variant="contained"
                  label={createStatus === "loading" ? "CREATING..." : "CREATE"}
                  disabled={!name.trim() || !credentialType || createStatus === "loading"}
                  onClick={handleCreate}
                />
                <ECPButton
                  variant="outlined"
                  label="CANCEL"
                  onClick={handleCancelCreate}
                />
              </ECPBox>
            </ECPGrid>
          </ECPGrid>
        </ECPAccordian>
      </ECPGrid>

      {/* Searching */}
      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter((col) => col.id !== "actionButton")}
          data={tableData}
          label="Column"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      {/* Table */}
      <ECPGrid size={12}>
        <ECPBackdrop open={loading || deleteStatus === "loading"} />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton
          showActionButton={false}
          doRefresh={doRefresh}
          doPaginationAndSorting={handleSortingAndPagination}
          doClickCellLink={handleClickCellLink}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0 ? filteredData?.length : allTableData?.length || totalCredentials
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* Edit Credential Modal */}
      {editingCred && (
        <EditCredentialModal
          open={Boolean(editingCred)}
          credential={editingCred}
          onClose={() => setEditingCred(null)}
          onSuccess={() => {
            showAlert("Credential updated successfully", "success");
            loadData();
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deletingCred && (
        <ECPDialog
          open={Boolean(deletingCred)}
          title="Delete Credential"
          onClose={() => setDeletingCred(null)}
          body={ <ECPBox sx={{ p: 2 }}>
            <ECPTypography sx={{ mb: 2, fontSize: "14px" }}>
              Are you sure you want to delete credential <b>{deletingCred.display_name || deletingCred.name}</b>?
              This action cannot be undone.
            </ECPTypography>
            <ECPTypography sx={{ mb: 1, fontSize: "13px", color: "#666" }}>
              Type <b>{CONFIRM_KEYWORD}</b> to confirm deletion:
            </ECPTypography>
            <ECPTextField
              fullWidth
              size="small"
              value={confirmDeleteText}
              onChange={(e: any) => setConfirmDeleteText(e.target.value)}
              placeholder={`Type ${CONFIRM_KEYWORD}`}
            />
            <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
              <ECPButton
                variant="outlined"
                label="CANCEL"
                onClick={() => setDeletingCred(null)}
              />
              <ECPButton
                variant="contained"
                label={deleteStatus === "loading" ? "DELETING..." : "DELETE"}
                disabled={confirmDeleteText !== CONFIRM_KEYWORD || deleteStatus === "loading"}
                sx={{
                  backgroundColor: "#D81C35",
                  color: "#fff",
                  "&:hover": { backgroundColor: "#b31327" },
                }}
                onClick={handleDeleteConfirm}
              />
            </ECPBox>
          </ECPBox>}
        >
         
        </ECPDialog>
      )}
    </ECPBox>
  );
}