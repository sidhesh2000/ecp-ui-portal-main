import { useEffect, useMemo, useState, type ChangeEvent, type FC } from "react";
import "./manage-interface.scss";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  ECPBackdrop,
  ECPBox,
  ECPButton,
  ECPDialog,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPSelect,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import {
  fetchLaunchInstanceNetworkList,
  fetchLaunchInstanceNetworkPortList,
  resetApiStatusForManageInterface,
} from "../../../../slices/launch-instance-silce";
import type { RootState } from "../../../images/type/types";
import type {
  AttachMethod,
  InterfaceList,
  NetworkList,
  NetworkPaylod,
  PortList,
  PortPayload,
  SelectOption,
  TabKey,
} from "../../type/types";
import {
  fetchInterfaceList,
  resetInterfaceDetail,
} from "../../../../slices/interface-slice";

const ipv4Regex =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const isIPv4 = (value: string): boolean => {
  return ipv4Regex.test(value.trim());
};

export interface ManageInterfaceProps {
  isOpen: boolean;
  handleModalClose: () => void;
  onAttach: (payload: NetworkPaylod | PortPayload) => void;
  onDetach: (id: string) => void;
  instanceId: string;
  defaultTab: TabKey;
  isDetachDisbaled: boolean;
  isAttachDisbaled: boolean;
}

