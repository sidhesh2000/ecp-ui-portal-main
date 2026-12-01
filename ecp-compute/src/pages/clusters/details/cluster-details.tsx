import { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchClusterDetails,
  setSliceSubTab
} from "../../../slices/cluster-list-slice";

import { Utils } from "ecp-utils-lib";
import {
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  DetailTabPanel,
  ECPBox,
  ECPDynamicTabs,
  ECPDynamicTab,
  ECPBackdrop
} from "ecp-design-system";
import { store } from "ecp-store/store";

type ClusterDetailsResponse = {
  data?: {
    cluster_template?: {
      name: string;
      cluster_name: string;
      id: string;
      coe: string;
      image_id: string;
    };
    nodes?: {
      master_count: string;
      node_count: string;
      api_address: string;
      master_addresses: string;
      node_addresses: string;
    };
    misc?: {
      discovery_url: string;
      cluster_create_timeout_display: string;
      keypair: string;
      docker_volume_size: string;
      master_flavor_id: string;
      node_flavor_id: string;
      coe_version: string;
      container_version: string;
    };
    labels?: Record<string, any>;
    stack?: {
      stack_id: string;
      stack_faults: Record<string, any> | string;
    };
    record?: {
      id: string;
      status: string;
      status_reason: string;
      created: string;
      updated: string;
    };
  };
};

