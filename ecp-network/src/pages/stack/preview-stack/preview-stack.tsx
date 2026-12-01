import "./preview-stack.scss";
import {
  // useEffect,
  useState,
} from "react";
import {
  useNavigate,
  // useParams
} from "react-router-dom";
import {
  // useDispatch,
  useSelector,
} from "ecp-store/AppProvider";
import { store } from "ecp-store/store";

// import { Link } from "react-router-dom";
import {
  ECPGrid,
  ECPDivider,
  ECPBreadcrumb,
  DetailTabPanel,
  ECPBackdrop,
  //   ECPTypography,
  ECPBox,
  ECPDynamicTabs,
  ECPDynamicTab,
} from "ecp-design-system";

const PreviewStack = () => {
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  const PreviewStack = useSelector(
    (state: RootState) => state.PreviewStackReducer?.items?.data || null
  );
  const PreviewSatckStatus = useSelector(
    (state: RootState) => state?.PreviewStackReducer?.status || "idle"
  );

  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  //const [loadingOperation, setLoadingOperation] = useState<string>(""); // Track specific operations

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
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const mainTabs = ["PREVIEW OVERVIEW"];
  const subTabConfig = [
    // --- DETAILS ---
    {
      label: "DETAILS",
      render: () => (
        <ECPBox
          sx={{
            height: "100%",
            maxHeight: "calc(-250px + 100vh)",
            overflowY: "auto",
          }}
        >
          <DetailTabPanel
            rows={[
              ["Name", PreviewStack?.stack?.stack_name || "-"],
              ["ID", PreviewStack?.stack?.id || "-"],
              ["Creation Time", PreviewStack?.stack?.creation_time || "-"],
              ["Updated Time", PreviewStack?.stack?.updated_time || "-"],
              ["Deletion Time", PreviewStack?.stack?.deletion_time || "-"],
              ["Description", PreviewStack?.stack?.description || "-"],
              [
                "Template Description",
                PreviewStack?.stack?.template_description || "-",
              ],
              ["Stack Owner", PreviewStack?.stack?.stack_owner || "-"],
              ["Parent", PreviewStack?.stack?.parent || "-"],
              [
                "Stack User Project ID",
                PreviewStack?.stack?.stack_user_project_id || "-",
              ],
              ["Timeout (mins)", PreviewStack?.stack?.timeout_mins || "-"],
              [
                "Disable Rollback",
                PreviewStack?.stack?.disable_rollback ? "Yes" : "No",
              ],
              [
                "Capabilities",
                PreviewStack?.stack?.capabilities?.length
                  ? PreviewStack.stack.capabilities.join(", ")
                  : "-",
              ],
              [
                "Notification Topics",
                PreviewStack?.stack?.notification_topics?.length
                  ? PreviewStack.stack.notification_topics.join(", ")
                  : "-",
              ],
              ["Tags", PreviewStack?.stack?.tags || "-"],
              [
                "Outputs",
                PreviewStack?.stack?.outputs?.length
                  ? PreviewStack.stack.outputs.length
                  : "0",
              ],
            ]}
            columns={8}
          />
        </ECPBox>
      ),
    },

    // --- PARAMETERS TAB ---
    {
      label: "PARAMETERS",
      render: () => (
        <ECPBox
          sx={{
            height: "100%",
            maxHeight: "calc(-250px + 100vh)",
            overflowY: "auto",
          }}
        >
          <DetailTabPanel
            rows={[
              [
                "OS::stack_id",
                PreviewStack?.parameters?.["OS::stack_id"] || "-",
              ],
              [
                "OS::project_id",
                PreviewStack?.parameters?.["OS::project_id"] || "-",
              ],
              [
                "OS::stack_name",
                PreviewStack?.parameters?.["OS::stack_name"] || "-",
              ],
            ]}
            columns={8}
          />
        </ECPBox>
      ),
    },

    // --- LINKS TAB ---
    {
      label: "LINKS",
      render: () => (
        <ECPBox
          sx={{
            height: "100%",
            maxHeight: "calc(-250px + 100vh)",
            overflowY: "auto",
          }}
        >
          <DetailTabPanel
            rows={
              PreviewStack?.links?.map((link: any, index: number) => [
                `Link ${index + 1}`,
                <a
                  key={index}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "#1976d2",
                    textDecoration: "none",
                    cursor: "pointer",
                  }}
                >
                  {link.href}
                </a>,
                link.rel || "-",
              ]) || [["No links available", "-", "-"]]
            }
            columns={8}
          />
        </ECPBox>
      ),
    },

    // --- RESOURCES TAB ---
    {
      label: "RESOURCES",
      render: () => (
        <ECPBox
          sx={{
            height: "100%",
            maxHeight: "calc(-250px + 100vh)",
            overflowY: "auto",
          }}
        >
          <DetailTabPanel
            rows={
              PreviewStack?.resources
                ?.map((resource: any) => [
                  ["Resource Name", resource.resource_name || "-"],
                  ["Resource Type", resource.resource_type || "-"],
                  [
                    "Physical Resource ID",
                    resource.physical_resource_id || "-",
                  ],
                  ["Resource Action", resource.resource_action || "-"],
                  ["Resource Status", resource.resource_status || "-"],
                  ["Status Reason", resource.resource_status_reason || "-"],
                  ["Creation Time", resource.creation_time || "-"],
                  ["Updated Time", resource.updated_time || "-"],
                  ["Stack Name", resource.stack_name || "-"],
                  ["Description", resource.description || "-"],
                  [
                    "Required By",
                    resource.required_by?.length
                      ? resource.required_by.join(", ")
                      : "-",
                  ],

                  // Resource Identity
                  ["Tenant", resource.resource_identity?.tenant || "-"],
                  [
                    "Identity Stack Name",
                    resource.resource_identity?.stack_name || "-",
                  ],
                  [
                    "Identity Stack ID",
                    resource.resource_identity?.stack_id || "-",
                  ],
                  ["Identity Path", resource.resource_identity?.path || "-"],

                  // Stack Identity
                  [
                    "Stack Identity Tenant",
                    resource.stack_identity?.tenant || "-",
                  ],
                  [
                    "Stack Identity Name",
                    resource.stack_identity?.stack_name || "-",
                  ],
                  [
                    "Stack Identity ID",
                    resource.stack_identity?.stack_id || "-",
                  ],
                  ["Stack Identity Path", resource.stack_identity?.path || "-"],

                  // Properties (showing key properties)
                  ["Server Name", resource.properties?.name || "-"],
                  ["Image", resource.properties?.image || "-"],
                  ["Flavor", resource.properties?.flavor || "-"],
                  [
                    "Flavor Update Policy",
                    resource.properties?.flavor_update_policy || "-",
                  ],
                  [
                    "Image Update Policy",
                    resource.properties?.image_update_policy || "-",
                  ],
                  ["Key Name", resource.properties?.key_name || "-"],
                  ["Admin User", resource.properties?.admin_user || "-"],
                  [
                    "Availability Zone",
                    resource.properties?.availability_zone || "-",
                  ],
                  [
                    "User Data Format",
                    resource.properties?.user_data_format || "-",
                  ],
                  [
                    "Software Config Transport",
                    resource.properties?.software_config_transport || "-",
                  ],
                  [
                    "User Data Update Policy",
                    resource.properties?.user_data_update_policy || "-",
                  ],
                  ["Config Drive", resource.properties?.config_drive || "-"],
                  ["Disk Config", resource.properties?.diskConfig || "-"],

                  // Networks
                  [
                    "Networks",
                    resource.properties?.networks?.length
                      ? resource.properties.networks.map(
                        (net: any, netIndex: number) => (
                          <div key={netIndex}>
                            Network {netIndex + 1}: {net.network || "-"}
                          </div>
                        )
                      )
                      : "-",
                  ],

                  // Security Groups
                  [
                    "Security Groups",
                    resource.properties?.security_groups?.length
                      ? resource.properties.security_groups.join(", ")
                      : "-",
                  ],

                  // Attributes (showing available attributes)
                  ["Access IPv4", resource.attributes?.accessIPv4 || "-"],
                  ["Access IPv6", resource.attributes?.accessIPv6 || "-"],
                  ["Instance Name", resource.attributes?.instance_name || "-"],
                  ["Console URLs", resource.attributes?.console_urls || "-"],
                  ["First Address", resource.attributes?.first_address || "-"],

                  // Metadata
                  [
                    "Metadata",
                    Object.keys(resource.metadata || {}).length
                      ? Object.entries(resource.metadata).map(
                        ([key, value]) => (
                          <div key={key}>
                            {key}: {String(value)}
                          </div>
                        )
                      )
                      : "-",
                  ],
                ])
                .flat() || [["No resources available", "-"]]
            }
            columns={8}
          />
        </ECPBox>
      ),
    },
  ].filter(Boolean);

  return (
    <>
      <ECPBackdrop statusText={"Loading..."} open={PreviewSatckStatus === "loading"
        ? true
        : false} />

      <ECPGrid size={12}>
        {/* <ECPGrid container size={12} columns={12} > */}
        <ECPGrid
          container
          size={12}
          columns={12}
          sx={{ justifyContent: "flex-start" }}
        >
          <ECPBreadcrumb
            pathname={`/orchestration/stack/create-stack/${PreviewStack?.stack?.stack_name}`}
            onNavigate={(path: any) => navigate(path)}
          />
        </ECPGrid>

        {/* divider */}
        <ECPGrid size={12}>
          <ECPDivider variant="fullWidth" />
        </ECPGrid>
        {/* </ECPGrid> */}
      </ECPGrid>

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
              {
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
                      <TabPanel
                        value={subTab}
                        index={index}
                        key={index}
                      >
                        {tab.render()}
                      </TabPanel>
                    ))}
                  </ECPGrid>
                </ECPGrid>
              }
            </TabPanel>
            {/* different main Tab panel */}
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default PreviewStack;
