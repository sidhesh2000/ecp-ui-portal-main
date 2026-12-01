import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { useState } from "react";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { disassociateFIpbyAddrss } from "../../../slices/floating-ips-list-slice";
import { Utils } from "ecp-utils-lib";
import type { RootState } from "../type/floating-ip-types";

export interface DisassociateModalProps {
  isOpen: boolean;
  handleModalClose: (el?: any) => void;
  selectedIP: string;
  showAlert: (message: any, type: any) => void;
  doRefresh: () => void;
}

export default function DisassociateIpModal(props: DisassociateModalProps) {
  const { isOpen, handleModalClose, selectedIP, showAlert, doRefresh } = props;
  const [confirmMsg, setConfirmMsg] = useState<string>("");
  const [error, setError] = useState<string>("");

  const dispatch = useDispatch();
  const disassociateStatus = useSelector(
    (state: RootState) =>
      state?.floatingIpsListReducer.status?.disassociateStatus
  );
  const handleConfirm = async () => {
    if (confirmMsg !== "DISASSOCIATE") {
      setError("Please enter the value in CAPITAL LETTERS.");
      return;
    }
    try {
      const payload = { floating_ip_address: selectedIP };
      const res = await dispatch(disassociateFIpbyAddrss(payload)).unwrap();
      doRefresh();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to disassociate IP",
        "error"
      );
    } finally {
      handleCancel();
    }
  };

  const handleCancel = () => {
    handleModalClose("disassociate");
    setConfirmMsg("");
    setError("");
  };
  if (disassociateStatus === "loading") return null;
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
          sx={{ textTransform: "capitalize" }}
        >
          <ECPTypography variant="body2" color="text.secondary">
            You have selected <b>"{selectedIP}"</b>. Please confirm your
            selection.
          </ECPTypography>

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
              width:"auto",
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
            onClick={handleConfirm}
            sx={{
              width:"auto",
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
