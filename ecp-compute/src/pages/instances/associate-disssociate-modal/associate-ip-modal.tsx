import {
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPSelect,
  ECPTypography,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useMemo, useState } from "react";
import { Utils } from "ecp-utils-lib";
import type { FloatinfIpsType, RootState } from "./type/floating-ip-types";
import { fetchServerPorts } from "../../../slices/interface-slice";
import "./associate-ip-modal.scss";

export interface AssociateModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
  onAssociate: (selectedIp: string, selectedPort: string) => void; 
  selectedIP: string;
  selectedId?: string;
  instancename?: string;
}

interface AssociateIpInput {
  selectedIp: string;
  selectedPort: string;
}

// Update the PortData interface to match your actual data structure
interface PortData {
  value: string;
  label: string;
  port_id: string;
  fixed_ip: string;
  network_id: string;
}

type ErrorType = {
  ipSelect: string;
  portSelect: string;
};

export default function AssociateModal(props: AssociateModalProps) {
  const { isOpen, handleModalClose, onAssociate, selectedIP, selectedId } = props;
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

  // Get ports from the API - access the ports array from the data structure
  const serverPorts = useSelector(
    (state: RootState) => state.computeInterfaceReducer.serverPorts?.data?.ports || []
  );

  const selectIpOption = useMemo(
    () =>
      floatingIpsList?.reduce((acc: any[], el: FloatinfIpsType) => {
        if (el.mapped_fixed_ip_address === "-") {
          acc.push({ label: el.address, value: el.address });
        }
        return acc;
      }, []),
    [floatingIpsList]
  );

  // Map the ports data according to the provided structure
  const selectPortOption = useMemo(() => {
    if (!serverPorts || serverPorts.length === 0) return [];

    return serverPorts.map((port: PortData) => {
      // Use the label as is from the API, or create a custom one if needed
      // The API already provides a label in the format "test-inc-sid: 44.44.44.3"
      return { 
        label: port.label, 
        value: port.port_id // Use port_id as the value
      };
    });
  }, [serverPorts]);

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

  const handleAssociate = () => {
    if (!validateInput()) {
      return;
    }
   
    onAssociate(selectedIp, selectedPort);
    handleClose();
  };

  const handleClose = () => {
    setAssociateIPInput({
      selectedIp: "",
      selectedPort: "",
    });
    setError({
      ipSelect: "",
      portSelect: "",
    });
    handleModalClose();
  };

  const handleCancel = () => {
    handleClose();
  };

  useEffect(() => {
    if (isOpen && selectedId) {
      dispatch(fetchServerPorts({ serverId: selectedId }));
    }
  }, [dispatch, isOpen, selectedId]);

  useEffect(() => {
    if (selectedIP) {
      setAssociateIPInput((prev: AssociateIpInput) => {
        return { ...prev, selectedIp: selectedIP };
      });
    }
  }, [selectedIP, isOpen]);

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
                setAssociateIPInput((prev: AssociateIpInput) => {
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
                setAssociateIPInput((prev: AssociateIpInput) => {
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
            onClick={handleAssociate}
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