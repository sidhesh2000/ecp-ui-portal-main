// @ts-nocheck
import React, { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPSelect,
  ECPButton,
  ECPAlert,
  ECPBackdrop,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { patchAwxScmProject, resetScmProjectsPageStatus } from "../../slices/awx-scm-projects-slice";
import { fetchAwxCredentialsList } from "../../slices/awx-credential-slice";

interface EditScmProjectModalProps {
  open: boolean;
  project: any | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditScmProjectModal({
  open,
  project,
  onClose,
  onSuccess,
}: EditScmProjectModalProps) {
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;

  const patchStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.patchScmProjectStatus
  );
  const credentialsStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialsListStatus
  );
  const credentials = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialsList || []
  );

  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [scmUrl, setScmUrl] = useState<string>("");
  const [scmBranch, setScmBranch] = useState<string>("");
  const [scmCredentialId, setScmCredentialId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Credential options: the user sees the name, the form stores the id
  const credentialOptions = (Array.isArray(credentials) ? credentials : []).map(
    (cred: any) => ({
      label: cred.display_name || cred.name,
      value: String(cred.id),
    })
  );

  useEffect(() => {
    if (project) {
      setName(project.name || "");
      setDescription(project.description || "");
      setScmUrl(project.scm_url || "");
      setScmBranch(project.scm_branch || "");
      // Prefill the saved credential id so the select shows its name
      setScmCredentialId(
        String(project.scm_credential_id ?? project.credential ?? "")
      );
      setErrorMsg("");
    }
  }, [project]);

  useEffect(() => {
    if (open) {
      dispatch(fetchAwxCredentialsList({ page: 1, page_size: 100 }));
    }
  }, [open, dispatch]);

  const handleSubmit = async () => {
    if (!project) return;

    setErrorMsg("");
    try {
      const payload: any = {
        name: name.trim(),
        description: description.trim(),
        scm_url: scmUrl.trim(),
        scm_branch: scmBranch.trim(),
        scm_refspec: "",
        scm_clean: false,
        scm_delete_on_update: false,
        scm_update_on_launch: true,
        allow_override: false,
      };
      // Submit the credential id (number), not the display name
      if (String(scmCredentialId).trim() !== "") {
        payload.scm_credential_id = Number(scmCredentialId);
      }

      const res = await dispatch(
        patchAwxScmProject({
          scm_project_id: project.id,
          payload,
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to update SCM project";
        throw new Error(errorMsg);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update SCM project");
    } finally {
      dispatch(resetScmProjectsPageStatus());
    }
  };

  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title="Edit SCM Project"
      maxWidth="md"
      sx={{
        "& .MuiDialog-paper": {
          width: "min(900px, 92vw)",
          maxWidth: "92vw",
          maxHeight: "80vh",
          borderRadius: "12px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        },
      }}
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          <ECPBackdrop open={patchStatus === "loading" || credentialsStatus === "loading"} />
          {errorMsg && (
            <ECPBox sx={{ mb: 2 }}>
              <ECPAlert severity="error" message={errorMsg} showCloseButton={false} />
            </ECPBox>
          )}

          {/* Three inputs per row */}
          <ECPGrid container spacing={2.5}>
            <ECPGrid size={4}>
              <ECPTextField
                label="Name"
                placeholder="Enter project name"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={4}>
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

            <ECPGrid size={4}>
              <ECPTextField
                label="SCM URL"
                placeholder="https://github.com/example/repo"
                variant="outlined"
                size="small"
                fullWidth
                value={scmUrl}
                onChange={(e: any) => setScmUrl(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={4}>
              <ECPTextField
                label="Branch"
                placeholder="main"
                variant="outlined"
                size="small"
                fullWidth
                value={scmBranch}
                onChange={(e: any) => setScmBranch(e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={4}>
              <ECPSelect
                label="SCM Credential"
                placeholder="Select credential (optional)"
                options={credentialOptions}
                value={scmCredentialId}
                onSelect={(value: any) => setScmCredentialId(value)}
                allowEmpty
                fullWidth
              />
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
            <ECPButton
              variant="outlined"
              label="Cancel"
              onClick={onClose}
              disabled={patchStatus === "loading"}
            />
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