const ManageInterface: FC<ManageInterfaceProps> = (props) => {
  const {
    isOpen,
    handleModalClose,
    instanceId,
    onAttach,
    onDetach,
    isDetachDisbaled,
    isAttachDisbaled,
    defaultTab = "attach",
  } = props;

  const dispatch = useDispatch();

  const networkList = useSelector(
    (state: RootState) => state.launchInstanceReducer.networkItems?.data,
  );
  const networkListStatus = useSelector(
    (state: RootState) => state.launchInstanceReducer.networkItemsStatus,
  );

  const networkPortList = useSelector(
    (state: RootState) => state.launchInstanceReducer.networkPortList?.data,
  );
  const networkPortListStatus = useSelector(
    (state: RootState) => state.launchInstanceReducer.networkPortListStatus,
  );

  const interfacesList = useSelector(
    (state: RootState) => state.computeInterfaceReducer.items?.data,
  );
  const interfacesListStatus = useSelector(
    (state: RootState) => state?.computeInterfaceReducer.status,
  );

  const loadingStatus =
    networkListStatus === "loading" ||
    networkPortListStatus === "loading" ||
    interfacesListStatus === "loading";

  const [tab, setTab] = useState<TabKey>(defaultTab);

  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  //attach form
  const [method, setMethod] = useState<AttachMethod>("byNetwork");
  const [networkId, setNetworkId] = useState<string>("");
  const [portAttachId, setPortAttachId] = useState<string>("");
  const [fixedIp, setFixedIp] = useState<string>("");

  // Detach form
  const [portId, setPortId] = useState<string>("");

  const attachDisabled =
    (method === "byNetwork" && !networkId || (fixedIp && !isIPv4(fixedIp))) ||
    (method === "byPort" && !portAttachId);
  const detachDisabled = !portId;

  const attatchOptions = [
    { value: "byNetwork", label: "by Network and (IP address)" },
    { value: "byPort", label: "by Port" },
  ];

  const networkOptions = useMemo(() => {
    const ipRegex = /\b\d{1,3}(?:\.\d{1,3}){3}\/\d{1,2}\b/g;
    if (networkListStatus === "succeeded" && networkList) {
      const filterOptions = networkList?.reduce(
        (acc: SelectOption[], el: NetworkList) => {
          const ips = el?.subnets_associated?.match(ipRegex) ?? [];
          if (
            !(el.shared.toLowerCase() === "no" &&
            el.external.toLowerCase() === "yes" )
            && ips.length >= 1
          ) {
            acc?.push({
              value: el.id,
              label: `${el.name} (${ips.length > 1 ? ips.join(",") : ips[0] || ""})`,
            });
          }
          return acc;
        },
        [],
      );

      return filterOptions;
    }
  }, [networkList, networkListStatus]);

  const portOptions = useMemo(() => {
    if (networkPortListStatus === "succeeded" && networkPortList) {
      return networkPortList?.map((el: PortList) => ({
        value: el.id,
        label: `${el.name} (${el.ip ?? ""}) - ${el.network_name}`,
      }));
    }
  }, [networkPortList, networkPortListStatus]);

  const detachPortOptions = useMemo(() => {
    if (interfacesListStatus === "succeeded" && interfacesList) {
      return interfacesList?.map((el: InterfaceList) => ({
        value: el.port_id,
        label: el.fixed_ips !=="-"?el.fixed_ips:el.port_id,
      }));
    }
  }, [interfacesList, interfacesListStatus]);

  //handler
  const handleTabChange = (_: React.SyntheticEvent, value: TabKey) => {
    setTab(value);
  };

  const handleCancel = () => {
    handleModalClose();
    dispatch(resetInterfaceDetail());
    setFixedIp("");
    setNetworkId("");
    setPortAttachId("");
    setPortId("");
    setTab(defaultTab);
    setMethod("byNetwork");
    dispatch(resetApiStatusForManageInterface());
  };

  const handleAttach = () => {
    if (attachDisabled) return;
    if (method === "byNetwork" && networkId) {
      onAttach({ net_id: networkId, fixed_ip: fixedIp });
      handleCancel();
    } else if (method === "byPort" && portAttachId) {
      onAttach({ port_id: portAttachId });
      handleCancel();
    }
  };

  const handleDetach = () => {
    if (detachDisabled) return;
    if (portId) {
      onDetach(portId);
      handleCancel();
    }
  };

  const fetchDetatchPortList = async (instanceId: string) => {
    if (interfacesListStatus === "idle") {
      await dispatch(fetchInterfaceList({ instanceId }));
    }
  };
  //network and port list
  useEffect(() => {
    if (networkListStatus === "idle" && isOpen) {
      dispatch(fetchLaunchInstanceNetworkList({ refresh: false }));
    }
    if (networkPortListStatus === "idle" && isOpen) {
      dispatch(fetchLaunchInstanceNetworkPortList({ refresh: false }));
    }
  }, [networkListStatus, networkPortListStatus,isOpen]);

  useEffect(() => {
    if (instanceId && isOpen) {
      fetchDetatchPortList(instanceId);
    }
  }, [instanceId,isOpen]);

  if (loadingStatus) return <ECPBackdrop open={loadingStatus} />;
  return (
    <ECPDialog
      open={isOpen}
      title="Manage Interface"
      className="manage-interface-container"
      body={
        <ECPBox className="manage-interface-body-wrap">
          <ECPTypography
            variant="body1"
            color="text.secondary"
            className="text-type"
          >
            Manage network interfaces for the selected instance.
          </ECPTypography>
          <ECPTypography
            variant="body1"
            color="text.secondary"
            className="text-type"
          >
            You can attach a new interface or detach an existing one. Changes
            may affect network connectivity.
          </ECPTypography>

          <ECPDynamicTabs
            value={tab}
            onChange={handleTabChange}
            variant="fullWidth"
            className="parent-tab-wrap"
          >
            <ECPDynamicTab value="attach" label="ATTACH INTERFACE" className="tab-text" disabled={isAttachDisbaled}/>
            <ECPDynamicTab value="detach" label="DETACH INTERFACE" className="tab-text" disabled={isDetachDisbaled}/>
          </ECPDynamicTabs>

          {/* Content */}
          <ECPBox className="tab-context-wrap">
            {tab === "attach" ? (
              <ECPBox>
                <ECPBox mb="32px" mt="16px">
                  {/* attach type */}
                  <ECPSelect
                    options={attatchOptions || []}
                    required
                    label="The way to specify an interface"
                    id="attachtype"
                    fullWidth
                    size="small"
                    value={method}
                    onChange={(e) => setMethod(e.target.value as AttachMethod)}
                    variant="outlined"
                    MenuProps={{
                      PaperProps: {
                        style: {
                          maxHeight: 240,
                        },
                      },
                    }}
                  />
                </ECPBox>

                {method === "byNetwork" && (
                  <ECPBox className="network-field-wrap">
                    <ECPBox>
                      <ECPSelect
                        options={networkOptions || []}
                        required
                        label="Network"
                        id="network"
                        placeholder="Select Network"
                        fullWidth
                        size="small"
                        value={networkId}
                        onChange={(e: any) => setNetworkId(e.target.value)}
                        variant="outlined"
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: 240,
                            },
                          },
                        }}
                      />
                    </ECPBox>

                    <ECPTextField
                      label="Fixed IP Address"
                      name="fixed_IP"
                      variant="outlined"
                      fullWidth
                      size="small"
                      value={fixedIp}
                      error={!!fixedIp && !isIPv4(fixedIp)}
                      helperText={!!fixedIp && !isIPv4(fixedIp) ? "Please enter a valid IP address.":""}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        setFixedIp(e?.target.value);
                      }}
                    />
                  </ECPBox>
                )}

                {method === "byPort" && (
                  <ECPBox mb="16px">
                    <ECPSelect
                      options={portOptions || []}
                      required
                      label="Port"
                      id="attachtype"
                      fullWidth
                      size="small"
                      value={portAttachId}
                      onChange={(e: any) => setPortAttachId(e.target.value)}
                      variant="outlined"
                      MenuProps={{
                        PaperProps: {
                          style: {
                            maxHeight: 240,
                            maxWidth:400
                          },
                        },
                      }}
                    />
                  </ECPBox>
                )}
              </ECPBox>
            ) : (
              <ECPBox mb="32px" mt="16px">
                <ECPSelect
                  options={detachPortOptions || []}
                  required
                  label="Port"
                  id="attachtype"
                  fullWidth
                  size="small"
                  value={portId}
                  onChange={(e: any) => setPortId(e.target.value)}
                  variant="outlined"
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 240,
                      },
                    },
                  }}
                />
              </ECPBox>
            )}
          </ECPBox>
        </ECPBox>
      }
      actions={
        <ECPBox className="button-wrap">
          <ECPButton
            onClick={handleCancel}
            //className="cancel-btn"
            label={Utils.translate("common.cancel").toUpperCase()}
            variant="outlined"
            sx={{width:"auto"}}
          />
          {tab === "attach" ? (
            <ECPButton
              disabled={attachDisabled}
              label="ATTACH INTERFACE"
              onClick={handleAttach}
             // className="attach-interface-btn"
              sx={{width:"auto"}}
            />
          ) : (
            <ECPButton
              disabled={detachDisabled}
              label="DETATCH INTERFACE"
              onClick={handleDetach}
              color="error"
              sx={{width:"auto"}}
            />
          )}
        </ECPBox>
      }
    />
  );
};

export default ManageInterface;
