// @ts-nocheck
import { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchShareGroupById,
  clearSelectedShareGroup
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

type ShareGroupDetailsResponse = {
  id: string;
  name: string;
  description: string;
  status: string;
  availability_zone: string;
  share_network_id: string;
  share_network_name: string;
  consistent_snapshot_support: boolean;
  source_share_group_snapshot_id: string;
  created_at: string;
  members?: Array<{
    share_id: string;
    share_name: string;
    status: string;
  }>;
  share_types?: Array<{
    id: string;
    name: string;
    visibility: string;
    network_handling_enabled: boolean;
  }>;
  share_group_type?: Array<{
    share_group_type_id: string;
    share_group_type_name: string;
    share_group_type_specs: any;
  }>;
};

const ShareGroupOverview = () => {
  const { id } = useParams<{ id: string }>();
  const shareGroupId = id ?? "";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const groupName = location?.state?.name;
  const groupData = location?.state?.groupData;

  const shareGroupsData = useSelector((state: any) => state.ShareNetworkReducer?.shareGroups || []);
  const selectedShareGroup = useSelector((state: any) => state.ShareNetworkReducer?.selectedShareGroup || null);
  const meta = useSelector((state: any) => state.ShareNetworkReducer?.shareGroupsMeta || null);
  const status = useSelector((state: any) => state.ShareNetworkReducer?.shareGroupsStatus || "idle");
  const singleStatus = useSelector((state: any) => state.ShareNetworkReducer?.shareGroupSingleStatus || "idle");
  const error = useSelector((state: any) => state.ShareNetworkReducer?.shareGroupsError || null);
  const singleError = useSelector((state: any) => state.ShareNetworkReducer?.shareGroupSingleError || null);

  const [overviewDetail, setOverviewDetail] = useState<ShareGroupDetailsResponse | null>(null);
  const [subTab, setSubTab] = useState(0);
  const [hasFetchedDetail, setHasFetchedDetail] = useState(false);

  useEffect(() => {
    if (groupData) {
      setOverviewDetail(groupData);
    }
  }, [groupData]);

  useEffect(() => {
    if (!groupData && !overviewDetail && shareGroupsData.length > 0 && shareGroupId) {
      const foundGroup = shareGroupsData.find(
        (group: any) => group.id === shareGroupId || group.share_group_id === shareGroupId
      );
      if (foundGroup) {
        setOverviewDetail({
          id: foundGroup.id || foundGroup.share_group_id,
          name: foundGroup.name || '',
          description: foundGroup.description || '-',
          status: foundGroup.status || '-',
          availability_zone: foundGroup.availability_zone || '-',
          share_network_id: foundGroup.share_network_id || '-',
          share_network_name: foundGroup.share_network || '-',
          consistent_snapshot_support: false,
          source_share_group_snapshot_id: foundGroup.source_share_group_snapshot || '-',
          created_at: foundGroup.created_at || '-'
        });
      }
    }
  }, [shareGroupsData, shareGroupId, groupData, overviewDetail]);

  useEffect(() => {
    if(singleStatus === "idle" ){
      dispatch(fetchShareGroupById(shareGroupId));
    }
  }, [shareGroupId,singleStatus]);

  // useEffect(() => {
  //   return () => {
  //     dispatch(clearSelectedShareGroup());
  //   };
  // }, [dispatch]);

  const displayData = useMemo(() => {
    if (selectedShareGroup?.core?.id === shareGroupId) {
      return {
        id: selectedShareGroup.core.id,
        name: selectedShareGroup.core.name,
        description: selectedShareGroup.core.description || "-",
        status: selectedShareGroup.core.status || "-",
        availability_zone: selectedShareGroup.core.availability_zone || "-",
        share_network_id: selectedShareGroup.core.share_network_id || "-",
        share_network_name: selectedShareGroup.core.share_network_name || "-",
        consistent_snapshot_support: selectedShareGroup.core.consistent_snapshot_support || false,
        source_share_group_snapshot_id: selectedShareGroup.core.source_share_group_snapshot_id || "-",
        created_at: selectedShareGroup.core.created_at || "-",
        members: selectedShareGroup.members || [],
        share_types: selectedShareGroup.share_types || [],
        share_group_type: selectedShareGroup.share_group_type || []
      };
    }

    if (overviewDetail) {
      return overviewDetail;
    }

    return null;
  }, [selectedShareGroup, overviewDetail, shareGroupId]);

  useEffect(() => {
    setHasFetchedDetail(false);
  }, [shareGroupId]);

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
            No share group data available
          </ECPBox>
        );
      }

      return (
        <DetailTabPanel
          rows={[
            ["ID", displayData.id || "-"],
            ["Name", displayData.name || "-"],
            ["Description", displayData.description || "None"],
            ["Status", displayData.status || "-"],
            ["Created", displayData.created_at || "-"],
            [
              "Capabilities",
              displayData.share_group_type?.[0]?.share_group_type_specs?.consistent_snapshot_support
                ? "Consistent snapshots are supported"
                : "-"
            ],
            ["Availability Zone", displayData.availability_zone || "-"],
            [
              "Share Network", 
              displayData.share_network_id && displayData.share_network_id !== "-" ? (
                <span 
                  onClick={() => navigate(`/storage/alpha-file-storage/share-network/${displayData.share_network_id}`)}
                  style={{ 
                    color: "#1976d2", 
                    cursor: "pointer",
                    textDecoration: "underline" 
                  }}
                >
                  {displayData.share_network_id}
                </span>
              ) : "-"
            ],
            [
              "Share Group Type",
              <>
                <div>Share Group Type Name: {displayData.share_group_type?.[0]?.share_group_type_name || "-"}</div>
                <div>Share Group Type ID: {displayData.share_group_type?.[0]?.share_group_type_id || "-"}</div>
                <div>
                  Share Group Type Specs:{" "}
                  {JSON.stringify(
                    displayData.share_group_type?.[0]?.share_group_type_specs || {}
                  )}
                </div>
              </>
            ],
            [
              "Share Types",
              <>
                <div>Share Type Name: {displayData.share_types?.[0]?.name || "-"}</div>
                <div>Share Type Visibility: {displayData.share_types?.[0]?.visibility || "-"}</div>
                <div>
                  Network handling enabled:{" "}
                  {displayData.share_types?.[0]?.network_handling_enabled ? "True" : "False"}
                </div>
              </>
            ]
          ]}
          columns={8}
        />
      );
    }
  },
];

  return (
    <>
      <ECPBackdrop statusText='Loading...' open={singleStatus === 'loading'} />
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/storage/alpha-file-storage/share-group/${displayData?.id || shareGroupId}`}
              onNavigate={(path: any) => navigate('/storage/alpha-file-storage/share-group')}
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

export default ShareGroupOverview;