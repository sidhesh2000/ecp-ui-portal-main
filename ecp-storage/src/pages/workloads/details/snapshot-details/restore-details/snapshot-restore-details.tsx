import {
  DetailTabPanel,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
} from "ecp-design-system";

import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Utils } from "ecp-utils-lib";
import RestoreInstanceList from "./restore-instance-list";
import type { RootState } from "../../../../common/Types/commonTypes";
import { fetchRestoreDetails, setSliceSubTab } from "../../../../../slices/workload-restore-details-slice";

const SnapshotRestoreDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { snapshotid } = useParams();

  //selectors
  const snapshotRestoreDetailsStatus = useSelector(
    (state: RootState) =>
      state?.workLoadsRestoreReducer.status?.snapshotRestoreDetailsStatus
  );

  const snapshotRestoreDetails = useSelector(
    (state: RootState) =>
      state?.workLoadsRestoreReducer.items?.snapshotRestoreDetails?.data?.[0]
  );

  const subTabState = useSelector(
    (state: RootState) => state?.workLoadsRestoreReducer?.subTab
  );

  const [mainTab, setMainTab] = useState<number>(0);
  const [subTab, setSubTab] = useState<number>(subTabState);

  const handleMainTabChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMainTab(newValue);
  };

  const handleSubTabChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue))
  };


  const subTabConfig = [
    // --- DETAILS ---
    {
      id: "restore_details",
      label: Utils.translate("backup.snapshot.restore_details.restore_details"),
      render: () =>
        snapshotRestoreDetails?.restore_details ? (
          <DetailTabPanel
            rows={[
              ["Name", snapshotRestoreDetails?.restore_details?.name || "-"],
              [
                "Description",
                snapshotRestoreDetails?.restore_details?.description || "-",
              ],
              [
                "Restore Type",
                snapshotRestoreDetails?.restore_details?.restore_type || "-",
              ],
              [
                Utils.translate("common.status"),
                snapshotRestoreDetails?.restore_details?.status || "-",
              ],
              [
                "Timetaken",
                snapshotRestoreDetails?.restore_details?.timetaken || "-",
              ],
              ["Size", snapshotRestoreDetails?.restore_details?.size || "-"],
              [
                "Progress Message",
                snapshotRestoreDetails?.restore_details?.progress_message ||
                  "-",
              ],
              [
                "Progress",
                snapshotRestoreDetails?.restore_details?.progress || "-",
              ],
              ["Host", snapshotRestoreDetails?.restore_details?.host || "-"],
              [
                "Restore Options",
                snapshotRestoreDetails?.restore_details?.restore_options || "-",
              ],
            ]}
            columns={8}
          />
        ) : null,
    },
    {
      id: "instance_details",
      label: Utils.translate("backup.snapshot.restore_details.instance_details"),
      render: () =>
        snapshotRestoreDetails?.instance_details?.length > 1 ? (
          <RestoreInstanceList
            instanceList={snapshotRestoreDetails?.instance_details}
          />
        ) : null,
    },
    {
      id: "miscellaneous_details",
      label: Utils.translate("backup.snapshot.restore_details.miscellaneous_details"),
      render: () =>
        snapshotRestoreDetails?.miscellaneous_details ? (
          <DetailTabPanel
            rows={[
              [
                "Created At",
                snapshotRestoreDetails?.miscellaneous_details?.created_at ||
                  "-",
              ],
              [
                "Restored ID",
                snapshotRestoreDetails?.miscellaneous_details?.restored_id ||
                  "-",
              ],
              [
                "Snapshot ID",
                snapshotRestoreDetails?.miscellaneous_details?.snapshot_id ||
                  "-",
              ],
              [
                "Workload ID",
                snapshotRestoreDetails?.miscellaneous_details?.workload_id ||
                  "-",
              ],
            ]}
            columns={8}
          />
        ) : null,
    },
  ].filter(Boolean);

  const loadingStatus = snapshotRestoreDetailsStatus === "loading";


  const getSnapshotRestoreDetails = async () => {
    try {
      if (snapshotid) {
        dispatch(fetchRestoreDetails(snapshotid));
      }
    } catch (err) {
      console.error(err)
    }
  };

  useEffect(() => {
    if (snapshotRestoreDetailsStatus === "idle") {
      getSnapshotRestoreDetails();
    }
  }, [snapshotRestoreDetails, snapshotRestoreDetailsStatus, snapshotid]);


  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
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
        {value === index && (
          <ECPBox
            sx={{
              height: "100%",
              overflowY: "auto",
            }}
          >
            {children}
          </ECPBox>
        )}
      </ECPBox>
    );
  }
  return (
    <>
      {/* //Breadcrumb- to be moved to app.tsx*/}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid
            container
            size={10}
            columns={10}
            sx={{ justifyContent: "flex-start" }}
          >
            <ECPBreadcrumb
              pathname={`/backups/workloads/snapshot/${snapshotid}`}
              onNavigate={(path: any) => {
                navigate(path)}}
            />
          </ECPGrid>

          {/* divider */}
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
       <ECPBackdrop open={loadingStatus} />
      {/* details content */}
      <ECPGrid
        container
        size={12}
        sx={{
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
          size={2}
          sx={{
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
            onChange={handleMainTabChange}
            orientation="vertical"
            sx={{
              borderRight: 1,
              borderColor: "divider",
              height: "calc(100vh - 200px)",
            }}
          >
            <ECPDynamicTab
              key={0}
              label={Utils.translate("backup.overview.overview")}
              {...primaryTabProps(0)}
              sx={{alignItems:"start"}}
            />
          </ECPDynamicTabs>
        </ECPGrid>
        <ECPGrid
          size={10}
          container
          sx={{
            height: "calc(100vh - 205px)",
            backgroundColor: "#ffffff",
            paddingTop: {
              laptop: "16px",
              desktop: "16px",
              monitorL: "24px",
              monitorXL: "24px",
            },
          }}
        >
          {/* tab labels */}
          <ECPGrid size={2}>
            <ECPDynamicTabs
              value={subTab}
              onChange={handleSubTabChange}
              orientation="vertical"
              sx={{
                borderRight: 1,
                borderColor: "divider",
                height: "calc(100vh - 205px)",
              }}
            >
              {subTabConfig.map((tab: any,index) => (
                <ECPDynamicTab
                  key={tab.id}
                  label={tab.label}
                  {...primaryTabProps(index)}
                  sx={{alignItems:"start"}}
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>
          {/* tab content */}
          <ECPGrid size={10} sx={{height: "calc(100vh - 200px)"}}>
            {subTabConfig.map((tab: any,index) => (
              <TabPanel key={tab.id} value={subTab} index={index}>
                {tab.render()}
              </TabPanel>
            ))}
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default SnapshotRestoreDetails;
