import { ECPBox, ECPButton, ECPDialog, ECPTypography } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { releaseFIp } from "../../../slices/floating-ips-list-slice";
import { Utils } from "ecp-utils-lib";
import type { RootState } from "../type/floating-ip-types";

export interface ReleaseIpModalProps {
  isOpen: boolean;
  handleModalClose: (el?: any) => void;
  selectedIP: string;
  showAlert: (message: any, type: any) => void;
  doRefresh: () => void;
}

export default function ReleaseIpModal(props: ReleaseIpModalProps) {
  const { isOpen, handleModalClose, selectedIP, showAlert, doRefresh } = props;

  const dispatch = useDispatch();
  const releaseIPStatus = useSelector(
    (state: RootState) => state?.floatingIpsListReducer.status?.releaseIPStatus
  );
  const handleRelease = async () => {
    try {
      const payload = { floating_ip_address: selectedIP };
      const res = await dispatch(releaseFIp(payload)).unwrap();
      doRefresh();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to Release floating IP",
        "error"
      );
    } finally {
      handleCancel();
    }
  };

  const handleCancel = () => {
    handleModalClose("releaseIP");
  };
  if (releaseIPStatus === "loading") return null;
  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("network.FloatingIps.releaseIPModalTitle")}
      sx={{
        "& .MuiPaper-root": {
          width: "430px",
          maxWidth: "90vw",
          borderRadius: "8px",
        },
      }}
      body={
        <>
          <ECPBox display="flex" flexDirection="column" gap={1.25}>
            <ECPTypography
              variant="body2"
              color="text.secondary"
              sx={{ textTransform: "capitalize" }}
            >
              You have selected <b>"{selectedIP}"</b>. Please confirm your
              selection. Once a Floating IP is released, there is no guarantee
              the same IP can be allocated again.
            </ECPTypography>
          </ECPBox>
        </>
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
            label={Utils.translate("network.FloatingIps.releaseIPBtn")}
            color="error"
            onClick={handleRelease}
            sx={{
              width:"auto",
              fontWeight: "500 ",
              fontSize: "0.8rem",
              padding: "4px 10px",
            }}
          />
        </ECPBox>
      }
    />
  );
}
