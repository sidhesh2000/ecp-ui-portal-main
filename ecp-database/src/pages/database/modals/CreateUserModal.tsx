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

interface CreateUserModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: { name: string; password: string; host?: string; databases?: string[] }) => void;
  loading?: boolean;
}

export default function CreateUserModal({
  open,
  onClose,
  onConfirm,
  loading = false,
}: CreateUserModalProps) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [host, setHost] = useState("%");
  const [initialDatabases, setInitialDatabases] = useState("");

  useEffect(() => {
    if (open) {
      setName("");
      setPassword("");
      setShowPassword(false);
      setHost("%");
      setInitialDatabases("");
    }
  }, [open]);

  const handleSubmit = () => {
    if (!name || !password) return;
    const dbArray = initialDatabases
      ? initialDatabases.split(",").map((d) => d.trim()).filter(Boolean)
      : [];
    onConfirm({
      name,
      password,
      host,
      databases: dbArray,
    });
  };

  return (
    <ECPDialog open={open} sx={{
                    '& .MuiPaper-root': {
                        width: '40rem',
                        height:'25rem',
                        maxWidth: '70vw',
                        borderRadius: '8px',
                    },
                }} onClose={onClose} title="Create User" maxWidth="md" body={  <ECPBox sx={{ padding: "16px 8px" }}>
        <ECPGrid container spacing={3}>
          {/* Form Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="Name *"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="Password *"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                size="small"
                fullWidth
                value={password}
                onChange={(e: any) => setPassword(e.target.value)}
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
                label="Host"
                variant="outlined"
                size="small"
                fullWidth
                value={host}
                onChange={(e: any) => setHost(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666", marginLeft: "4px" }} />
                  ),
                }}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="Initial Databases"
                placeholder="Comma separated databases"
                variant="outlined"
                size="small"
                fullWidth
                value={initialDatabases}
                onChange={(e: any) => setInitialDatabases(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666", marginLeft: "4px" }} />
                  ),
                }}
              />
            </ECPBox>
          </ECPGrid>

          {/* Note Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ paddingLeft: "12px", paddingTop: "8px" }}>
              <ECPTypography variant="body2" sx={{ color: "#333333", marginBottom: "12px" }}>
                Specify the name of the new user and password.
              </ECPTypography>
              <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                Optionally provide the host of the user and a list of databases the user is granted access to.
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
            label="Create User"
            disabled={!name || !password || loading}
            onClick={handleSubmit}
          />
        </ECPBox>
      </ECPBox>}>
    
    </ECPDialog>
  );
}
