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

interface UpdateInstanceModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: { name: string; allowed_cidrs: string[] }) => void;
  instanceName?: string;
  instanceId?: string;
  allowedCidrs?: string[];
  loading?: boolean;
}

export default function UpdateInstanceModal({
  open,
  onClose,
  onConfirm,
  instanceName = "",
  instanceId = "",
  allowedCidrs = ["0.0.0.0/0"],
  loading = false,
}: UpdateInstanceModalProps) {
  const [name, setName] = useState<string>("");
  const [allowedCidrsInput, setAllowedCidrsInput] = useState<string>("");

  useEffect(() => {
    if (open) {
      setName(instanceName);
      setAllowedCidrsInput(
        Array.isArray(allowedCidrs)
          ? allowedCidrs.join(", ")
          : allowedCidrs || "0.0.0.0/0"
      );
    }
  }, [open, instanceName, allowedCidrs]);

  const handleSubmit = () => {
    if (!name) return;

    const allowedCidrsArray = allowedCidrsInput
      ? allowedCidrsInput
          .split(",")
          .map((c: string) => c.trim())
          .filter(Boolean)
      : ["0.0.0.0/0"];

    onConfirm({
      name,
      allowed_cidrs: allowedCidrsArray,
    });
  };

  return (
    <ECPDialog
      open={open}
      sx={{
        "& .MuiPaper-root": {
          width: "50rem",
          maxWidth: "80vw",
          borderRadius: "8px",
          pb: "6px",
        },
      }}
      onClose={onClose}
      title="Update Instance"
      body={
        <ECPBox sx={{ padding: "16px 8px" }}>
          <ECPGrid container spacing={3}>
            {/* Left side: Input fields */}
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
              <ECPBox>
                <ECPTextField
                  label="Allowed CIDRs"
                  placeholder="0.0.0.0/0"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={allowedCidrsInput}
                  onChange={(e: any) => setAllowedCidrsInput(e.target.value)}
                  InputProps={{
                    endAdornment: (
                      <ECPMuiIcon
                        iconName="HelpOutline"
                        sx={{
                          fontSize: "16px",
                          color: "#666",
                          marginLeft: "4px",
                        }}
                      />
                    ),
                  }}
                />
              </ECPBox>
            </ECPGrid>

            {/* Right side: Information text */}
            <ECPGrid size={6}>
              <ECPBox
                sx={{
                  paddingLeft: "12px",
                  borderLeft: "1px solid #E0E0E0",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <ECPTypography
                  variant="body2"
                  sx={{ color: "#333333", marginBottom: "12px" }}
                >
                  Update the instance name and allowed CIDRs for this database
                  instance.
                </ECPTypography>
                <ECPTypography variant="body2" sx={{ color: "#666666" }}>
                  CIDRs is a comma-separated list of IPv4, IPv6 or mix of both
                  CIDRs that restrict access to the database service. E.g.:
                  0.0.0.0/0,202.78.240.0/24
                </ECPTypography>
              </ECPBox>
            </ECPGrid>
          </ECPGrid>

          {/* Bottom actions */}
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
              variant="contained"
              label="Update"
              disabled={!name || loading}
              onClick={handleSubmit}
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
                    },
                  }}
            />
          </ECPBox>
        </ECPBox>
      }
      maxWidth="md"
    ></ECPDialog>
  );
}