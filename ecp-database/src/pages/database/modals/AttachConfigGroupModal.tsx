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
} from "ecp-design-system";

interface AttachConfigGroupModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (configGroupId: string) => void;
  configGroupOptions: { label: string; value: string }[];
  loading?: boolean;
}

export default function AttachConfigGroupModal({
  open,
  onClose,
  onConfirm,
  configGroupOptions = [],
  loading = false,
}: AttachConfigGroupModalProps) {
  const [selectedGroup, setSelectedGroup] = useState<any>(null);

  useEffect(() => {
    if (open) {
      setSelectedGroup(null);
    }
  }, [open]);

  const handleSubmit = () => {
    if (!selectedGroup) return;
    onConfirm(selectedGroup.value);
  };

  return (
    <ECPDialog open={open} onClose={onClose} title="Attach Configuration Group" maxWidth="md" body={  <ECPBox sx={{ padding: "16px 8px" }}>
        <ECPGrid container spacing={3}>
          {/* Form Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ marginBottom: "16px" }}>
              <ECPAutocomplete
                label="Configuration Group *"
                placeholder="Select configuration group"
                size="small"
                fullWidth
                options={configGroupOptions}
                value={selectedGroup}
                onChange={(_e: any, val: any) => setSelectedGroup(val)}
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
                  <ECPTextField {...params} label="Configuration Group *" placeholder="Select configuration group" />
                )}
              />
            </ECPBox>
          </ECPGrid>

          {/* Note Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ paddingLeft: "12px", paddingTop: "8px" }}>
              <ECPTypography variant="body2" sx={{ color: "#333333", marginBottom: "12px" }}>
                Select a configuration group to attach to the database instance.
              </ECPTypography>
              <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                <b>Please note:</b> It may be necessary to reboot the database instance for this new configuration group to take effect.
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
                    },
                  }}
               
                 
                
            variant="contained"
            label="Attach Configuration"
            disabled={!selectedGroup || loading}
            onClick={handleSubmit}
          />
        </ECPBox>
      </ECPBox>}>
    
    </ECPDialog>
  );
}
