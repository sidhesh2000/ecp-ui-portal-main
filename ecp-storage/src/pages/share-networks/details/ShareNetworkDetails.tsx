// @ts-nocheck
import { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchShareNetworkById,
  clearSelectedNetwork
} from "../../../slices/share-network-slice";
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

type ShareNetworkDetailsResponse = {
  id: string;
  name: string;
  description: string;
  neutron_net: string;
  neutron_subnet: string;
  ip_version: string;
  network_type: string;
  segmentation_id: string;
};

const ShareNetworkOverview = () => {
  const { id } = useParams<{ id: string }>();
  const shareNetworkId = id ?? "";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const networkName = location?.state?.name;
  const networkData = location?.state?.networkData;

  const shareNetworksData = useSelector((state: any) => state.ShareNetworkReducer?.items || []);
  const selectedNetwork = useSelector((state: any) => state.ShareNetworkReducer?.selectedNetwork || null);
  const meta = useSelector((state: any) => state.ShareNetworkReducer?.meta || null);
  const status = useSelector((state: any) => state.ShareNetworkReducer?.status || "idle");
  const singleStatus = useSelector((state: any) => state.ShareNetworkReducer?.singleStatus || "idle");
  const error = useSelector((state: any) => state.ShareNetworkReducer?.error || null);
  const singleError = useSelector((state: any) => state.ShareNetworkReducer?.singleError || null);

  const [overviewDetail, setOverviewDetail] = useState<ShareNetworkDetailsResponse | null>(null);
  const [subTab, setSubTab] = useState(0);
  const [hasFetchedDetail, setHasFetchedDetail] = useState(false);

  useEffect(() => {
    if (networkData) {
      setOverviewDetail(networkData);
    }
  }, [networkData]);

  useEffect(() => {
    if (!networkData && !overviewDetail && shareNetworksData.length > 0 && shareNetworkId) {
      const foundNetwork = shareNetworksData.find(
        (network: any) => network.id === shareNetworkId || network.share_network_id === shareNetworkId
      );
      if (foundNetwork) {
        setOverviewDetail({
          id: foundNetwork.id || foundNetwork.share_network_id,
          name: foundNetwork.name || '',
          description: foundNetwork.description || '-',
          neutron_net: foundNetwork.neutron_net_name || foundNetwork.neutron_net || '-',
          neutron_subnet: foundNetwork.neutron_subnet_name || foundNetwork.neutron_subnet || '-',
          ip_version: foundNetwork.ip_version ? String(foundNetwork.ip_version) : '-',
          network_type: foundNetwork.network_type || '-',
          segmentation_id: foundNetwork.segmentation_id || '-'
        });
      }
    }
  }, [shareNetworksData, shareNetworkId, networkData, overviewDetail]);

  useEffect(() => {
    if(singleStatus === "idle"){
      dispatch(fetchShareNetworkById(shareNetworkId));
    }
  }, [shareNetworkId,singleStatus]);

  // useEffect(() => {
  //   return () => {
      // dispatch(clearSelectedNetwork());
  //   };
  // }, [dispatch]);

  const displayData = useMemo(() => {
    if (selectedNetwork?.core?.id === shareNetworkId) {
      return {
        id: selectedNetwork.core.id,
        name: selectedNetwork.core.name,
        description: selectedNetwork.core.description || "-",
        neutron_net: selectedNetwork.core.neutron_net_name || selectedNetwork.core.neutron_net_id || "-",
        neutron_subnet: selectedNetwork.core.neutron_subnet_name || selectedNetwork.core.neutron_subnet_id || "-",
        ip_version: "-",
        network_type: "-",
        segmentation_id: "-"
      };
    }

    if (overviewDetail) {
      return overviewDetail;
    }

    return null;
  }, [selectedNetwork, overviewDetail, shareNetworkId]);

  useEffect(() => {
    setHasFetchedDetail(false);
  }, [shareNetworkId]);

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

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const subTabConfig = [
    {
      label: "DETAILS",
      render: () => {
        if (!displayData) {
          return (
            <ECPBox sx={{ padding: 3, textAlign: "center" }}>
             
                No share network data available
            </ECPBox>
          );
        }

        return (
          <DetailTabPanel
            rows={[
              ["Name", displayData.name || "-"],
              ["ID", displayData.id || "-"],
              ["Network", displayData.neutron_net || "-"],
              ["Subnet", displayData.neutron_subnet || "-"]
            ]}
            columns={8}
          />
        );
      }
    }
  ];

  return (
    <>
      <ECPBackdrop statusText='Loading...' open={singleStatus === 'loading'} />
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/storage/alpha-file-storage/share-network/${displayData?.id || shareNetworkId}`}
              onNavigate={(path: any) => navigate('/storage/alpha-file-storage/share-network')}
            />
          </ECPGrid>

          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      <ECPGrid
        size={12}
        sx={{
          alignItems: "stretch",
          backgroundColor: "#f5f5f5",
          marginLeft: {
            laptop: "-16px",
            desktop: "-24px",
            monitorL: "-24px",
            monitorXL: "-32px"
          },
          paddingLeft: {
            laptop: "16px",
            desktop: "24px",
            monitorL: "24px",
            monitorXL: "32px"
          },
          width: {
            laptop: "calc(100% + 16px)",
            desktop: "calc(100% + 24px)",
            monitorL: "calc(100% + 24px)",
            monitorXL: "calc(100% + 32px)"
          },
          marginTop: {
            laptop: "-16px",
            desktop: "-16px",
            monitorL: "-24px",
            monitorXL: "-24px"
          },
          height: "calc(100vh - 205px)",
          overflow: "hidden",
          fontFamily: "poppins"
        }}
      >
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid
            size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: {
                laptop: "16px",
                desktop: "16px",
                monitorL: "24px",
                monitorXL: "24px"
              }
            }}
          >
            <ECPDynamicTabs value={0} orientation="vertical" sx={{ height: "100%" }}>
              <ECPDynamicTab
                label={"OVERVIEW"}
                sx={{
                  justifyContent: "flex-start",
                  alignItems: "stretch",
                  marginBottom: "4px",
                  borderRadius: "4px 0 0 4px",
                  textTransform: "none",
                  textAlign: "left"
                }}
              />
            </ECPDynamicTabs>
          </ECPGrid>

          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
            <TabPanel value={0} index={0}>
              <ECPGrid
                container
                columns={10}
                sx={{ alignItems: "stretch", height: "100%", font: "poppins" }}
              >
                <ECPGrid
                  size={2}
                  sx={{
                    borderRight: 1,
                    height: "100%",
                    borderColor: "divider",
                    paddingTop: {
                      laptop: "16px",
                      desktop: "16px",
                      monitorL: "24px",
                      monitorXL: "24px"
                    }
                  }}
                >
                  <ECPDynamicTabs
                    value={subTab}
                    onChange={handleSubChange}
                    orientation="vertical"
                    sx={{ height: "100%", alignItems: "space-around" }}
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

                <ECPGrid
                  size={8}
                  sx={{
                    paddingTop: {
                      laptop: "16px",
                      desktop: "16px",
                      monitorL: "24px",
                      monitorXL: "24px"
                    }
                  }}
                >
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

export default ShareNetworkOverview;