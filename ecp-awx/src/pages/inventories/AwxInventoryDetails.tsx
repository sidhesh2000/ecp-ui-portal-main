// @ts-nocheck
import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  ECPAlert,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  ECPMuiIcon,
  ECPTable,
  DetailTabPanel,
  ECPBox,
  ECPSplitButtonV2,
  ECPSwitch,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import AddHostsFromInstancesModal from "../modals/AddHostsFromInstancesModal";
import { fetchAwxInventoryDetail } from "../../slices/awx-inventory-slice";
import {
  fetchAwxInventoryHosts,
  deleteAwxHost,
  patchAwxHost,
  resetSourceHostStatus,
} from "../../slices/awx-source-host-slice";

function TabPanel(props: any) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`awx-tabpanel-${index}`}
      aria-labelledby={`awx-tab-${index}`}
      style={{ height: "100%", width: "100%" }}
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
    id: `awx-tab-${index}`,
    "aria-controls": `awx-tabpanel-${index}`,
  };
}

// "2026-11-19T11:11:19.483296Z" -> local date + time, "-" when missing/invalid
const formatDateTime = (iso?: string | null) => {
  if (!iso) return "-";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString();
};

export default function AwxInventoryDetails() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const inventoryId = id;

  type RootState = ReturnType<typeof store.getState>;

  const inventory = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.items?.selectedInventory
  );
  const hosts = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.items?.hostsList || []
  );

  const inventoryLoading = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.inventoryDetailStatus === "loading"
  );
  const inventoryDetailStatus = useSelector(
    (state: RootState) => state?.awxInventoryReducer?.status?.inventoryDetailStatus
  );
  const hostsLoading = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.status?.hostsListStatus === "loading"
  );
  const hostsListStatus = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.status?.hostsListStatus
  );
  const deleteHostStatus = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.status?.deleteHostStatus === "loading"
  );
  const patchHostStatus = useSelector(
    (state: RootState) => state?.awxSourceHostReducer?.status?.patchHostStatus === "loading"
  );

  const invError = useSelector((state: RootState) => state?.awxInventoryReducer?.error);
  const sourceHostError = useSelector((state: RootState) => state?.awxSourceHostReducer?.error);

  const [loadingOperation, setLoadingOperation] = useState<string>("");
  const [mainTab, setMainTab] = useState<number>(0);
  const [subTab, setSubTab] = useState<number>(0);

  const [alert, setAlert] = useState<{ message: string; type: "success" | "error" | "info" | undefined }>({
    message: "",
    type: undefined,
  });

  const [openAddHostsFromInstances, setOpenAddHostsFromInstances] = useState<boolean>(false);
  const [deletingHostId, setDeletingHostId] = useState<number | null>(null);
  const [confirmDeleteText, setConfirmDeleteText] = useState<string>("");
  const [editingHost, setEditingHost] = useState<any>(null);
  const [editIp, setEditIp] = useState<string>("");
  const [editEnabled, setEditEnabled] = useState<boolean>(true);

  const showAlert = (message: string, type: "success" | "error" | "info" = "info") => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: "", type: undefined }), 6000);
  };

  useEffect(() => {
    if (invError) {
      showAlert(typeof invError === "string" ? invError : JSON.stringify(invError), "error");
    }
  }, [invError]);

  useEffect(() => {
    if (sourceHostError) {
      showAlert(typeof sourceHostError === "string" ? sourceHostError : JSON.stringify(sourceHostError), "error");
    }
  }, [sourceHostError]);

  const loadData = () => {
    if (!inventoryId) return;
    dispatch(fetchAwxInventoryDetail(inventoryId));
    dispatch(fetchAwxInventoryHosts({ inventoryId }));
  };

  useEffect(() => {
    loadData();
  }, [dispatch, inventoryId]);

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const mainTabs = ["OVERVIEW", `DISCOVERED HOSTS (${hosts.length})`];

  const handleDeleteHost = async () => {
    if (!deletingHostId || confirmDeleteText !== "DELETE") return;
    try {
      const res = await dispatch(deleteAwxHost({ inventoryId, hostId: deletingHostId }));
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to delete host";
        throw new Error(errorMsg);
      }
      showAlert("Host deleted successfully", "success");
      setDeletingHostId(null);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to delete host", "error");
    } finally {
      dispatch(resetSourceHostStatus());
    }
  };

  const handleEditHost = (host: any) => {
    setEditingHost(host);
    setEditIp(host.ip_address || "");
    setEditEnabled(host.enabled !== false);
  };

  const handleSaveHostEdit = async () => {
    if (!editingHost) return;
    try {
      const res = await dispatch(
        patchAwxHost({
          inventoryId,
          hostId: editingHost.id,
          payload: { enabled: editEnabled, ip_address: editIp },
        })
      );
      if (res?.error) {
        const errorMsg = typeof res.payload === "string" ? res.payload : res.payload?.message || res.error?.message || "Failed to update host";
        throw new Error(errorMsg);
      }
      showAlert("Host updated successfully", "success");
      setEditingHost(null);
      loadData();
    } catch (err: any) {
      showAlert(err?.message || "Failed to update host", "error");
    } finally {
      dispatch(resetSourceHostStatus());
    }
  };

  const overviewRows = [
    ["Inventory Name", inventory?.name || "-"],
    ["Inventory ID", String(inventory?.id || inventoryId || "-")],
    ["IAC Name", inventory?.awx_name || "-"],
    ["Organization", inventory?.organization_name || "-"],
    ["Description", inventory?.description || "-"],
    ["Total Hosts", String(inventory?.total_hosts ?? hosts.length ?? 0)],
    ["Created", formatDateTime(inventory?.created)],
    ["Modified", formatDateTime(inventory?.modified)],
  ];

  // Sub tabs shown under the OVERVIEW main tab
  const subTabConfig = [
    {
      label: "DETAILS",
      render: () => (
        <ECPGrid sx={{ paddingLeft: "16px", paddingRight: "16px" }}>
          <ECPGrid container justifyContent="flex-end" sx={{ mb: 1, pr: 2 }}>
            <ECPMuiIcon
              iconName="Refresh"
              onClick={loadData}
              sx={{ cursor: "pointer", color: "#6B6B6B" }}
            />
          </ECPGrid>
          <DetailTabPanel rows={overviewRows} columns={8} />
        </ECPGrid>
      ),
    },
  ];

  // Hosts Table Columns (match the ECP inventory hosts API response)
  const hostsColumns = [
    { id: "display_name", label: "Instance Name", type: "text", disablePadding: false },
    { id: "host_name", label: "Host Name", type: "text", disablePadding: false },
    { id: "ip", label: "IP Address", type: "text", disablePadding: false },
    { id: "instance_id", label: "Instance ID", type: "text", disablePadding: false },
    { id: "status", label: "Status", type: "text", disablePadding: false },
    { id: "created", label: "Created", type: "text", disablePadding: false },
    { id: "modified", label: "Updated", type: "text", disablePadding: false },
    { id: "actionButton", label: "Actions", type: "actionButton", disablePadding: false },
  ];

  const hostsWithFormattedData = Array.isArray(hosts)
    ? hosts.map((host) => ({
        id: host.id,
        display_name: host.display_name || host.name || "-",
        host_name: host.name || "-",
        ip: host.ip_address || "-",
        instance_id: host.instance_id || "-",
        status: host.enabled ? "Enabled" : "Disabled",
        created: formatDateTime(host.created),
        modified: formatDateTime(host.modified),
        actionButton: (
          <ECPSplitButtonV2
            label="Edit"
            actions={[
              {
                id: "delete",
                label: "Delete",
                itemListColor: "#D81C35",
                onClick: () => {
                  setDeletingHostId(host.id);
                  setConfirmDeleteText("");
                },
              },
            ]}
            labelColor="black"
            onMainBtnClick={() => handleEditHost(host)}
          />
        ),
      }))
    : [];

  const isGlobalLoading = inventoryLoading || hostsLoading || deleteHostStatus === "loading" || patchHostStatus === "loading";

  return (
    <>
      {alert.message && (
        <ECPGrid size={12} sx={{ p: 2 }}>
          <ECPAlert severity={alert.type || "info"} message={alert.message} showCloseButton={false} />
        </ECPGrid>
      )}

      <ECPBackdrop open={isGlobalLoading} />

      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/IAC/inventories/${inventory?.name || "details"}`}
              onNavigate={() => navigate("/iac/inventories")}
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
          width: { laptop: "calc(100% + 16px)", desktop: "calc(100% + 24px)", monitorL: "calc(100% + 24px)", monitorXL: "calc(100% + 32px)" },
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
              boxShadow: "2px 0 4px rgba(0,0,0,0.1)",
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
            {/* OVERVIEW: sub tabs + content */}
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

            {/* Discovered Hosts Tab */}
            <TabPanel value={mainTab} index={1}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPGrid container justifyContent="flex-end" sx={{ mb: 2 }}>
                  <ECPButton
                    label="Add Hosts"
                    iconName="Add"
                    variant="contained"
                    sx={{
                      fontSize: "0.8rem",
                      background: "#0081A7",
                      gap: "0.5rem",
                      color: "white",
                      padding: "6px 24px",
                      borderRadius: "4px",
                      "&:hover": { background: "#006b87" },
                    }}
                    onClick={() => setOpenAddHostsFromInstances(true)}
                  />
                </ECPGrid>
                <ECPTable
                  columns={hostsColumns}
                  rows={hostsWithFormattedData}
                  showRefreshButton
                  doRefresh={loadData}
                  showActionButton={false}
                  pageNumber={1}
                  perPage={10}
                  totalItem={hostsWithFormattedData.length}
                  pageSize={Utils?.constants?.pageSize}
                />
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Add Hosts from Instances Modal */}
      <AddHostsFromInstancesModal
        open={openAddHostsFromInstances}
        inventoryId={inventoryId}
        onClose={() => setOpenAddHostsFromInstances(false)}
        onSuccess={() => {
          showAlert("Hosts added successfully", "success");
          loadData();
        }}
      />

      {/* Delete Host Confirmation Dialog */}
      {deletingHostId && (
        <ECPDialog
          open={Boolean(deletingHostId)}
          title="Delete Host"
          onClose={() => setDeletingHostId(null)}
          body={
            <ECPBox sx={{ p: 2 }}>
              <ECPTypography sx={{ mb: 2, fontSize: "14px" }}>
                Are you sure you want to delete this host? This action cannot be undone.
              </ECPTypography>
              <ECPTypography sx={{ mb: 1, fontSize: "13px", color: "#666" }}>
                Type <b>DELETE</b> to confirm deletion:
              </ECPTypography>
              <ECPTextField
                fullWidth
                size="small"
                value={confirmDeleteText}
                onChange={(e: any) => setConfirmDeleteText(e.target.value)}
                placeholder="Type DELETE"
              />
              <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
                <ECPButton
                  variant="outlined"
                  label="CANCEL"
                  onClick={() => setDeletingHostId(null)}
                />
                <ECPButton
                  variant="contained"
                  label={deleteHostStatus === "loading" ? "DELETING..." : "DELETE"}
                  disabled={confirmDeleteText !== "DELETE" || deleteHostStatus === "loading"}
                  sx={{
                    backgroundColor: "#D81C35",
                    color: "#fff",
                    "&:hover": { backgroundColor: "#b31327" },
                  }}
                  onClick={handleDeleteHost}
                />
              </ECPBox>
            </ECPBox>
          }
        />
      )}

      {/* Edit Host Dialog */}
      {editingHost && (
        <ECPDialog
          sx={{
            "& .MuiDialog-paper": {
              width: "min(760px, 92vw)",
              maxWidth: "92vw",
              maxHeight: "70vh",
              borderRadius: "12px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            },
          }}
          open={Boolean(editingHost)}
          title="Edit Host"
          onClose={() => setEditingHost(null)}
          body={
            <ECPBox sx={{ p: 2 }}>
              <ECPGrid container spacing={2}>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="Instance Name"
                    placeholder="Instance name"
                    variant="outlined"
                    size="small"
                    fullWidth
                    disabled
                    value={editingHost.display_name || editingHost.name}
                  />
                </ECPGrid>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="Host Name"
                    placeholder="Host name"
                    variant="outlined"
                    size="small"
                    fullWidth
                    disabled
                    value={editingHost.name}
                  />
                </ECPGrid>
                <ECPGrid size={12}>
                  <ECPTextField
                    label="IP Address"
                    placeholder="Enter IP address"
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={editIp}
                    onChange={(e: any) => setEditIp(e.target.value)}
                  />
                </ECPGrid>
                <ECPGrid size={12}>
                  <ECPBox
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      border: "1px solid rgba(0, 0, 0, 0.23)",
                      borderRadius: "4px",
                      px: 2,
                      py: 1,
                      minHeight: "56px",
                    }}
                  >
                    <ECPBox sx={{ display: "flex", flexDirection: "column" }}>
                      <ECPTypography sx={{ fontSize: "14px", fontWeight: 600, color: "#212121" }}>
                        Enabled
                      </ECPTypography>
                      <ECPTypography sx={{ fontSize: "12px", color: "#6B6B6B" }}>
                        {editEnabled
                          ? "Host is online and available to run jobs"
                          : "Host is disabled and will be skipped by jobs"}
                      </ECPTypography>
                    </ECPBox>
                    <ECPSwitch
                      checked={editEnabled}
                      onChange={(_e: any, checked: boolean) => setEditEnabled(checked)}
                    />
                  </ECPBox>
                </ECPGrid>
              </ECPGrid>
              <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
                <ECPButton
                  variant="outlined"
                  label="CANCEL"
                  onClick={() => setEditingHost(null)}
                />
                <ECPButton
                  variant="contained"
                  label={patchHostStatus === "loading" ? "SAVING..." : "SAVE"}
                  disabled={patchHostStatus === "loading"}
                  sx={{
                    backgroundColor: "#0081A7",
                    color: "#fff",
                    "&:hover": { backgroundColor: "#006b87" },
                  }}
                  onClick={handleSaveHostEdit}
                />
              </ECPBox>
            </ECPBox>
          }
        />
      )}
    </>
  );
}