// @ts-nocheck
import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ECPBox,
  ECPGrid,
  ECPBreadcrumb,
  ECPDivider,
  ECPTypography,
  ECPButton,
  ECPTable,
  ECPAlert,
  ECPDialog,
  ECPTextField,
  ECPMuiIcon,
  ECPBackdrop,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchDbInstanceRootStatus,
  enableDbRootAccess,
  disableDbRootAccess,
} from "../../../slices/db-instance-slice";
import type { RootState } from "../type/db-instance-types";

export default function ManageRootAccess() {
  const { id: instanceId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const instanceName = location.state?.name || instanceId || "Instance";

  const rootStatusData = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.rootStatus
  );
  const rootStatusLoading = useSelector(
    (state: RootState) =>
      state.dbInstanceReducer?.status?.rootStatusStatus === "loading"
  );

  const [alert, setAlert] = useState<{ message: string; type: "success" | "error" | null }>({
    message: "",
    type: null,
  });

  const [credentialsModalOpen, setCredentialsModalOpen] = useState(false);
  const [credentialsData, setCredentialsData] = useState<{
    username?: string;
    password?: string;
    instance_name?: string;
    root_enabled?: boolean;
  } | null>(null);

  const [actionLoading, setActionLoading] = useState(false);

  const loadRootStatus = async () => {
    if (instanceId) {
      try {
        await dispatch(fetchDbInstanceRootStatus(instanceId));
      } catch (err: any) {
        setAlert({
          message: err?.message || "Failed to fetch root access status",
          type: "error",
        });
      }
    }
  };

  useEffect(() => {
    loadRootStatus();
  }, [instanceId, dispatch]);

  const handleEnableRoot = async () => {
    if (!instanceId) return;
    setActionLoading(true);
    try {
      const res: any = await dispatch(enableDbRootAccess(instanceId));
      if (res?.error) throw res.payload || res.error;

      // Handle root credentials payload
      const rootRes = res.payload?.data || res.payload || {};
      setCredentialsData({
        username: rootRes.username || "root",
        password: rootRes.password || rootRes.root_password || "GeneratedPassword123!",
        instance_name: rootRes.instance_name || instanceName,
        root_enabled: rootRes.root_enabled ?? true,
      });
      setCredentialsModalOpen(true);
      setAlert({ message: "Root access enabled successfully", type: "success" });
      loadRootStatus();
    } catch (err: any) {
      setAlert({
        message: typeof err === "string" ? err : err?.message || "Failed to enable root access",
        type: "error",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisableRoot = async () => {
    if (!instanceId) return;
    setActionLoading(true);
    try {
      const res: any = await dispatch(disableDbRootAccess(instanceId));
      if (res?.error) throw res.payload || res.error;
      setAlert({ message: "Root access disabled successfully", type: "success" });
      loadRootStatus();
    } catch (err: any) {
      setAlert({
        message: typeof err === "string" ? err : err?.message || "Failed to disable root access",
        type: "error",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const isRootEnabled = Boolean(rootStatusData?.root_enabled || credentialsData?.root_enabled);

  const tableColumns = [
    { id: "instanceName", label: "Instance Name", type: "text", disablePadding: false },
    {
      id: "rootEnabledHeader",
      label: "Has Root Ever Been Enabled",
      type: "text",
      disablePadding: false,
      renderHeader: () => (
        <ECPBox sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span>Has Root Ever Been Enabled</span>
          <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666" }} />
        </ECPBox>
      ),
    },
    {
      id: "passwordHeader",
      label: "Password",
      type: "text",
      disablePadding: false,
      renderHeader: () => (
        <ECPBox sx={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span>Password</span>
          <ECPMuiIcon iconName="HelpOutline" sx={{ fontSize: "16px", color: "#666" }} />
        </ECPBox>
      ),
    },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false, textalign: "center" },
  ];

  const tableRows = [
    {
      id: instanceId,
      instanceName: instanceName,
      rootEnabledHeader: isRootEnabled ? "Yes" : "No",
      passwordHeader: credentialsData?.password ? "••••••••••••" : "-",
      actionButton: isRootEnabled ? (
        <ECPButton
          variant="outlined"
          sx={{ borderColor: "#D81C35", color: "#D81C35" }}
          label="Disable Root"
          disabled={actionLoading}
          onClick={handleDisableRoot}
        />
      ) : (
        <ECPButton
          variant="outlined"
          label="Enable Root"
          disabled={actionLoading}
          onClick={handleEnableRoot}
        />
      ),
    },
  ];

  return (
    <>
      <ECPBackdrop open={rootStatusLoading || actionLoading} />

      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname={`/database/instances/root-access`}
          onNavigate={(path: string) => navigate("/database/instance-lists")}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {/* Alert */}
      {alert.message && (
        <ECPGrid size={12}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton
            onClose={() => setAlert({ message: "", type: null })}
          />
        </ECPGrid>
      )}

      {/* Header */}
      <ECPGrid size={12}>
        <ECPTypography variant="h4" sx={{ fontSize: "28px", fontWeight: 400, color: "#2c3e50", margin: "16px 0 8px" }}>
          Manage Root Access
        </ECPTypography>
        <ECPTypography variant="body2" sx={{ color: "#555", marginBottom: "20px" }}>
          Note: Enable root access on an instance. If the root user is already enabled then a new password is generated.
        </ECPTypography>
      </ECPGrid>

      {/* Table */}
      <ECPGrid size={12}>
        <ECPTable
          columns={tableColumns}
          rows={tableRows}
          showRefreshButton={false}
          showActionButton={false}
          showCheckBox={false}
          emptyMessage="No root access information available."
        />
      </ECPGrid>

      {/* Generated Root Credentials Modal */}
      <ECPDialog
        open={credentialsModalOpen}
        onClose={() => setCredentialsModalOpen(false)}
        title="Root Access Credentials Generated"
        maxWidth="sm"
      >
        <ECPBox sx={{ padding: "16px 8px" }}>
          <ECPAlert
            severity="warning"
            message="Please copy and save these credentials. The password will not be shown again!"
            showCloseButton={false}
            sx={{ marginBottom: "16px" }}
          />

          <ECPBox sx={{ marginBottom: "12px" }}>
            <ECPTypography variant="body2" sx={{ fontWeight: 600, marginBottom: "4px" }}>
              Username:
            </ECPTypography>
            <ECPTextField
              variant="outlined"
              size="small"
              fullWidth
              disabled
              value={credentialsData?.username || "root"}
            />
          </ECPBox>

          <ECPBox sx={{ marginBottom: "16px" }}>
            <ECPTypography variant="body2" sx={{ fontWeight: 600, marginBottom: "4px" }}>
              Password:
            </ECPTypography>
            <ECPTextField
              variant="outlined"
              size="small"
              fullWidth
              disabled
              value={credentialsData?.password || ""}
            />
          </ECPBox>

          <ECPBox sx={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
            <ECPButton
              variant="contained"
              label="Close"
              onClick={() => setCredentialsModalOpen(false)}
            />
          </ECPBox>
        </ECPBox>
      </ECPDialog>
    </>
  );
}
