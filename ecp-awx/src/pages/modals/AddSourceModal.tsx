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
import { fetchAwxCredentialsList } from "../../slices/awx-credential-slice";
import { createAwxInventorySource, resetSourceHostStatus } from "../../slices/awx-source-host-slice";

interface AddSourceModalProps {
  open: boolean;
  inventoryId: number | string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddSourceModal({
  open,
  inventoryId,
  onClose,
  onSuccess,
}: AddSourceModalProps) {
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;

  const credentials = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialsList || []
  );
  const loadingCreds = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialsListStatus === "loading"
  );
  const createSourceStatus = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.status?.createSourceStatus
  );

  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [credentialId, setCredentialId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    if (open) {
      setErrorMsg("");
      dispatch(fetchAwxCredentialsList());
    }
  }, [open, dispatch]);

  useEffect(() => {
    if (credentials.length > 0 && !credentialId) {
      setCredentialId(String(credentials[0].id));
    }
  }, [credentials, credentialId]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setErrorMsg("Source name is required");
      return;
    }

    if (!credentialId) {
      setErrorMsg("Please select an ECP credential");
      return;
    }

    setErrorMsg("");
    try {
      const res = await dispatch(
        createAwxInventorySource({
          inventoryId,
          payload: {
            name: name.trim(),
            description: description.trim(),
            credential_id: Number(credentialId),
          },
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to create inventory source";
        throw new Error(errorMsg);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to create inventory source");
    } finally {
      dispatch(resetSourceHostStatus());
    }
  };

  const credentialOptions = credentials.map((c) => ({
    label: `${c.display_name || c.name} (ID: ${c.id})`,
    value: String(c.id),
  }));

  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title="Add ECP Inventory Source"
      maxWidth="md"
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          {errorMsg && (
            <ECPBox sx={{ mb: 2 }}>
              <ECPAlert severity="error">{errorMsg}</ECPAlert>
            </ECPBox>
          )}

          <ECPGrid container spacing={3}>
            {/* Form Side */}
            <ECPGrid size={7}>
              <ECPBox sx={{ mb: 2 }}>
                <ECPTextField
                  label="Source Name *"
                  placeholder="e.g. ecp-instances"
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
                  placeholder="Optional description"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={description}
                  onChange={(e: any) => setDescription(e.target.value)}
                />
              </ECPBox>

              <ECPBox sx={{ mb: 2 }}>
                <ECPSelect
                  label="ECP Credential *"
                  placeholder="Select Credential"
                  size="small"
                  fullWidth
                  options={credentialOptions}
                  value={credentialId}
                  onChange={(e: any) => setCredentialId(e.target.value)}
                  disabled={loadingCreds}
                />
              </ECPBox>
            </ECPGrid>

            {/* Note Side */}
            <ECPGrid size={5}>
              <ECPBox sx={{ paddingLeft: "12px", paddingTop: "8px" }}>
                <ECPTypography variant="body2" sx={{ color: "#333333", marginBottom: "12px" }}>
                  Connect an ECP credential to synchronize and discover virtual machines into this inventory.
                </ECPTypography>
                <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                  <b>Please note:</b> Once created, you can trigger manual or periodic synchronization from the inventory sources list.
                </ECPTypography>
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
            <ECPButton variant="outlined" label="Cancel" onClick={onClose} disabled={createSourceStatus === "loading"} />
            <ECPButton
              variant="contained"
              label={createSourceStatus === "loading" ? "Adding..." : "Add Source"}
              onClick={handleSubmit}
              disabled={createSourceStatus === "loading" || !name.trim()}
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
