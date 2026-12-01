import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  ECPGrid,
  DetailTabPanel,
  ECPBox,
  ECPTypography,
  ECPDynamicTabs,
  ECPDynamicTab,
  ECPPageHeader
} from "ecp-design-system";
import {
  fetchStackDetails,
  setSliceMainTab,
  setSliceSubTab
  // resetOrchestrationStackDetails,
} from "../../../slices/stack-details-slice";
import Stackresources from "./stack-detail-resource-list";
import StackEvents from "./stack-detail-events-list";
import StackTemplate from "./stack-detail-template";
import StackTopology from "./stack-topology";


type NetworkPortDetailsResponse = {
  core: {
    name: string;
    id: string;
    description: string;
    status: string;
    status_reason: string;
    created: string;
    last_updated: string;
  };
  outputs: {
    values: 
      | {
          kube_minions_private: any;
          kube_minions: any;
          registry_address: string;
          kube_masters_private: any[];
          kube_masters: any[];
          api_address: string;
        }
      | Array<{
          output_key: string;
          description: string;
          output_value: any;
        }>
      | any;
  };
  parameters: {
    values: {
      [key: string]: any;
    };
  };
  launch: {
    timeout_display: string;
    rollback_enabled: boolean;
  };
};

const StackDetails = () => {
  const { id } = useParams<{ id: string }>();
  const stackId = id ?? "";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {state}=useLocation();

  type RootState = ReturnType<typeof store.getState>;
  const stackDetails = useSelector(
    (state: RootState) => state.stackDetailsReducer?.items?.data || null
  );
  const stackStatus = useSelector(
    (state: RootState) => state.stackDetailsReducer?.status
  );
  const mainTabState = useSelector(
    (state: RootState) => state?.stackDetailsReducer?.mainTab
    );
  const subTabState = useSelector(
	(state: RootState) => state?.stackDetailsReducer?.subTab
    );
  const [stackDetail, setStackDetail] = useState<NetworkPortDetailsResponse>();
  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(subTabState);
  const currentItem = stackDetail?.core?.name || stackDetail?.core?.id;

  const breadcrumbList = useSelector((state: RootState) => state.breadcrumbList ?? [{ name: 'Network', path: 'network' }, { name: 'Stack', path: 'stack' }, { name: currentItem, path: currentItem }]);

  // tab select from redirect
  useEffect(()=>{
    if(state?.tab){
      setMainTab(state?.tab)
    }
  },[state])

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetOrchestrationStackDetails());
  //   };
  // }, []);

  // useEffect(() => {
  //   if (stackId) {
  //     dispatch(fetchStackDetails({ stackId }));
  //   } else {
  //     console.error("No stackId found in URL parameters");
  //   }
  // }, [dispatch, stackId]);

  useEffect(() => {
    if (stackStatus === "idle") {
      dispatch(fetchStackDetails({ stackId }));
    } else if (stackStatus === "succeeded") {
      if (!stackDetails) {
        console.error("No stack details found in response");
        return;
      }

      const mappedStackData = {
        core: {
          name: stackDetails?.core?.name || "",
          id: stackDetails?.core?.id || "",
          description: stackDetails?.core?.description || "",
          status: stackDetails?.core?.status || "",
          status_reason: stackDetails?.core?.status_reason || "",
          created: stackDetails?.core?.created || "",
          last_updated: stackDetails?.core?.last_updated || "",
        },
        outputs: {
          values: stackDetails?.outputs?.values || {},
        },
        parameters: {
          values: stackDetails?.parameters?.values || {},
        },
        launch: {
          timeout_display: stackDetails?.launch?.timeout_display || "",
          rollback_enabled: stackDetails?.launch?.rollback_enabled || false,
        },
      };
      setStackDetail(mappedStackData);
    }
  }, [stackId, stackStatus, stackDetails, dispatch]);

  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        style={{ height: "100%", width : "100%" }}
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index && (
          <ECPBox sx={{ height: "100%", width : "100%", overflowY: "auto" }}>{children}</ECPBox>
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
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  const mainTabs = [
    "TOPOLOGY",
    "OVERVIEW",
    "RESOURCES",
    "EVENTS",
    "TEMPLATE",
    // Add more main tabs as needed
  ];

  const subTabConfig = [
    // --- DETAILS ---
    {
      label: "DETAILS",
      render: () => (
        <DetailTabPanel
          rows={[
            ["Name", stackDetail?.core?.name || "-"],
            ["ID", stackDetail?.core?.id || "-"],
            ["Description", stackDetail?.core?.description || "-"],
          ]}
          columns={8}
        />
      ),
    },

    // --- STATUS ---
    {
      label: "STATUS",
      render: () => (
        <DetailTabPanel
          rows={[
            ["Status", stackDetail?.core?.status || "-"],
            ["Status Reason", stackDetail?.core?.status_reason || "-"],
            ["Created", stackDetail?.core?.created || "-"],
            ["Last Updated", stackDetail?.core?.last_updated || "-"],
          ]}
          columns={8}
        />
      ),
    },

    // --- OUTPUTS ---
    {
      label: "OUTPUTS",
      render: () => {
        const outputs = stackDetail?.outputs?.values;
        if (!outputs) return <ECPTypography>No outputs found</ECPTypography>;

        let outputRows: [string, React.ReactNode][] = [];

        // Handle new array format with output_key, description, output_value
        if (Array.isArray(outputs)) {
          outputRows = outputs.map((output: any) => [
            output.output_key || "-",
            <div key={output.output_key}>
              <div>{output.description || "-"}</div>
              <div>{output.output_value ? String(output.output_value) : "null"}</div>
            </div>
          ]);
        } else {
          // Handle old object format
          outputRows = Object.entries(outputs).map(([key, value]) => [
            key,
            Array.isArray(value) ? JSON.stringify(value) : String(value || "-"),
          ]);
        }

        return <DetailTabPanel rows={outputRows} columns={8} />;
      },
    },

    // --- STACK Parameters ---
    {
      label: "STACK PARAMETERS",
      render: () => {
        const parameters = stackDetail?.parameters?.values;
        if (!parameters)
          return <ECPTypography>No parameters found</ECPTypography>;

        const parameterRows: [string, React.ReactNode][] = Object.entries(
          parameters
        ).map(([key, value]) => [key, String(value || "-")]);

        return <DetailTabPanel rows={parameterRows} columns={8} />;
      },
    },

    // --- LAUNCH Parameters ---
    {
      label: "LAUNCH PARAMETERS",
      render: () => (
        <DetailTabPanel
          rows={[
            ["Timeout Display", stackDetail?.launch?.timeout_display || "-"],
            [
              "Rollback Enabled",
              stackDetail?.launch?.rollback_enabled ? "Yes" : "No",
            ],
          ]}
          columns={8}
        />
      ),
    },
  ].filter(Boolean);

  return (
    <>

      {/* <ECPBreadcrumb
              pathname={`/network/stack/${currentItem}`}
              onNavigate={(path: any) => navigate(path)}
            /> */}

      <ECPGrid container size={12} rowSpacing={0} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}>
        <ECPPageHeader
          breadcrumbList={breadcrumbList}
          pageHeadingName= {currentItem ?? ''}
          onNavigate={(path: string) => navigate(path)}
        />
        <ECPGrid container size={12} columns={12} columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
          sx={{
            alignItems: "stretch", backgroundColor: "#f5f5f5",
            marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
            paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
            width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
            minHeight: "calc(100vh - 205px)",
            overflow: "hidden",
          }}>
          <ECPGrid size={2}
            sx={{
              borderRight: 1,
              minHeight: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: '20px',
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
          <ECPGrid size={10} sx={{ height: "100%", alignItems: "stretch"}}>
            <ECPGrid container columns={10}
              columnSpacing={{ laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}
              sx={{
                backgroundColor: "#ffffff",
                height: "100%", alignItems: "stretch",
                marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
                paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
              }}>
              <TabPanel value={mainTab} index={0}>
                <StackTopology stackId={stackId} />
              </TabPanel>
              <TabPanel value={mainTab} index={1}>
                {/* {portDetail && ( */}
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
                      paddingTop: "24px",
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
                      height: "100%",
                      paddingTop: "24px",
                    }}
                  >
                    {subTabConfig.map((tab: any, index) => (
                      <TabPanel value={subTab} index={index} key={index}>
                        {tab.render()}
                      </TabPanel>
                    ))}
                  </ECPGrid>
                </ECPGrid>
                {/* )} */}
              </TabPanel>
              <TabPanel value={mainTab} index={2}>
                <Stackresources stackId={stackId} />
              </TabPanel>
              <TabPanel value={mainTab} index={3}>
                <StackEvents stackId={stackId} />
              </TabPanel>
              <TabPanel value={mainTab} index={4}>
                <StackTemplate stackId={stackId} />
              </TabPanel>
            </ECPGrid>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default StackDetails;
