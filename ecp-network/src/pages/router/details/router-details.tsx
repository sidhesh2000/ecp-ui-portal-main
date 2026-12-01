import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  fetchRouterDetail,
  setSliceMainTab,
  // resetnetworkRouterDetails,

} from "../../../slices/network-overview-details-slice";
// import { resetRouterInterfaceDetail } from "../../../slices/router-interface-details-slice";
import { ECPBox, ECPDynamicTab, ECPDynamicTabs, ECPBackdrop, } from "ecp-design-system";

import {
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  DetailTabPanel,
} from "ecp-design-system";
import RouterInterfaces from "../interface-detail/router-interface";

type RouterOverviewDetails = {
  name: string;
  id: string;
  description: string;
  project_id: string;
  status: string;
  admin_state: string;
  external_gateway: any;
};

const RouterDetails = () => {
  const routerDetails = useSelector(
    (state: RootState) => state.networkRouterLDetailsReducer.items?.data
  );
  const routerStatus = useSelector(
    (state: RootState) => state?.networkRouterLDetailsReducer.status
  );
  const mainTabState = useSelector(
    (state: RootState) => state?.networkRouterLDetailsReducer?.mainTab
    );

  const [routerOverviewDetails, setRouterOverviewDetails] =
    useState<RouterOverviewDetails>();

  const { id } = useParams<{ id: any }>();
  // const instanceId = id ?? '';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  type RootState = ReturnType<typeof store.getState>;

  const currentItem = location.state?.name || routerDetails?.name;
  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(0);

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetnetworkRouterDetails());
  //     dispatch(resetRouterInterfaceDetail());
  //   };
  // }, []);

  useEffect(() => {
    if (routerStatus === "idle")
      dispatch(fetchRouterDetail({ routerId: id as string }));
    else if (routerStatus === "succeeded") {
      setRouterOverviewDetails(routerDetails);
    }
  }, [routerStatus]);

  // useEffect(() => {
  //   dispatch(fetchRouterDetail({ routerId: id as string }));
  // }, [dispatch, id]);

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
        // style={{paddingTop:"16px"}}
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index && (
          <ECPBox sx={{ height: "100%", overflowY: "auto" }}>{children}</ECPBox>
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

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceMainTab(newValue));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const mainTabs = [
    "OVERVIEW",
    "INTERFACES",
    // Utils.translate('compute.overview.overview'),
    // Utils.translate('compute.overview.interfaces'),
  ];

  console.log(routerOverviewDetails?.name, "routerOverviewDetails?.name");

  const subTabConfig = [
    // --- DETAILS ---
    {
      label: "DETAILS",
      render: () => (
        <DetailTabPanel
          rows={[
            ["Name", routerOverviewDetails?.name || routerOverviewDetails?.id],
            ["ID", routerOverviewDetails?.id],
            ["Description", routerOverviewDetails?.description || "-"],
            ["Project Id", routerOverviewDetails?.project_id],
            ["Status", routerOverviewDetails?.status],
            ["Admin State", routerOverviewDetails?.admin_state || "-"],

            [
              "External Gateway",
              routerOverviewDetails?.external_gateway ? (
                <div>
                  <div>
                    {" "}
                    Network:{" "}
                    {routerOverviewDetails.external_gateway.network_name || "-"}
                    <br />
                  </div>
                  <div>
                    ID:{" "}
                    {routerOverviewDetails.external_gateway.network_id || "-"}
                    <br />
                  </div>
                  <div>
                    SNAT: {routerOverviewDetails.external_gateway.snat || "-"}
                    <br />
                  </div>
                  <div>
                    {" "}
                    IPs:{" "}
                    {routerOverviewDetails.external_gateway.external_fixed_ips
                      ?.length
                      ? routerOverviewDetails.external_gateway.external_fixed_ips.join(
                          ", "
                        )
                      : "-"}
                  </div>
                </div>
              ) : (
                "-"
              ),
            ],
          ]}
          columns={8}
        />
      ),
    },
  ].filter(Boolean);

  return (
    <>
      {/* //Breadcrumb */}
      <ECPGrid
        size={12}
        container
        alignItems="center"
        justifyContent="space-between"
      >
        <ECPGrid size={10}>
          <ECPBreadcrumb
            pathname={`/network/router/${currentItem}`}
            onNavigate={(path: any) => navigate(path)}
          />
        </ECPGrid>
        <ECPGrid size={12}>
          <ECPDivider variant="fullWidth" />
        </ECPGrid>
      </ECPGrid>
        <ECPBackdrop open={routerStatus === "loading" ? true : false} />
      {/* Detail Section - reusable code start here */}
      <ECPGrid
        size={12}
        sx={{
          alignItems: "stretch",
          backgroundColor: "#f5f5f5",
          marginLeft: {
            laptop: "-16px",
            desktop: "-24px",
            monitorL: "-24px",
            monitorXL: "-32px",
          },
          paddingLeft: {
            laptop: "16px",
            desktop: "24px",
            monitorL: "24px",
            monitorXL: "32px",
          },
          width: {
            laptop: "calc(100% + 16px)",
            desktop: "calc(100% + 24px)",
            monitorL: "calc(100% + 24px)",
            monitorXL: "calc(100% + 32px)",
          },
          marginTop: {
            laptop: "-16px",
            desktop: "-16px",
            monitorL: "-24px",
            monitorXL: "-24px",
          },
          height: "calc(100vh - 205px)",
          overflow: "hidden",
          fontFamily: "poppins",
        }}
      >
        <ECPGrid
          container
          columns={12}
          sx={{ alignItems: "stretch", height: "100%" }}
        >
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
                monitorXL: "24px",
              },
            }}
          >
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

          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
            <TabPanel value={mainTab} index={0}>
              {routerOverviewDetails && (
                <ECPGrid
                  container
                  columns={10}
                  sx={{
                    alignItems: "stretch",
                    height: "100%",
                    font: "poppins",
                  }}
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
                        monitorXL: "24px",
                      },
                    }}
                  >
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
                            textAlign: "left",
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
                        monitorXL: "24px",
                      },
                    }}
                  >
                    {subTabConfig.map((tab: any, index) => (
                      <TabPanel value={subTab} index={index} key={index}>
                        {tab.render()}
                      </TabPanel>
                    ))}
                  </ECPGrid>
                </ECPGrid>
              )}
            </TabPanel>
            {/* different main's Tab panel */}

            <TabPanel value={mainTab} index={1}>
              <RouterInterfaces RouterId={routerOverviewDetails?.id} />
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default RouterDetails;
