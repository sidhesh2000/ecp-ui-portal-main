// @ts-nocheck
import { useState, useEffect } from "react";
import {
  ECPDialog,
  ECPBox,
  ECPGrid,
  ECPTextField,
  ECPAutocomplete,
  ECPTypography,
  ECPButton,
  ECPMuiIcon,
  ECPPaper,
} from "ecp-design-system";

interface FlavorOption {
  label: string;
  value: string;
  id: string;
  name: string;
  vcpus: number;
  disk: number;
  ephemeral: number;
  ram: number;
}

interface ResizeInstanceModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (flavorId: string) => void;
  oldFlavor: string;
  flavorOptions: FlavorOption[];
  loading?: boolean;
}

export default function ResizeInstanceModal({
  open,
  onClose,
  onConfirm,
  oldFlavor,
  flavorOptions = [],
  loading = false,
}: ResizeInstanceModalProps) {
  const [selectedFlavor, setSelectedFlavor] = useState<any>(null);

  const selectedFlavorDetails = flavorOptions?.find(
    (flavor) => flavor?.id === selectedFlavor?.value
  );

  useEffect(() => {
    if (open) {
      setSelectedFlavor(null);
    }
  }, [open]);

  const handleSubmit = () => {
    if (!selectedFlavor) return;
    onConfirm(selectedFlavor.value);
  };

  return (
    <ECPDialog 
    fullWidth
     sx={{
        "& .MuiDialog-paper": {
          maxHeight: "75vh",
         width:"60rem",
          height: "auto",
        },
        "& .MuiDialogContent-root": {
          padding: 0,
          overflowY: "auto",
        },
        "& .MuiDialogTitle-root": {
          paddingBottom: "8px",
        },
        "& .MuiDialogActions-root": {
          padding: 0,
        },
      }}
     open={open} onClose={onClose} body={  <ECPBox sx={{ padding: "16px 8px" }}>
        <ECPGrid container spacing={3}>
          {/* Inputs Side (3/4 of space) */}
          <ECPGrid size={6}>
            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPTextField
                label="Old Flavor"
                variant="outlined"
                size="small"
                fullWidth
                disabled
                value={oldFlavor || "None"}
                sx={{
                  "& .MuiInputBase-input.Mui-disabled": {
                    backgroundColor: "#f5f5f5",
                    WebkitTextFillColor: "#333",
                  },
                }}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPAutocomplete
                label="New Flavor *"
                placeholder="Select a new flavor"
                size="small"
                fullWidth
                options={flavorOptions}
                value={selectedFlavor}
                onChange={(_e: any, val: any) => setSelectedFlavor(val)}
                textFieldProps={{
                  fullWidth: true,
                  sx: {
                    "& .MuiAutocomplete-inputRoot": {
                      minHeight: "40px",
                      padding: "4px 12px",
                    },
                  },
                }}
                renderOption={(props: any, option: any) => (
                  <li {...props} title={option?.label || ""}>
                    <ECPBox className="datastore-option">
                      <ECPTypography variant="body2">{option?.label}</ECPTypography>
                    </ECPBox>
                  </li>
                )}
                renderInput={(params: any) => (
                  <ECPTextField
                    {...params}
                    label="New Flavor *"
                    placeholder="Select a new flavor"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {params.InputProps?.endAdornment}
                          <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666", marginLeft: "4px" }} />
                        </>
                      ),
                    }}
                  />
                )}
              />
            </ECPBox>

            <ECPBox>
              <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                Specify a new flavor for the database instance.
              </ECPTypography>
            </ECPBox>
          </ECPGrid>

          {/* Flavor Details Side (1/4 of space) */}
          <ECPGrid size={6}>
            {selectedFlavorDetails && (
               <ECPBox>
             
              <ECPPaper variant="outlined" sx={{ p: 0 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                  <tbody>
                    {[
                      ["Name", selectedFlavorDetails.name],
                      ["VCPUs", selectedFlavorDetails.vcpus],
                      ["Root Disk", `${selectedFlavorDetails.disk} GB`],
                      ["Ephemeral Disk", `${selectedFlavorDetails.ephemeral} GB`],
                      [
                        "Total Disk",
                        `${(parseInt(selectedFlavorDetails.disk) + parseInt(selectedFlavorDetails.ephemeral))} GB`,
                      ],
                      ["RAM", `${selectedFlavorDetails.ram} MB`],
                    ].map(([label, val]) => (
                      <tr key={label} style={{ borderBottom: "1px solid #eee" }}>
                        <td style={{ padding: "8px", color: "#666", textAlign: "left" }}>
                          {label}
                        </td>
                        <td style={{ padding: "8px", fontWeight: "500" }}>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ECPPaper>
              <div style={{display:"flex",justifyContent:"center",marginTop:"0.5rem"}}>
               <ECPTypography variant="subtitle1" fontWeight="bold" fontSize="small" sx={{ mb: 1 }}>
                Flavor Details
              </ECPTypography>
              </div>
            </ECPBox>
            )}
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
            label="Resize Database Instance"
            disabled={!selectedFlavor || loading}
            onClick={handleSubmit}
          />
        </ECPBox>
      </ECPBox>}title="Resize Database Instance" maxWidth="md">
    
    </ECPDialog>
  );
}