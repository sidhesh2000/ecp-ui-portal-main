import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPSelect,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { useState, useEffect } from "react";
import { Utils } from "ecp-utils-lib";

export interface DisassociateModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
  onDisassociate: (selectedIP: string) => void;
  selectedIP: string;
  floatingIpOptions: Array<{label: string; value: string;}>;
}

export default function DisassociateIpModal(props: DisassociateModalProps) {
  const { isOpen, handleModalClose, onDisassociate, floatingIpOptions } = props;
  const [confirmMsg, setConfirmMsg] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [selectedFloatingIp, setSelectedFloatingIp] = useState<string>("");

  // Pre-select first option when modal opens and options are available
  useEffect(() => {
    if (isOpen && floatingIpOptions && floatingIpOptions.length > 0) {
      setSelectedFloatingIp(floatingIpOptions[0].value);
    }
  }, [isOpen, floatingIpOptions]);

  const handleDisassociate = () => {
    if (confirmMsg !== "DISASSOCIATE") {
      setError("Please enter the value in CAPITAL LETTERS.");
      return;
    }
    
    if (!selectedFloatingIp) {
      setError("Please select a floating IP to disassociate.");
      return;
    }
    
    onDisassociate(selectedFloatingIp);
    handleClose();
  };

  const handleClose = () => {
    setConfirmMsg("");
    setError("");
    setSelectedFloatingIp("");
    handleModalClose();
  };

  const handleCancel = () => {
    handleClose();
  };

  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("network.FloatingIps.disassociateModalTitle")}
      sx={{
        "& .MuiPaper-root": {
          width: "444px",
          maxWidth: "90vw",
          borderRadius: "8px",
          pb: "6px",
        },
      }}
      body={
        <ECPBox
          display="flex"
          flexDirection="column"
          gap={1.25}
        >
          <ECPTypography variant="body2" color="text.secondary">
          Please select a floating IP to disassociate.
          </ECPTypography>
                    
          <ECPSelect 
            options={floatingIpOptions} 
            value={selectedFloatingIp}
            label="Floating IP"
            onChange={(e: any) => {
              setSelectedFloatingIp(e.target.value);
              if (error) setError("");
            }}
            placeholder="Select Floating IP to disassociate"
            fullWidth
            sx={{
              '& .MuiInputBase-input::placeholder': {
                color: 'rgba(0, 0, 0, 0.3)',
                opacity: 1,
              },
              '& .MuiSelect-select': {
                color: selectedFloatingIp ? 'inherit' : 'rgba(0, 0, 0, 0.3)',
              }
            }}
          />
          
          <ECPTypography variant="body2">
            To confirm, please type{" "}
            <ECPTypography component="span" color="error">
              DISASSOCIATE
            </ECPTypography>{" "}
            in the box below.
          </ECPTypography>
          <ECPTextField
            name="disassociate-text-field"
            value={confirmMsg ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              if (e.target.value) {
                setError("");
              }
              setConfirmMsg(e.target.value?.trim());
            }}
            variant="outlined"
            fullWidth
            size="small"
            placeholder={Utils.translate(
              "network.FloatingIps.DisassociateMsgPlaceholder"
            )}
            autoComplete="off"
            helperText={error}
            error={!!error}
          />
        </ECPBox>
      }
      actions={
        <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
          <ECPButton
            onClick={handleCancel}
            sx={{
              backgroundColor: "white",
              color: "#003560",
              fontWeight: "500",
              fontSize: "0.8rem",
              padding: "4px 10px",
            }}
            label={Utils.translate("network.FloatingIps.cancelBtn")}
            variant="outlined"
          />

          <ECPButton
            label={Utils.translate(
              "network.FloatingIps.disassociateConfirmBtn"
            )}
            color="error"
            onClick={handleDisassociate}
            sx={{
              fontWeight: "500",
              fontSize: "0.8rem",
              padding: "4px 10px",
            }}
          />
        </ECPBox>
      }
    />
  );
}