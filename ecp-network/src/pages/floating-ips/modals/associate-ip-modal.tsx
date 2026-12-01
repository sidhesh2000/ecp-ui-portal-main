import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPSelect,
  ECPTypography,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useMemo, useState } from "react";
import {
  associateFIpbyAddrss,
  fetchFIpAssociatePorts,
} from "../../../slices/floating-ips-list-slice";
import { Utils } from "ecp-utils-lib";
import type { FipAssociatePortList, FloatinfIpsType, RootState, selectInputType } from "../type/floating-ip-types";
import "./associate-ip-modal.scss";

export interface AssociateModalProps {
  isOpen: boolean;
  handleModalClose: (el?: any) => void;
  showAlert: (message: any, type: any) => void;
  doRefresh: () => void;
  selectedIP: string;
}

interface AssociateIpInput {
  selectedIp: string;
  selectedPort: string;
}
type ErrorType = {
  ipSelect: string;
  portSelect: string;
};
export default function AssociateModal(props: AssociateModalProps) {
  const { isOpen, handleModalClose, selectedIP, showAlert, doRefresh } = props;
  const [error, setError] = useState<ErrorType>({
    ipSelect: "",
    portSelect: "",
  });
  const [associateIPInput, setAssociateIPInput] = useState<AssociateIpInput>({
    selectedIp: selectedIP,
    selectedPort: "",
  });

  const { selectedIp, selectedPort } = associateIPInput;
  const dispatch = useDispatch();
  const floatingIpsList = useSelector(
    (state: RootState) =>
      state.floatingIpsListReducer.items.floatingIPList?.data
  );
  const fipAssociatePortList = useSelector(
    (state: RootState) =>
      state.floatingIpsListReducer.items?.fipAssociatePortList?.data
  );
  const fipAssociatePortListStatus = useSelector(
    (state: RootState) =>
      state?.floatingIpsListReducer.status?.fetchAssociateIPStatus
  );
  const associateStatus = useSelector(
    (state: RootState) => state?.floatingIpsListReducer.status?.associateStatus
  );

  const selectIpOption = useMemo(
    () =>
      floatingIpsList?.reduce((acc: selectInputType[], el: FloatinfIpsType) => {
        if (el.mapped_fixed_ip_address === "-") {
          acc.push({ label: el.address, value: el.address });
        }
        return acc;
      }, []),
    [floatingIpsList]
  );

  const selectPortOption = useMemo(() => {
    return fipAssociatePortList?.map((el: FipAssociatePortList) => {
      return { label:el.server_name  ?`${el.server_name}: ${el.ip_address}` : el.ip_address, value: el.port_id };
    });
  }, [fipAssociatePortList, fipAssociatePortListStatus]);

  const validateInput = () => {
    const errors: any = {};
    if (!selectedIp)
      errors.ipSelect = `${Utils.translate(
        "network.FloatingIps.ipAddressLabel"
      )} is required`;
    if (!selectedPort)
      errors.portSelect = `${Utils.translate(
        "network.FloatingIps.portAssociateLabel"
      )} is required`;
    setError(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAssociateIP = async () => {
    if (!validateInput()) {
      return;
    }
    try {
      const payload = {
        floating_ip_address: selectedIp,
        port_id: selectedPort,
      };
      const res = await dispatch(associateFIpbyAddrss(payload)).unwrap();

      doRefresh();
      showAlert(res?.status?.message, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Can not associate IP",
        "error"
      );
    } finally {
      handleCancel();
    }
  };
  const handleCancel = () => {
    handleModalClose("associate");
    setAssociateIPInput({
      selectedIp: "",
      selectedPort: "",
    });
    setError({
      ipSelect: "",
      portSelect: "",
    });
  };

  useEffect(() => {
    if (fipAssociatePortListStatus === "idle") {
      dispatch(fetchFIpAssociatePorts());
    }
  }, [dispatch]);

  useEffect(() => {
    if (selectedIP) {
      setAssociateIPInput((prev: any) => {
        return { ...prev, selectedIp: selectedIP };
      });
    }
  }, [selectedIP, isOpen]);

  if (associateStatus === "loading") return null;

  return (
    <ECPDialog
      open={isOpen}
      title={Utils.translate("network.FloatingIps.associateModalTitle")}
      className="associate-modal-container"
      body={
        <ECPBox className="associate-fip-modalBody-container">
          {/* row 1 */}
          <ECPBox mt={2} sx={{ width: "100%" }}>
            <ECPSelect
              className="fip-associate-ip-select"
              name="associateIP-select"
              required={true}
              options={selectIpOption ?? []}
              label={Utils.translate("network.FloatingIps.ipAddressLabel")}
              value={associateIPInput.selectedIp ?? ""}
              onChange={(e: any) => {
                if (e.target.value) {
                  setError({
                    ipSelect: "",
                    portSelect: "",
                  });
                }
                setAssociateIPInput((prev: any) => {
                  return { ...prev, selectedIp: e.target.value };
                });
              }}
              fullWidth
              size="small"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 240,
                  },
                },
              }}
              error={!!error.ipSelect}
              helperText={error.ipSelect}
            />
          </ECPBox>
          {/* row 2 */}
          <ECPBox mt={2}>
            <ECPSelect
              required
              name="associatePort-select"
              options={selectPortOption ?? []}
              label={Utils.translate("network.FloatingIps.portAssociateLabel")}
              placeholder={Utils.translate(
                "network.FloatingIps.portSelectPlaceholder"
              )}
              value={associateIPInput.selectedPort ?? ""}
              onChange={(e: any) => {
                if (e.target.value) {
                  setError({
                    ipSelect: "",
                    portSelect: "",
                  });
                }
                setAssociateIPInput((prev: any) => {
                  return { ...prev, selectedPort: e.target.value };
                });
              }}
              displayEmpty
              fullWidth
              size="small"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 240,
                  },
                },
              }}
              error={!!error.portSelect}
              helperText={error.portSelect}
            />
          </ECPBox>
          {/* helper text */}
          <ECPBox mt={2}>
            <ECPTypography
              variant="body2"
              color="text.secondary"
              sx={{ textTransform: "capitalize" }}
            >
              {Utils.translate("network.FloatingIps.associateModalHelperText")}
            </ECPTypography>
          </ECPBox>
        </ECPBox>
      }
      actions={
        <ECPBox display="flex" gap="8px" justifyContent="end" padding="16px">
          <ECPButton
            onClick={handleCancel}
            sx={{
              width:"auto",
              backgroundColor: "white ",
              color: "#003560",
              fontWeight: "500 ",
              fontSize: "0.8rem",
              padding: "4px 10px",
            }}
            label={Utils.translate("network.FloatingIps.cancelBtn")}
            variant="outlined"
          />

          <ECPButton
            label={Utils.translate("network.FloatingIps.associateIPModalBtn")}
            onClick={handleAssociateIP}
            sx={{
              width:"auto",
              background: "#0081A7 ",
              color: "#f5f5f5",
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
