// @ts-nocheck
import React, { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPTypography,
  ECPButton,
  ECPAlert,
  ECPSelect,
  ECPBackdrop,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { patchAwxJobTemplate, resetJobTemplatesPageStatus } from "../../slices/awx-job-templates-slice";
import { fetchAwxInventoriesList } from "../../slices/awx-inventory-slice";
import { fetchAwxCredentialsList } from "../../slices/awx-credential-slice";
import { fetchAwxScmProjectsList, fetchAwxScmPlaybooks } from "../../slices/awx-scm-projects-slice";

interface EditJobTemplateModalProps {
  open: boolean;
  template: any | null;
  onClose: () => void;
  onSuccess: () => void;
}

const JOB_TYPE_OPTIONS = [
  { label: "Run", value: "run" },
  { label: "Check", value: "check" },
];

const VERBOSITY_OPTIONS = [
  { label: "0 (Normal)", value: "0" },
  { label: "1 (Verbose)", value: "1" },
  { label: "2 (More Verbose)", value: "2" },
  { label: "3 (Debug)", value: "3" },
  { label: "4 (Connection Debug)", value: "4" },
  { label: "5 (WinRM Debug)", value: "5" },
];

export default function EditJobTemplateModal({
  open,
  template,
  onClose,
  onSuccess,
}: EditJobTemplateModalProps) {
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;

  const patchStatus = useSelector(
    (state: RootState) => state?.awxJobTemplatesReducer?.status?.patchJobTemplateStatus
  );
  const inventoriesStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.inventoriesListStatus
  );
  const credentialsStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialsListStatus
  );
  const scmProjectsStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.scmProjectsListStatus
  );

  const inventories = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.inventoriesList || []
  );
  const credentials = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialsList || []
  );
  const scmProjects = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.scmProjectsList || []
  );
  const playbooks = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.items?.playbooks || []
  );
  const playbooksLoading = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.playbooksStatus === "loading"
  );

  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [jobType, setJobType] = useState<string>("run");
  const [inventoryId, setInventoryId] = useState<string>("");
  const [projectId, setProjectId] = useState<string>("");
  const [playbook, setPlaybook] = useState<string>("");
  const [machineCredentialId, setMachineCredentialId] = useState<string>("");
  const [forks, setForks] = useState<string>("0");
  const [limit, setLimit] = useState<string>("");
  const [verbosity, setVerbosity] = useState<string>("0");
  const [jobTags, setJobTags] = useState<string>("");
  const [skipTags, setSkipTags] = useState<string>("");
  const [timeoutVal, setTimeoutVal] = useState<string>("0");
  const [becomeEnabled, setBecomeEnabled] = useState<boolean>(false);
  const [diffMode, setDiffMode] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    if (template) {
      setName(template.name || "");
      setDescription(template.description || "");
      setJobType(template.job_type || "run");
      setInventoryId(String(template.inventory_id || ""));
      setProjectId(String(template.project_id || ""));
      setPlaybook(template.playbook || "");
      setMachineCredentialId(String(template.machine_credential_id || ""));
      setForks(String(template.forks || 0));
      setLimit(template.limit || "");
      setVerbosity(String(template.verbosity || 0));
      setJobTags(template.job_tags || "");
      setSkipTags(template.skip_tags || "");
      setTimeoutVal(String(template.timeout || 0));
      setBecomeEnabled(template.become_enabled || false);
      setDiffMode(template.diff_mode || false);
      setErrorMsg("");
    }
  }, [template]);

  useEffect(() => {
    // Load dropdown data when modal opens
    if (open) {
      dispatch(fetchAwxInventoriesList({ page: 1, page_size: 25 }));
      dispatch(fetchAwxCredentialsList({ page: 1, page_size: 25 }));
      dispatch(fetchAwxScmProjectsList({ page: 1, page_size: 25 }));
    }
  }, [dispatch, open]);

  useEffect(() => {
    // Fetch playbooks when a project is selected
    if (projectId) {
      dispatch(fetchAwxScmPlaybooks(Number(projectId)));
    }
  }, [dispatch, projectId]);

  const handleSubmit = async () => {
    if (!template) return;

    setErrorMsg("");
    try {
      const res = await dispatch(
        patchAwxJobTemplate({
          template_id: template.id,
          payload: {
            name: name.trim(),
            description: description.trim(),
            job_type: jobType,
            inventory_id: Number(inventoryId),
            project_id: Number(projectId),
            playbook: playbook.trim(),
            machine_credential_id: Number(machineCredentialId) || 0,
            forks: Number(forks) || 0,
            limit: limit.trim(),
            verbosity: Number(verbosity) || 0,
            job_tags: jobTags.trim(),
            skip_tags: skipTags.trim(),
            timeout: Number(timeoutVal) || 0,
            become_enabled: becomeEnabled,
            diff_mode: diffMode,
            extra_vars: {},
          },
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to update job template";
        throw new Error(errorMsg);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update job template");
    } finally {
      dispatch(resetJobTemplatesPageStatus());
    }
  };

  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title="Edit Job Template"
      maxWidth="md"
      sx={{
        "& .MuiDialog-paper": {
          width: "min(900px, 92vw)",
          maxWidth: "92vw",
          maxHeight: "70vh",
          borderRadius: "12px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        },
      }}
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          <ECPBackdrop open={patchStatus === "loading" || inventoriesStatus === "loading" || credentialsStatus === "loading" || scmProjectsStatus === "loading" || playbooksLoading} />
          {errorMsg && (
            <ECPBox sx={{ mb: 2 }}>
              <ECPAlert severity="error">{errorMsg}</ECPAlert>
            </ECPBox>
          )}

          <ECPGrid container spacing={2.5}>
            <ECPGrid size={3}>
              <ECPTextField
                label="Name"
                placeholder="Enter template name"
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
                label="Job Type"
                value={jobType}
                onChange={(e: any) => setJobType(e.target.value)}
                options={JOB_TYPE_OPTIONS}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Inventory"
                value={inventoryId}
                onChange={(e: any) => {
                  setInventoryId(e.target.value);
                }}
                options={inventories.map((inv: any) => ({
                  label: inv.name,
                  value: String(inv.id),
                }))}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Project"
                value={projectId}
                onChange={(e: any) => {
                  setProjectId(e.target.value);
                  setPlaybook(""); // Reset playbook when project changes
                }}
                options={scmProjects.map((proj: any) => ({
                  label: proj.name,
                  value: String(proj.id),
                }))}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Playbook"
                value={playbook}
                onChange={(e: any) => setPlaybook(e.target.value)}
                options={playbooks.map((playbook: any) => ({
                  label: playbook.name,
                  value: playbook.name,
                }))}
                size="small"
                fullWidth
                disabled={!projectId || playbooksLoading}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Machine Credential"
                value={machineCredentialId}
                onChange={(e: any) => setMachineCredentialId(e.target.value)}
                options={credentials.map((cred: any) => ({
                  label: cred.name,
                  value: String(cred.id),
                }))}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Forks"
                placeholder="0"
                variant="outlined"
                size="small"
                fullWidth
                value={forks}
                onChange={(e: any) => setForks(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Limit"
                placeholder="Enter limit"
                variant="outlined"
                size="small"
                fullWidth
                value={limit}
                onChange={(e: any) => setLimit(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPSelect
                label="Verbosity"
                value={verbosity}
                onChange={(e: any) => setVerbosity(e.target.value)}
                options={VERBOSITY_OPTIONS}
                size="small"
                fullWidth
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Job Tags"
                placeholder="Enter job tags"
                variant="outlined"
                size="small"
                fullWidth
                value={jobTags}
                onChange={(e: any) => setJobTags(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Skip Tags"
                placeholder="Enter skip tags"
                variant="outlined"
                size="small"
                fullWidth
                value={skipTags}
                onChange={(e: any) => setSkipTags(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <ECPTextField
                label="Timeout"
                placeholder="0"
                variant="outlined"
                size="small"
                fullWidth
                value={timeoutVal}
                onChange={(e: any) => setTimeoutVal(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={3}>
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  fontSize: 13,
                  color: "#1A1A1A",
                  cursor: "pointer",
                  marginTop: 8,
                }}
              >
                <input
                  type="checkbox"
                  checked={becomeEnabled}
                  onChange={(e) => setBecomeEnabled(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <span>
                  <b>Become Enabled</b>
                  <br />
                  <span style={{ color: "#666" }}>Run with privilege escalation</span>
                </span>
              </label>
            </ECPGrid>

            <ECPGrid size={3}>
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  fontSize: 13,
                  color: "#1A1A1A",
                  cursor: "pointer",
                  marginTop: 8,
                }}
              >
                <input
                  type="checkbox"
                  checked={diffMode}
                  onChange={(e) => setDiffMode(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <span>
                  <b>Diff Mode</b>
                  <br />
                  <span style={{ color: "#666" }}>Show differences in files</span>
                </span>
              </label>
            </ECPGrid>
          </ECPGrid>

          {/* Buttons */}
          <ECPBox
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              marginTop: "24px",
              paddingTop: "12px",
              borderTop: "1px solid #E0E0E0",
            }}
          >
            <ECPButton variant="outlined" label="Cancel" onClick={onClose} disabled={patchStatus === "loading"} />
            <ECPButton
              variant="contained"
              label={patchStatus === "loading" ? "Updating..." : "Update"}
              onClick={handleSubmit}
              disabled={patchStatus === "loading"}
              sx={{
                background: "#0081A7",
                color: "#FFFFFF",
                "&:hover": { background: "#006b87" },
              }}
            />
          </ECPBox>
        </ECPBox>
      }
    />
  );
}
