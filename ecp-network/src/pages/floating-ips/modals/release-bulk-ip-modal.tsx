import { ECPBox, ECPButton, ECPDialog, ECPTypography } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { bulkReleaseFIp } from "../../../slices/floating-ips-list-slice";
import { Utils } from "ecp-utils-lib";
import type { RootState } from "../type/floating-ip-types";

export interface ReleaseBulkIpModalProps {
  isOpen: boolean;
  handleModalClose: (el?: any) => void;
  selectedIPs: string[];
  showAlert: (message: any, type: any) => void;
  doRefresh: () => void;
}

const ReleaseBulkIpModal = (props: ReleaseBulkIpModalProps) => {
  const { isOpen, handleModalClose, selectedIPs, showAlert, doRefresh } = props;

  const dispatch = useDispatch();
  const releaseAllipStatus = useSelector(
    (state: RootState) =>
      state?.floatingIpsListReducer.status?.releaseAllipStatus
  );
  const handleRelease = async () => {
    try {
      const payload = { floating_ip_addresses: selectedIPs };
      const res = await dispatch(bulkReleaseFIp(payload)).unwrap();
      doRefresh();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to Release Floating IPs",
        "error"
      );
    } finally {
      handleCancel();
    }
  };

  const handleCancel = () => {
    handleModalClose("releaseBulkIP");
  };
  if (releaseAllipStatus === "loading") return null;
  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("network.FloatingIps.releaseBulkIPModalTitle")}
      sx={{
        "& .MuiPaper-root": {
          width: "430px",
          maxWidth: "90vw",
          borderRadius: "8px",
        },
      }}
      body={
        <ECPBox display="flex" flexDirection="column" gap={1.25}>
          <ECPTypography
            variant="body2"
            color="text.secondary"
            sx={{
              textTransform: "capitalize",
              whiteSpace: "normal",
              wordBreak: "break-word",
              overflowWrap: "break-word",
            }}
          >
            You have selected <b>"{selectedIPs.join(", ")}"</b>. Please confirm
            your selection. Once a Floating IP is released, there is no
            guarantee the same IP can be allocated again.
          </ECPTypography>
        </ECPBox>
      }
      actions={
        <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
          <ECPButton
            onClick={handleCancel}
            sx={{
              width:"auto"
              // backgroundColor: "white",
              // color: "#003560",
              // fontWeight: "500",
              // fontSize: "0.8rem",
              // padding: "4px 10px",
            }}
            label={Utils.translate("network.FloatingIps.cancelBtn")}
            variant="outlined"
          />

          <ECPButton
            label={Utils.translate("network.FloatingIps.releaseIPBtn")}
            color="error"
            onClick={handleRelease}
            sx={{
               width:"auto"
              // fontWeight: "500 ",
              // fontSize: "0.8rem",
              // padding: "4px 10px",
            }}
          />
        </ECPBox>
      }
    />
  );
};

export default ReleaseBulkIpModal;
