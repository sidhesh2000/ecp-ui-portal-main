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
import { patchAwxCredential, resetCredentialPageStatus, fetchAwxCredentialTypes } from "../../slices/awx-credential-slice";

interface EditCredentialModalProps {
  open: boolean;
  credential: any | null;
  onClose: () => void;
  onSuccess: () => void;
}

// Credential type may come back as a string ("machine") or an object ({ name } / { value })
const resolveCredentialType = (credential: any): string => {
  const raw =
    credential?.credential_type ??
    credential?.credential_type_name ??
    credential?.type ??
    "";
  if (raw && typeof raw === "object") {
    return String(raw.value ?? raw.name ?? raw.kind ?? "");
  }
  return String(raw || "");
};

export default function EditCredentialModal({
  open,
  credential,
  onClose,
  onSuccess,
}: EditCredentialModalProps) {
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;

  const patchStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.patchCredentialStatus
  );
  const credentialTypesStatus = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialTypesStatus
  );
  const credentialTypes = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialTypes || []
  );

  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [credentialType, setCredentialType] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [token, setToken] = useState<string>("");
  const [sshKeyData, setSshKeyData] = useState<string>("");
  const [sshKeySign, setSshKeySign] = useState<string>("");
  const [sshKeyUnlock, setSshKeyUnlock] = useState<string>("");
  const [becomeMethod, setBecomeMethod] = useState<string>("");
  const [becomeUsername, setBecomeUsername] = useState<string>("");
  const [becomePassword, setBecomePassword] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    if (credential) {
      setName(credential.name || "");
      setDescription(credential.description || "");
      setCredentialType(resolveCredentialType(credential));
      setUsername(credential.username || "");
      setPassword(credential.password || "");
      setToken(credential.token || "");
      setSshKeyData(credential.ssh_key_data || "");
      setSshKeySign(credential.ssh_key_sign || "");
      setSshKeyUnlock(credential.ssh_key_unlock || "");
      setBecomeMethod(credential.become_method || "");
      setBecomeUsername(credential.become_username || "");
      setBecomePassword(credential.become_password || "");
      setErrorMsg("");
    }
  }, [credential]);

  useEffect(() => {
    // Load credential types when modal opens
    if (open) {
      dispatch(fetchAwxCredentialTypes());
    }
  }, [dispatch, open]);

  // Type options: the user sees the label, the form stores the value.
  // The current type is always included so it displays even if the types list
  // has not loaded yet or does not contain it.
  const typeOptions = (Array.isArray(credentialTypes) ? credentialTypes : []).map(
    (type: any) => ({
      label: type.label || type.name || String(type.value),
      value: String(type.value ?? type.name),
    })
  );
  if (credentialType && !typeOptions.some((opt) => opt.value === credentialType)) {
    typeOptions.unshift({ label: credentialType, value: credentialType });
  }

  const handleSubmit = async () => {
    if (!credential) return;

    setErrorMsg("");
    try {
      const payload: any = {
        name: name.trim(),
        description: description.trim(),
        credential_type: credentialType,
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
        if (token.trim()) payload.token = token.trim();
      }

      const res = await dispatch(
        patchAwxCredential({
          id: credential.id,
          payload,
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to update credential";
        throw new Error(errorMsg);
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update credential");
    } finally {
      dispatch(resetCredentialPageStatus());
    }
  };

  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title="Edit Credential"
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
          <ECPBackdrop open={patchStatus === "loading" || credentialTypesStatus === "loading"} />
          {errorMsg && (
            <ECPBox sx={{ mb: 2 }}>
              <ECPAlert severity="error" message={errorMsg} showCloseButton={false} />
            </ECPBox>
          )}

          <ECPGrid container spacing={2.5}>
            <ECPGrid size={4}>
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
              <ECPSelect
                label="Credential Type"
                options={typeOptions}
                value={credentialType}
                onSelect={(value: any) => setCredentialType(value)}
                size="small"
                fullWidth
                disabled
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
                  <ECPTextField
                    label="Password"
                    placeholder="Leave blank to retain current"
                    type="password"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={password}
                    onChange={(e: any) => setPassword(e.target.value)}
                  />
                </ECPGrid>

                <ECPGrid size={3}>
                  <ECPTextField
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

                <ECPGrid size={3}>
                  <ECPTextField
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
                    placeholder="Leave blank to retain current"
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
                    placeholder="Leave blank to retain current"
                    type="password"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={token}
                    onChange={(e: any) => setToken(e.target.value)}
                  />
                </ECPGrid>
              </>
            )}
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
              label={patchStatus === "loading" ? "Updating..." : "Update Credential"}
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