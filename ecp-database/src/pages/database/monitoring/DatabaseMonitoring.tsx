// @ts-nocheck
import React, { useState, useEffect, useMemo } from "react";
import {
  ECPBox,
  ECPGrid,
  ECPSelect,
  ECPTypography,
  ECPBackdrop,
} from "ecp-design-system";
import { useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import api from "ecp-store/api";

const DEFAULT_DB_TYPES = ["mysql", "mariadb", "postgresql"];
const TOKEN_TTL_MS = 55 * 60 * 1000;

const DB_TYPE_LABELS: Record<string, string> = {
  mysql: "MySQL",
  mariadb: "MariaDB",
  postgresql: "PostgreSQL",
};

// Display label only. The value sent to Grafana / used for metadata lookup stays lowercase.
// Falls back to capitalizing unknown types.
const getDbLabel = (s: string) =>
  DB_TYPE_LABELS[s?.toLowerCase()] || (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

type RootState = ReturnType<typeof store.getState>;

interface Props {
  // Optional: the instance to show. Passed to Grafana as dashboard variables.
  // If omitted, Grafana uses the dashboard's default variable values.
  vmName?: string;
  host?: string; // e.g. "172.31.98.107:9104"
  instanceDomain?: string; // e.g. "instance-00002cca"
}

const DatabaseMonitoring = ({ vmName, host, instanceDomain }: Props) => {
  const [selectedDbType, setSelectedDbType] = useState<string>("mysql");
  const [metadata, setMetadata] = useState<any>({});
  const [iframeLoading, setIframeLoading] = useState<boolean>(false);
  const [authToken, setAuthToken] = useState<string>("");
  const [tokenStatus, setTokenStatus] = useState<"idle" | "loading" | "succeeded" | "failed">("idle");
  const [tokenValidity, setTokenValidity] = useState<string>("");

  // ---- Domain & Project (Redux first, localStorage fallback) ----
  const authData = useSelector((state: RootState) => state?.loginReducer?.items);
  const storedUserAuthData = useMemo(() => {
    try {
      const stored = localStorage.getItem("userAuthData");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, []);

  const domainName: string = useMemo(
    () => authData?.domain_name || storedUserAuthData?.domain_name || "",
    [authData, storedUserAuthData]
  );

  // Project name, always a string
  const selectedProject: string = useMemo(() => {
    const sp = authData?.selected_project ?? storedUserAuthData?.selected_project;
    return typeof sp === "string" ? sp : sp?.name || "";
  }, [authData, storedUserAuthData]);

  // ---- Fetch Grafana token ----
  const fetchToken = async () => {
    if (!domainName) return;
    try {
      setTokenStatus("loading");
      const response = await api.post(
        "/auth/generate-grafana-token",
        { org_name: domainName },
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      const tokenData = response.data?.data?.[0] || response.data;
      const token = tokenData?.token || "";
      if (!token) throw new Error("Empty Grafana token");

      setAuthToken(token);
      setTokenValidity(new Date(Date.now() + TOKEN_TTL_MS).toISOString());
      setTokenStatus("succeeded");
    } catch (error: any) {
      console.error("Failed to fetch Grafana token:", error);
      setTokenStatus("failed");
    }
  };

  // Fetch when idle
  useEffect(() => {
    if (domainName && tokenStatus === "idle") {
      fetchToken();
    }
  }, [domainName, tokenStatus]);

  // Re-fetch when the domain changes
  useEffect(() => {
    setAuthToken("");
    setTokenValidity("");
    setTokenStatus("idle");
  }, [domainName]);

  // FIX: schedule the refresh. The old effect only re-ran when its deps changed,
  // so nothing ever triggered a refetch after the token expired.
  useEffect(() => {
    if (tokenStatus !== "succeeded" || !tokenValidity) return;
    const ms = Math.max(new Date(tokenValidity).getTime() - Date.now(), 0);
    const timer = setTimeout(() => setTokenStatus("idle"), ms);
    return () => clearTimeout(timer);
  }, [tokenStatus, tokenValidity]);

  // ---- Monitoring metadata ----
  useEffect(() => {
    try {
      // Prefer the live project metadata so it follows project switches.
      const projList =
        (authData?.projects?.length ? authData.projects : storedUserAuthData?.projects) || [];
      const currentProj = projList.find(
        (p: any) => p.name === selectedProject || p.id === selectedProject
      );
      const projMeta =
        currentProj?.metadata ||
        authData?.selected_project?.metadata ||
        storedUserAuthData?.selected_project?.metadata;
      if (projMeta && Object.keys(projMeta).length) {
        setMetadata(projMeta);
        return;
      }

      // Last resort: cached copy
      const metadataStr = localStorage.getItem("dbMonitoringMetadata");
      if (metadataStr) {
        setMetadata(JSON.parse(metadataStr));
      }
    } catch (error) {
      console.error("Error parsing metadata:", error);
    }
  }, [authData, selectedProject, storedUserAuthData]);

  const dbTypes: string[] = useMemo(() => {
    const raw = metadata?.["dbaas-mon-types"];
    return raw
      ? raw.split(",").map((type: string) => type.trim()).filter(Boolean)
      : DEFAULT_DB_TYPES;
  }, [metadata]);

  useEffect(() => {
    if (dbTypes.length && !dbTypes.includes(selectedDbType)) {
      setSelectedDbType(dbTypes[0]);
    }
  }, [dbTypes, selectedDbType]);

  // FIX: use the full-dashboard "/d/" URL, not the "/d-solo/" iframe URL.
  // d-solo embeds a single panel and needs a panelId; without one Grafana
  // shows "Panel not found".
  const baseMonitoringUrl: string = metadata?.[`dbaas-${selectedDbType}-mon-dash-url`] || "";
  const fallbackMonitoringUrl: string = metadata?.["base-mon-dash-url"] || "";
  const usingFallback = !baseMonitoringUrl && !!fallbackMonitoringUrl;
  const hasDashboardUrl = !!(baseMonitoringUrl || fallbackMonitoringUrl);

  const monitoringUrl: string = useMemo(() => {
    const urlToUse = baseMonitoringUrl || fallbackMonitoringUrl;
    if (!urlToUse || !authToken) return "";

    // No orgId on purpose: the token logs the user into their own Grafana org
    // (e.g. org-2). Forcing orgId=1 made Grafana look in an org the user can't access.
    const params = new URLSearchParams({
      from: "now-5m",
      to: "now",
      timezone: "browser",
      auth_token: authToken,
      // FIX: the working Grafana URL uses the project name here ("development"),
      // not the domain name ("admin_domain"). Domain stays only for the token request.
      "var-Tenant": selectedProject || domainName,
      "var-db_type": selectedDbType,
      theme: "light",
    });
    if (vmName) params.set("var-vm_name", vmName);
    if (host) params.set("var-host", host);
    if (instanceDomain) params.set("var-Instance_domain", instanceDomain);

    const sep = urlToUse.includes("?") ? "&" : "?";
    return `${urlToUse}${sep}${params.toString()}&kiosk`;
  }, [
    baseMonitoringUrl,
    fallbackMonitoringUrl,
    authToken,
    domainName,
    selectedProject,
    selectedDbType,
    vmName,
    host,
    instanceDomain,
  ]);

  // Show the loader whenever the URL changes, until the iframe fires onLoad
  useEffect(() => {
    setIframeLoading(!!monitoringUrl);
  }, [monitoringUrl]);

  const handleDbTypeChange = (event: any) => {
    setSelectedDbType(event.target.value);
  };

  const tokenLoading = hasDashboardUrl && !authToken && tokenStatus !== "failed";
  const tokenFailed = hasDashboardUrl && !authToken && tokenStatus === "failed";

  const renderEmptyState = (message: string) => (
    <ECPBox
      sx={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f5f5f5",
      }}
    >
      <ECPTypography sx={{ color: "#666" }}>{message}</ECPTypography>
    </ECPBox>
  );

  return (
    <ECPBox sx={{ width: "100%", display: "flex", flexDirection: "column" }}>
      {/* Select toolbar */}
      <ECPBox
        sx={{
          marginTop: "1rem",
          marginBottom: "0.5rem",
          borderColor: "divider",
          borderRadius: "8px",
          backgroundColor: "background.paper",
        }}
      >
        <ECPGrid container sx={{ alignItems: "center" }}>
          <ECPGrid size="auto">
            <ECPBox sx={{ width: "200px" }}>
              <ECPSelect
                label="Database Type"
                size="small"
                fullWidth
                value={selectedDbType}
                onChange={handleDbTypeChange}
                options={dbTypes.map((type) => ({
                  label: getDbLabel(type),
                  value: type,
                }))}
              />
            </ECPBox>
          </ECPGrid>
        </ECPGrid>
      </ECPBox>

      {usingFallback && (
        <ECPTypography sx={{ color: "#666", marginBottom: "0.5rem" }}>
          No {getDbLabel(selectedDbType)} dashboard is configured. Showing the default dashboard.
        </ECPTypography>
      )}

      {/* Dashboard */}
      <ECPBox sx={{ position: "relative", width: "100%", height: "calc(100vh - 230px)", minHeight: 500 }}>
        {!hasDashboardUrl &&
          renderEmptyState(`No monitoring dashboard is configured for ${getDbLabel(selectedDbType)}.`)}

        {tokenFailed &&
          renderEmptyState("Could not get access to the monitoring dashboard. Reload the page to try again.")}

        {monitoringUrl && (
          <iframe
            key={selectedDbType}
            title={`${getDbLabel(selectedDbType)} Monitoring`}
            src={monitoringUrl}
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-presentation"
            allowFullScreen
            width="100%"
            height="100%"
            style={{ border: 0, display: "block" }}
            onLoad={() => setIframeLoading(false)}
          />
        )}

        <ECPBackdrop
          open={iframeLoading || tokenLoading}
          sx={{ position: "absolute", zIndex: 1 }}
        />
      </ECPBox>
    </ECPBox>
  );
};

export default DatabaseMonitoring;