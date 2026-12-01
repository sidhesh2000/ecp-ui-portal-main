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

interface CreateDatabaseModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: { name: string; character_set?: string; collation?: string }) => void;
  loading?: boolean;
}

export default function CreateDatabaseModal({
  open,
  onClose,
  onConfirm,
  loading = false,
}: CreateDatabaseModalProps) {
  const [name, setName] = useState("");
  const [characterSet, setCharacterSet] = useState("");
  const [collation, setCollation] = useState("");

  useEffect(() => {
    if (open) {
      setName("");
      setCharacterSet("");
      setCollation("");
    }
  }, [open]);

  const handleSubmit = () => {
    if (!name) return;
    onConfirm({
      name,
      character_set: characterSet || undefined,
      collation: collation || undefined,
    });
  };

  return (
    <ECPDialog open={open} sx={{
                    '& .MuiPaper-root': {
                        width: '40rem',
                        height:'25rem',
                        maxWidth: '70vw',
                        borderRadius: '8px',
                        pb: '6px',
                    },
                }} onClose={onClose} title="Create Database" maxWidth="md" body={  <ECPBox sx={{ padding: "16px 8px" }}>
        <ECPGrid container spacing={3}>
          {/* Form Side */}
          <ECPGrid size={6}>
            <ECPBox sx={{ marginBottom: "2px" }}>
              <ECPTextField
                label="Name *"
                variant="outlined"
                size="small"
                fullWidth
                value={name}
                onChange={(e: any) => setName(e.target.value)}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "2px" }}>
              <ECPTextField
                label="Character Set"
                variant="outlined"
                size="small"
                fullWidth
                value={characterSet}
                onChange={(e: any) => setCharacterSet(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666", marginLeft: "4px" }} />
                  ),
                }}
              />
            </ECPBox>

            <ECPBox sx={{ marginBottom: "2px" }}>
              <ECPTextField
                label="Collation"
                variant="outlined"
                size="small"
                fullWidth
                value={collation}
                onChange={(e: any) => setCollation(e.target.value)}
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
                Specify the name of the new database.
              </ECPTypography>
              <ECPTypography variant="body2" sx={{ color: "#333333" }}>
                Optionally provide a character set and collation for the database.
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
            label="Create Database"
            disabled={!name || loading}
            onClick={handleSubmit}
          />
        </ECPBox>
      </ECPBox>}>
    
    </ECPDialog>
  );
}
