import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPTypography,
  ECPCheckbox,
} from "ecp-design-system";
import { useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};
const MountSnapshot = ({ open, onClose }: Props) => {
  const instances = [
    "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
    "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
    "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
    "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
    "abed6e6d-5bc1-4873-8c84-f2fc2aed5bad",
  ];

  const [selectedInstances, setSelectedInstances] = useState<string[]>([]);

  const handleClose = () => {
    setSelectedInstances([]);
    onClose();
  };

  const handleInstanceToggle = (id: string, checked: boolean) => {
    setSelectedInstances((prev) =>
      checked ? [...prev, id] : prev.filter((i) => i !== id)
    );
  };

  return (
    <ECPDialog
      open={open}
      sx={{
        "& .MuiPaper-root":{
          width:"503px"
        }
      }}
      title={
        <ECPTypography variant="h6" fontWeight={500}>
          Mount Snapshot
        </ECPTypography>
      }
      body={
        <ECPBox sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <ECPTypography
            variant="body2"
            fontWeight={400}
            color="text.secondary"
          >
            Help: Select TrilioVault Recovery Manager Instance For Mounting
            Snapshot.
          </ECPTypography>

          <ECPTypography fontWeight={400}>Instances*</ECPTypography>

          <ECPBox
            sx={{
              maxHeight: 220,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "5px",
              pr: 1,
            }}
          >
            {instances.map((id, index) => (
              <ECPCheckbox
                key={index}               
                label={                  
                  <ECPTypography variant="body2" sx={{ fontSize: "14px" }}>
                    Instance Name ({id})
                  </ECPTypography>
                }                
                onChange={(_, checked) => handleInstanceToggle(id, checked)}
              />
            ))}
          </ECPBox>
        </ECPBox>
      }
      actions={
        <ECPBox sx={{ display: "flex", gap: "12px", padding:"15px 20px" }}>
          <ECPButton
            variant="outlined"
            label="Cancel"
            onClick={handleClose}
            sx={{
              width: "70px",
              border: "1px solid #00356080",
              color: "#003560",
              fontWeight: 500,
            }}
          />
          <ECPButton
            variant="contained"
            label="Mount"
            disabled={!selectedInstances.length}
            // onClick={handleMount}
            sx={{
              width: "70px",
              background: "#0081A7",
              color: "#FFFFFF",
              fontWeight: 500,
            }}
          />
        </ECPBox>
      }
    />
  );
};
export default MountSnapshot;
