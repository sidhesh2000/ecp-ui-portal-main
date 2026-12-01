import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  DetailTabPanel,
  ECPBox,
  ECPDynamicTabs,
  ECPDynamicTab,
} from "ecp-design-system";
import {
  fetchStackResourceDetails,
  resetStackResourceDetails,
  type StackResourceDetail,
} from "../../../slices/stack-resource-details-slice";
import { fetchStackDetails } from "../../../slices/stack-details-slice";

const StackResourceDetails = () => {
  const { stackId, resourceName } = useParams<{
    stackId: string;
    resourceName: string;
  }>();

  // Ensure we have all required params
  if (!stackId || !resourceName) {
    return <div>Missing required parameters</div>;
  }

  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  // Get stack details from Redux store (if available)
  const stackDetails = useSelector(
    (state: RootState) => state.stackDetailsReducer?.items?.data || null
  );
  const stackDetailsStatus = useSelector(
    (state: RootState) => state.stackDetailsReducer?.status
  );

  // Get resource details selectors
  const resourceDetails = useSelector(
    (state: RootState) => state.stackResourceDetailReducer?.items?.data || null
  );
  const resourceStatus = useSelector(
    (state: RootState) => state.stackResourceDetailReducer?.status
  );

  console.log();
  // Extract stack name from Redux store (no URL fallback since stackName is not in URL)
  const actualStackName = stackDetails?.core?.name;
  console.log(
    "actualStackName:",
    actualStackName,
    "stackId:",
    stackId,
    "resourceName:",
    resourceName
  );

  const [resourceDetail, setResourceDetail] =
    useState<StackResourceDetail | null>(null);
  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);

  // Use proper breadcrumb path for resource details
  const currentItem = resourceDetail?.stack_resource_id || resourceName;

  useEffect(() => {
    return () => {
      dispatch(resetStackResourceDetails());
    };
  }, []);

  // Fetch stack details if not available (direct navigation case)
  useEffect(() => {
    if (stackId && !stackDetails) {
      console.log("Stack details not found, fetching...");
      dispatch(fetchStackDetails({ stackId }));
    }
  }, [dispatch, stackId, stackDetails, stackDetailsStatus]);

  useEffect(() => {
    if (stackId && actualStackName && resourceName) {
      dispatch(
        fetchStackResourceDetails({
          stackName: actualStackName,
          stackId,
          resourceName,
        })
      );
    } else if (stackId && resourceName && !actualStackName) {
      console.log("Waiting for stack details to load to get stack name...");
    } else {
      console.error(
        "Missing required parameters: stackName, stackId, or resourceName"
      );
    }
  }, [dispatch, stackId, actualStackName, resourceName]);

  useEffect(() => {
    if (resourceStatus === "succeeded" && resourceDetails) {
      setResourceDetail(resourceDetails);
    }
  }, [resourceStatus, resourceDetails]);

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
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const mainTabs = [
    "OVERVIEW",

    // Add more main tabs as needed
  ];

  // Show loading when stack details are being fetched
  if (stackDetailsStatus === "loading" && !stackDetails) {
    return <div>Loading stack details...</div>;
  }

  const subTabConfig = [
    // --- DETAILS ---
    {
      label: "DETAILS",
      render: () => (
        <DetailTabPanel
          rows={[
            ["Stack Resource ID", resourceDetail?.stack_resource_id || "-"],
            ["Resource ID", resourceDetail?.resource_id || "-"],
            ["Resource Type", resourceDetail?.stack_resource_type || "-"],
            ["Description", resourceDetail?.description || "-"],
            ["Status", resourceDetail?.status || "-"],
            ["Status Reason", resourceDetail?.status_reason || "-"],
            ["Last Updated", resourceDetail?.last_updated || "-"],
          ]}
          columns={8}
        />
      ),
    },
    // --- METADATA ---
    {
      label: "METADATA",
      render: () => (
        <DetailTabPanel
          rows={
            resourceDetail?.resource_metadata &&
            Object.keys(resourceDetail.resource_metadata).length > 0
              ? Object.entries(resourceDetail.resource_metadata).map(
                  ([key, val]) => [
                    key.replace("_", " "),
                    typeof val === "string" ? val : JSON.stringify(val) || "-",
                  ]
                )
              : [["No metadata", "No metadata available for this resource"]]
          }
          columns={8}
        />
      ),
    },
  ].filter(Boolean);

  return (
    <>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid
            container
            size={10}
            columns={10}
            sx={{ justifyContent: "flex-start" }}
          >
            <ECPBreadcrumb
              pathname={`/orchestration/stack/${currentItem}`}
              onNavigate={(path: any) => navigate(path)}
            />
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Detail Section */}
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

          <ECPGrid
            size={10}
            sx={{ backgroundColor: "#ffffff", height: "100%" }}
          >
            <TabPanel value={mainTab} index={0}>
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
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default StackResourceDetails;
