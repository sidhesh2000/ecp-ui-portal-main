// @ts-nocheck
import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ECPAlert,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  ECPTypography,
  DetailTabPanel,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchAwxCredentialDetails } from "../../slices/awx-credential-slice";

const formatDate = (value: any) => (value ? new Date(value).toLocaleString() : "-");

function TabPanel(props: { children?: React.ReactNode; index: number; value: number }) {
  const { children, value, index, ...other } = props;
  return (
    <ECPBox
      sx={{ height: "100%" }}
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <ECPBox sx={{ height: "100%", overflowY: "auto" }}>{children}</ECPBox>}
    </ECPBox>
  );
}

function primaryTabProps(index: number) {
  return {
    id: `tab-${index}`,
    "aria-controls": `tabpanel-${index}`,
  };
}

export default function AwxCredentialDetails() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const credentialId = id;

  type RootState = ReturnType<typeof store.getState>;

  const credentialDetails = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.items?.credentialDetails
  );
  const detailsLoading = useSelector(
    (state: RootState) => state?.awxCredentialReducer?.status?.credentialDetailsStatus === "loading"
  );
  const credError = useSelector((state: RootState) => state?.awxCredentialReducer?.error);

  const [mainTab, setMainTab] = useState<number>(0);
  const [subTab, setSubTab] = useState<number>(0);

  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error" | "info" | undefined;
  }>({ message: "", type: undefined });
  const alertTimer = useRef<any>(null);

  // Success/info auto-dismiss after 5s, errors after 60s
  const showAlert = (message: string, type: "success" | "error" | "info" = "info") => {
    if (alertTimer.current) clearTimeout(alertTimer.current);
    setAlert({ message, type });
    alertTimer.current = setTimeout(
      () => setAlert({ message: "", type: undefined }),
      type === "error" ? 60000 : 5000
    );
  };

  useEffect(() => {
    return () => {
      if (alertTimer.current) clearTimeout(alertTimer.current);
    };
  }, []);

  useEffect(() => {
    if (credError) {
      showAlert(typeof credError === "string" ? credError : JSON.stringify(credError), "error");
    }
  }, [credError]);

  useEffect(() => {
    if (!credentialId) return;
    dispatch(fetchAwxCredentialDetails(Number(credentialId)));
  }, [dispatch, credentialId]);

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const mainTabs = ["OVERVIEW"];

  // Optional rows only appear when the API actually returns that field
  const buildRows = () => {
    const c = credentialDetails || {};
    const rows: [string, string][] = [
      ["ID", String(c.id ?? credentialId ?? "-")],
      ["Name", c.name || "-"],
      ["Display Name", c.display_name || "-"],
      ["Description", c.description || "-"],
      ["Credential Type", c.credential_type || "-"],
      ["Organization", c.organization_name || String(c.organization ?? "-")],
    ];
    if (c.username) rows.push(["Username", c.username]);
    if (c.token) rows.push(["Token", "••••••••"]);
    if (c.become_method) rows.push(["Become Method", c.become_method]);
    if (c.become_username) rows.push(["Become Username", c.become_username]);
    rows.push(["Created", formatDate(c.created)]);
    rows.push(["Modified", formatDate(c.modified)]);
    return rows;
  };

  const subTabConfig = [
    {
      label: "DETAILS",
      render: () =>
        credentialDetails ? (
          <DetailTabPanel rows={buildRows()} columns={8} />
        ) : (
          <ECPBox sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "200px" }}>
            <ECPTypography sx={{ color: "#666" }}>
              {detailsLoading ? "Loading credential details..." : "No credential details available"}
            </ECPTypography>
          </ECPBox>
        ),
    },
  ];

  return (
    <>
      {/* only block the page on the first load */}
      <ECPBackdrop statusText="Loading..." open={detailsLoading && !credentialDetails} />

      {alert.message && (
        <ECPGrid size={12} sx={{ p: 2 }}>
          <ECPAlert severity={alert.type || "info"} message={alert.message} showCloseButton={false} />
        </ECPGrid>
      )}

      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/IAC/credentials/${credentialDetails?.name || "details"}`}
              onNavigate={() => navigate("/iac/credentials")}
            />
          </ECPGrid>
          <ECPGrid size={12}>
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
          marginLeft: { laptop: "-16px", desktop: "-24px", monitorL: "-24px", monitorXL: "-32px" },
          paddingLeft: { laptop: "16px", desktop: "24px", monitorL: "24px", monitorXL: "32px" },
          width: {
            laptop: "calc(100% + 16px)",
            desktop: "calc(100% + 24px)",
            monitorL: "calc(100% + 24px)",
            monitorXL: "calc(100% + 32px)",
          },
          marginTop: { laptop: "-16px", desktop: "-16px", monitorL: "-24px", monitorXL: "-24px" },
          height: "calc(100vh - 205px)",
          overflow: "hidden",
          fontFamily: "poppins",
        }}
      >
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          {/* Main vertical tabs */}
          <ECPGrid
            size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" },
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

          {/* Content area */}
          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: "100%" }}>
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{ alignItems: "stretch", height: "100%" }}>
                {/* Sub tabs */}
                <ECPGrid
                  size={2}
                  sx={{
                    borderRight: 1,
                    height: "100%",
                    borderColor: "divider",
                    paddingTop: { laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" },
                  }}
                >
                  <ECPDynamicTabs
                    value={subTab}
                    onChange={handleSubChange}
                    orientation="vertical"
                    sx={{ height: "100%", alignItems: "space-around" }}
                  >
                    {subTabConfig.map((tab, index) => (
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

                {/* Sub tab content */}
                <ECPGrid
                  size={8}
                  sx={{
                    paddingTop: { laptop: "16px", desktop: "16px", monitorL: "24px", monitorXL: "24px" },
                  }}
                >
                  {subTabConfig.map((tab, index) => (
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
}