const ComputeClusterDetails = () => {
  const { id } = useParams<{ id: string }>();
  const clusterId = id ?? "";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const clusterData = location?.state?.clusterDetails;

  type RootState = ReturnType<typeof store.getState>;
  const clusterDetails = useSelector(
    (state: RootState) => state.clusterListReducer.details
  );
  const status = useSelector(
    (state: RootState) => state.clusterListReducer.detailsStatus || "idle"
  );
  const subTabState = useSelector(
    (state: RootState) => state?.clusterListReducer.subTab
  );
  const [overviewDetail, setOverviewDetail] =
    useState<ClusterDetailsResponse | null>(null);
  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(subTabState);

  useEffect(() => {
    if (clusterData) {
      setOverviewDetail(clusterData);
    }
  }, [clusterData]);

  useEffect(() => {
    if(status === "idle" && clusterId){
      dispatch(fetchClusterDetails(clusterId));
    }
  }, [clusterId,status]);

  useEffect(() => {
    if (clusterDetails && !clusterData) {
      setOverviewDetail(clusterDetails);
    }
  }, [clusterDetails, clusterData]);

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetClusterDetails());
  //   };
  // }, [dispatch]);

  const displayData = useMemo(() => {
    if (overviewDetail) return overviewDetail;
    if (clusterDetails) return clusterDetails;
    return null;
  }, [overviewDetail, clusterDetails]);

  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;

    return (
      <div
        style={{ height: "100%" }}
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index && (
          <ECPBox sx={{ height: "100%", overflowY: "auto" }}>
            {children}
          </ECPBox>
        )}
      </div>
    );
  }

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  const handleMainChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  const mainTabs = [
    Utils.translate('compute.overview.overview')
  ];

  const subTabConfig = [
    {
      label: "CLUSTER TEMPLATE",
      render: () =>
        displayData?.data?.cluster_template ? (
          <DetailTabPanel
            rows={[
              ["Name", displayData.data.cluster_template.name || "-"],
              ["Cluster Name", displayData.data.cluster_template.cluster_name || "-"],
              ["ID", displayData.data.cluster_template.id || "-"],
              ["COE", displayData.data.cluster_template.coe || "-"],
              ["Image ID", displayData.data.cluster_template.image_id || "-"]
            ]}
            columns={8}
          />
        ) : null
    },
    {
      label: "NODES",
      render: () =>
        displayData?.data?.nodes ? (
          <DetailTabPanel
            rows={[
              ["Master Count", displayData.data.nodes.master_count || "-"],
              ["Node Count", displayData.data.nodes.node_count || "-"],
              ["API Address", displayData.data.nodes.api_address || "N/A"],
              ["Master Addresses", displayData.data.nodes.master_addresses || "-"],
              ["Node Addresses", displayData.data.nodes.node_addresses || "-"]
            ]}
            columns={8}
          />
        ) : null
    },
    {
      label: "MISCELLANEOUS",
      render: () =>
        displayData?.data?.misc ? (
          <DetailTabPanel
            rows={[
              ["Discovery URL", displayData.data.misc.discovery_url || "-"],
              [
                "Cluster Create Timeout",
                displayData.data.misc.cluster_create_timeout_display || "-"
              ],
              ["Keypair", displayData.data.misc.keypair || "-"],
              ["Docker Volume Size", displayData.data.misc.docker_volume_size || "-"],
              ["Master Flavor ID", displayData.data.misc.master_flavor_id || "-"],
              ["Node Flavor ID", displayData.data.misc.node_flavor_id || "-"],
              ["COE Version", displayData.data.misc.coe_version || "-"],
              ["Container Version", displayData.data.misc.container_version || "-"]
            ]}
            columns={8}
          />
        ) : null
    },
    {
      label: "LABELS",
      render: () =>
        displayData?.data?.labels ? (
          <DetailTabPanel
            rows={Object.entries(displayData.data.labels).map(([key, value]) => [
              // key.replace(/_/g, " "),
              String(key),
              String(value)
            ])}
            columns={8}
          />
        ) : null
    },
    {
      label: "STACK",
      render: () => {
        if (!displayData?.data?.stack) return null;

        const faults = displayData.data.stack.stack_faults;
        const faultsDisplay =
          faults && typeof faults === "object"
            ? Object.entries(faults).map(([k, v], index) => (
                <div key={index}>{`${k}: ${v}`}</div>
              ))
            : "None";

        return (
          <DetailTabPanel
            rows={[
              ["Stack ID", displayData.data.stack.stack_id || "-"],
              ["Stack Faults", faultsDisplay]
            ]}
            columns={8}
          />
        );
      }
    },
    {
      label: "RECORD PROPERTIES",
      render: () =>
        displayData?.data?.record ? (
          <DetailTabPanel
            rows={[
              ["ID", displayData.data.record.id || "-"],
              ["Status", displayData.data.record.status || "-"],
              ["Status Reason", displayData.data.record.status_reason || "-"],
              ["Created", displayData.data.record.created || "-"],
              ["Updated", displayData.data.record.updated || "-"]
            ]}
            columns={8}
          />
        ) : null
    }
  ];

  return (
    <>
      <ECPBackdrop
        open={status=="loading"?"loading":""}
      />

      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/infra/clusters/${
                displayData?.data?.cluster_template?.cluster_name || clusterId
              }`}
              onNavigate={(path: any) => navigate(path)}
            />
          </ECPGrid>
          
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      <ECPGrid size={12} sx={{
        alignItems: "stretch", 
        backgroundColor: "#f5f5f5",
        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
        marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
        height: "calc(100vh - 205px)",
        overflow: "hidden",
        fontFamily: "poppins"
      }}>
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid size={2} sx={{
            borderRight: 1,
            height: "100%",
            borderColor: "divider",
            boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
            paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
          }}>
            <ECPDynamicTabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" 
              sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <ECPDynamicTab 
                  key={index} 
                  label={label} 
                  {...primaryTabProps(index)} 
                  sx={{
                    justifyContent: "flex-start",
                    alignItems: "stretch",
                    marginBottom: "4px",
                    borderRadius: "4px 0 0 4px",
                    textTransform: "none",
                    textAlign: "left",
                  }} 
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>
          
          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: '100%' }}>
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{ alignItems: "stretch", height: "100%", font: "poppins" }}>
                <ECPGrid size={2} sx={{
                  borderRight: 1, 
                  height: "100%",
                  borderColor: "divider", 
                  paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                }}>
                  <ECPDynamicTabs 
                    value={subTab} 
                    onChange={handleSubChange} 
                    orientation="vertical"
                    sx={{
                      height: "100%",
                      alignItems: "space-around",
                    }}
                  >
                    {subTabConfig.map((tab: any, index) => (
                      <ECPDynamicTab 
                        key={index} 
                        label={tab.label}
                        sx={{
                          alignItems: "stretch",
                          justifyContent: "flex-start",
                          marginBottom: "4px",
                          borderRadius: "4px 0 0 4px",
                          textTransform: "none",
                          textAlign: "left"
                        }}
                      />
                    ))}
                  </ECPDynamicTabs>
                </ECPGrid>
                
                <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                  {subTabConfig.map((tab: any, index) => (
                    <TabPanel value={subTab} index={index} key={index}>
                      {tab.render()}
                    </TabPanel>
                  ))}
                </ECPGrid>
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default ComputeClusterDetails;