// @ts-nocheck
import { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPTypography,
  ECPButton,
  ECPMuiIcon,
} from "ecp-design-system";

interface EditUserModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: { current_name: string; current_host: string; new_name?: string; new_password?: string; new_host?: string }) => void;
  loading?: boolean;
  userData: { name: string; host: string } | null;
}

export default function EditUserModal({
  open,
  onClose,
  onConfirm,
  loading = false,
  userData,
}: EditUserModalProps) {
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [newHost, setNewHost] = useState("");

  useEffect(() => {
    if (open) {
      setNewName("");
      setNewPassword("");
      setShowPassword(false);
      setNewHost("");
    }
  }, [open, userData]);

  const handleSubmit = () => {
    if (!userData) return;
    onConfirm({
      current_name: userData.name,
      current_host: userData.host || "%",
      new_name: newName || undefined,
      new_password: newPassword || undefined,
      new_host: newHost || undefined,
    });
  };

  const isFormValid = newName.trim() !== "" || newPassword !== "" || newHost.trim() !== "";

  return (
    <ECPDialog open={open} onClose={onClose} title="Edit User" maxWidth="md" body={ <ECPBox sx={{ padding: "16px 8px" }}>
        <ECPGrid container spacing={3}>
          {/* Form Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="Name *"
                variant="outlined"
                size="small"
                fullWidth
                disabled
                value={userData?.name || ""}
                sx={{ backgroundColor: "#f9f9f9" }}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="Host"
                variant="outlined"
                size="small"
                fullWidth
                disabled
                value={userData?.host || "%"}
                sx={{ backgroundColor: "#f9f9f9" }}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="New Name"
                variant="outlined"
                size="small"
                fullWidth
                value={newName}
                onChange={(e: any) => setNewName(e.target.value)}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="New Password"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                size="small"
                fullWidth
                value={newPassword}
                onChange={(e: any) => setNewPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <ECPMuiIcon
                      iconName={showPassword ? "VisibilityOff" : "Visibility"}
                      sx={{ fontSize: "18px", cursor: "pointer", color: "#666" }}
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  ),
                }}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="New Host"
                variant="outlined"
                size="small"
                fullWidth
                value={newHost}
                onChange={(e: any) => setNewHost(e.target.value)}
              />
            </ECPBox>
          </ECPGrid>

          {/* Note Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ paddingLeft: "12px", paddingTop: "8px" }}>
              <ECPTypography variant="body2" sx={{ color: "#333333", marginBottom: "12px" }}>
                Specify a new name, new password or new host name for the user.
              </ECPTypography>
              <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                At least one of the new fields must be changed.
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
          <ECPButton
            variant="outlined"
            label="Cancel"
            onClick={onClose}
            sx={{
              backgroundColor: 'white',
              color: '#003560',
              fontWeight: '500',
              fontSize: '0.8rem',
              padding: '4px 10px',
            }}
          />
          <ECPButton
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
                }}}
            variant="contained"
            label="Apply Changes"
            disabled={!isFormValid || loading}
            onClick={handleSubmit}
          />
        </ECPBox>
      </ECPBox>}>
     
    </ECPDialog>
  );
}
