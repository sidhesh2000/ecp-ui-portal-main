// @ts-nocheck
import React, { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPSelect,
  ECPTypography,
  ECPButton,
  ECPAlert,
  ECPBackdrop,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { createAwxScmProject, resetScmProjectsPageStatus } from "../../slices/awx-scm-projects-slice";
import { fetchAwxCredentialsList } from "../../slices/awx-credential-slice";

interface CreateScmProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateScmProjectModal({
  open,
  onClose,
  onSuccess,
}: CreateScmProjectModalProps) {
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;

  const createStatus = useSelector(
    (state: RootState) => state?.awxScmProjectsReducer?.status?.createScmProjectStatus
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
  const [scmBranch, setScmBranch] = useState<string>("main");
  const [scmCredentialId, setScmCredentialId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    if (open) {
      dispatch(fetchAwxCredentialsList({ page: 1, page_size: 100 }));
    }
  }, [open, dispatch]);

  const handleSubmit = async () => {
    if (!name.trim() || !scmUrl.trim()) {
      setErrorMsg("Name and SCM URL are required");
      return;
    }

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
      if (String(scmCredentialId).trim() !== "") {
        payload.scm_credential_id = Number(scmCredentialId);
      }

      const res = await dispatch(createAwxScmProject(payload));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to create SCM project";
        throw new Error(errorMsg);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to create SCM project");
    } finally {
      dispatch(resetScmProjectsPageStatus());
    }
  };

  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title="Create SCM Project"
      maxWidth="md"
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          <ECPBackdrop open={createStatus === "loading" || credentialsStatus === "loading"} />
          {errorMsg && (
            <ECPBox sx={{ mb: 2 }}>
              <ECPAlert severity="error">{errorMsg}</ECPAlert>
            </ECPBox>
          )}

          <ECPGrid container spacing={3}>
            <ECPGrid size={12}>
              <ECPBox sx={{ mb: 2 }}>
                <ECPTextField
                  label="Name *"
                  placeholder="Enter project name"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={name}
                  onChange={(e: any) => setName(e.target.value)}
                />
              </ECPBox>

              <ECPBox sx={{ mb: 2 }}>
                <ECPTextField
                  label="Description"
                  placeholder="Enter description"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={description}
                  onChange={(e: any) => setDescription(e.target.value)}
                />
              </ECPBox>

              <ECPBox sx={{ mb: 2 }}>
                <ECPTextField
                  label="SCM URL *"
                  placeholder="https://github.com/example/repo"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={scmUrl}
                  onChange={(e: any) => setScmUrl(e.target.value)}
                />
              </ECPBox>

              <ECPBox sx={{ mb: 2 }}>
                <ECPTextField
                  label="Branch"
                  placeholder="main"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={scmBranch}
                  onChange={(e: any) => setScmBranch(e.target.value)}
                />
              </ECPBox>

              <ECPBox sx={{ mb: 2 }}>
                <ECPSelect
                  label="SCM Credential"
                  placeholder="Select credential (optional)"
                  options={[
                    { label: "None", value: "" },
                    ...credentials.map((cred) => ({
                      label: `${cred.display_name || cred.name} (ID: ${cred.id})`,
                      value: String(cred.id),
                    })),
                  ]}
                  value={scmCredentialId}
                  onChange={(value: any) => setScmCredentialId(value)}
                  fullWidth
                />
              </ECPBox>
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
            <ECPButton variant="outlined" label="Cancel" onClick={onClose} disabled={createStatus === "loading"} />
            <ECPButton
              variant="contained"
              label={createStatus === "loading" ? "Creating..." : "Create"}
              onClick={handleSubmit}
              disabled={createStatus === "loading"}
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
