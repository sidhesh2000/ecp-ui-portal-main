import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  ECPBox,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  DetailTabPanel,  
} from "ecp-design-system";
import { Utils } from "ecp-utils-lib";
import { store } from "ecp-store/store";
import {
  fetchWorkLoadDetails,
  setSliceMainTab,
  setSliceSubTab,
} from "../../../slices/workloads-details-slice";
import WorkloadSnapshots from "./snapshot/snapshot-list";
import WorkloadInstanceList from "./workload-instance-list";
import FileSearch from "./file-search/file-search";



const WorkloadsOverviewDetails = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id: workloadId } = useParams<{ id: any }>();

  // Get load balancer list from store
  type RootState = ReturnType<typeof store.getState>;
  const workLoadsDetails = useSelector(
    (state: RootState) => state?.workLoadsDetailsReducer?.items?.data
  );
  const workLoadsStatus = useSelector(
    (state: RootState) => state?.workLoadsDetailsReducer?.status
  );

  const mainTabState = useSelector(
    (state: RootState) => state?.workLoadsDetailsReducer?.mainTab
  );
  const subTabState = useSelector(
    (state: RootState) => state?.workLoadsDetailsReducer?.subTab
  );
  
  
const [currentItem, setCurrentItem] = useState<any>();

  
  
useEffect(() => {
    if (workLoadsStatus === "idle" && workloadId) {
      dispatch(fetchWorkLoadDetails(workloadId));
    }
    if (workLoadsStatus === "succeeded" && workLoadsDetails) {
      setCurrentItem(workLoadsDetails);
    }
  }, [workLoadsStatus, workLoadsDetails, workloadId, dispatch]);



  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(subTabState);

 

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
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  const mainTabs = [
    Utils.translate("backup.overview.overview"),
    Utils.translate("backup.overview.snapshot"),
    Utils.translate("backup.overview.fileSearch"),
  ];

  const subTabConfig = [
    // --- WORKLOADDETAILS ---
    {
      label: Utils.translate("backup.overview.workloadDetails"),
      render: () => (
        <DetailTabPanel
          rows={[
            ["Name", currentItem?.name],
            ["Description", currentItem?.description],
            ["Availability Zone", currentItem?.availablity_zone || "-"],
          ]}
          columns={8}
        />
      ),
    },

    // --- INSTANCE DETAILS ---
    {
      label: Utils.translate("backup.overview.instanceDetails"),
      render: () => (
        <WorkloadInstanceList instanceList={currentItem?.instance_details}/>
      ),
    },

    // --- SNAPSHOT DETAILS ---
    {
      label: Utils.translate("backup.overview.snapshotDetails"),
      render: () => (
        <DetailTabPanel
          rows={[
            ["Scheduler enabled", currentItem?.scheduler_enabled],
            ["Start date", currentItem?.start_date],
            ["Start time", currentItem?.start_time || "-"],
            ["End Date", currentItem?.end_date || "-"],
            ["Repeat every", currentItem?.repeat_every || "-"],
            [
              "Next snapshot runs at",
              currentItem?.next_snapshot_runs_at || "-",
            ],
          ]}
          columns={8}
        />
      ),
    },

    // --- RETENTION POLICY ---
    {
      label: Utils.translate("backup.overview.retentionPolicy"),
      render: () => (
        <DetailTabPanel
          rows={[
            [
              "Number of days to retainSnapshots",
              Number(currentItem?.number_of_days_to_retain_snapshots),
            ],
            ["Full backup interval", currentItem?.full_backup_interval],
          ]}
          columns={8}
        />
      ),
    },

    // --- MISCELLANEOUS ---
    {
      label: Utils.translate("backup.overview.miscellaneous"),
      render: () => (
        <DetailTabPanel
          rows={[
            ["Full backup interval", currentItem?.full_backup_interval],
            ["Created at", currentItem?.created_at],
            ["Last updated at", currentItem?.last_updated_at || "-"],
            ["Workload ID", currentItem?.workload_id || "-"],
            ["Workload Type", currentItem?.workload_type || "-"],
            ["Workload Policy", currentItem?.workload_policy || "-"],
            ["Project ID", currentItem?.project_id || "-"],
            ["User ID", currentItem?.user_id || "-"],
          ]}
          columns={8}
        />
      ),
    },
  ].filter(Boolean);

  return (
    <>
      <ECPGrid
        size={12}
        container
        alignItems="center"
        justifyContent="space-between"
      >
        <ECPGrid size={10}>
            <ECPBreadcrumb
              pathname={`/backups/workloads/${currentItem?.name}`}
              onNavigate={(path: any) => navigate(path)}
            />
        </ECPGrid>
        <ECPGrid size={12}>
          <ECPDivider variant="fullWidth" />
        </ECPGrid>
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
              {currentItem && (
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
                      height: "calc(100vh - 204px)",
                      overflow: "auto",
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
              <WorkloadSnapshots instanceId={workloadId}/>
              </TabPanel>
            <TabPanel value={mainTab} index={2}>
              <FileSearch workloadId={workloadId}/>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default WorkloadsOverviewDetails;
