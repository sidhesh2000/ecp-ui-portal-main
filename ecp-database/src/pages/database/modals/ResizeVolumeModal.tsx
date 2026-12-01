// @ts-nocheck
import { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPTypography,
  ECPButton,
} from "ecp-design-system";

interface ResizeVolumeModalProps {
  open: boolean;
  onClose: () => void;
  // onConfirm now passes the full payload shape the API expects: { new_size: number }
  onConfirm: (payload: { new_size: number }) => void;
  currentSize: number | string;
  loading?: boolean;
}

export default function ResizeVolumeModal({
  open,
  onClose,
  onConfirm,
  currentSize,
  loading = false,
}: ResizeVolumeModalProps) {
  const [newSize, setNewSize] = useState<number | string>("");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (open) {
      setNewSize("");
      setError("");
    }
  }, [open]);

  const handleSubmit = () => {
    const numSize = Number(newSize);
    const currNum = Number(currentSize) || 0;
    if (!newSize || isNaN(numSize) || numSize <= currNum) {
      setError(`The new value must be greater than the existing volume size (${currNum} GB).`);
      return;
    }
    setError("");
    // Send the payload in the shape the backend expects: { new_size: number }
    onConfirm({ new_size: numSize });
  };

  return (
    <ECPDialog
      open={open}
      body={
        <>
          <ECPBox sx={{ padding: "16px 8px" }}>
            <ECPGrid container spacing={3}>
              {/* Form Side */}
              <ECPGrid size={6}>
                <ECPBox sx={{ marginBottom: "16px" }}>
                  <ECPTextField
                    label="Current Size (GB)"
                    variant="outlined"
                    size="small"
                    fullWidth
                    disabled
                    value={currentSize || "0"}
                    sx={{
                      "& .MuiInputBase-input.Mui-disabled": {
                        backgroundColor: "#f5f5f5",
                        WebkitTextFillColor: "#333",
                      },
                    }}
                  />
                </ECPBox>

                <ECPBox sx={{ marginBottom: "16px" }}>
                  <ECPTextField
                    label="New Size (GB) *"
                    type="number"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={newSize}
                    onChange={(e: any) => {
                      setNewSize(e.target.value);
                      if (error) setError("");
                    }}
                    error={Boolean(error)}
                    helperText={error}
                  />
                </ECPBox>
              </ECPGrid>

              {/* Note Side */}
              <ECPGrid size={6}>
                <ECPBox sx={{ paddingLeft: "12px", paddingTop: "8px" }}>
                  <ECPTypography variant="body2" sx={{ color: "#333333", marginBottom: "12px" }}>
                    Specify the new volume size for the database instance.
                  </ECPTypography>
                  <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                    <b>Please note:</b> The new value must be greater than the existing volume size.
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
                label="Resize Database Volume"
                disabled={!newSize || Number(newSize) <= Number(currentSize) || loading}
                onClick={handleSubmit}
              />
            </ECPBox>
          </ECPBox>
        </>
      }
      onClose={onClose}
      title="Resize Database Volume"
      maxWidth="md"
    ></ECPDialog>
  );
}