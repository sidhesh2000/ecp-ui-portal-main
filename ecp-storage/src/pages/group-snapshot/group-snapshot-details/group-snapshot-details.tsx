
import { useEffect, useState } from "react";
import { Box, Tabs, Tab, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { ECPBreadcrumb, ECPGrid, ECPBackdrop, ECPDivider , DetailTabPanel} from "ecp-design-system";
import {
  fetchGroupSnapshotDetails,
  // resetGroupSnapshotDetails,
  setSliceMainTab, setSliceSubTab
} from "../../../slices/group-snapshot-slice";

import { Utils } from "ecp-utils-lib";
import "./group-snapshot-details.scss";

type RootState = ReturnType<typeof store.getState>;

type SnapshotVolumes = {
  id: string;
  name: string;
}

type GroupSnapshotResponse = {
  id: string;    
  name: string;
  description: string;
  status: string;
  group: string;
  group_type: string;
  created: string;
  snapshot_volume_type: string;
  snapshot_volumes: SnapshotVolumes[];
};

const GroupSnapshotDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const snapshotId = id ?? "";

  const snapshotDetailsData = useSelector(
    (state: RootState) => state.groupSnapshotReducer?.details?.data
  );
  const snapshotStatus = useSelector(
    (state: RootState) => state.groupSnapshotReducer?.detailsStatus
  );
  const mainTabState = useSelector(
      (state: RootState) => state?.groupSnapshotReducer?.mainTab
    );
     const subTabState = useSelector(
      (state: RootState) => state?.groupSnapshotReducer?.subTab
     );
  const [groupSnapshotDetails, setGroupSnapshotDetails] = useState<GroupSnapshotResponse>();
  const [loadingOperation, setLoadingOperation] = useState<string>(''); // Track specific operations
  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(subTabState);

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

    useEffect(() => {
      if (snapshotStatus === 'idle') {
        setLoadingOperation('Loading...');
        dispatch(fetchGroupSnapshotDetails(snapshotId));
      }
      else if (snapshotStatus === 'succeeded') {
        setLoadingOperation(''); // Clear loading operation 
        setGroupSnapshotDetails(snapshotDetailsData);
      }
  }, [snapshotId, snapshotStatus, snapshotStatus, dispatch]);

  /** RESET ON UNMOUNT **/
  // useEffect(() => {
  //   return () => {
  //     dispatch(resetGroupSnapshotDetails());
  //   };
  // }, [dispatch]);

  if (snapshotStatus === "failed") {
    return (
      <Typography color="error">
        {Utils.translate(
          "storage.volumeSnapNoData.VolumeSnapshotLoadErrorDetails"
        )}
      </Typography>
    );
  }

  /** JSON METADATA PARSER 
  function safeParseJSON(data: unknown): Record<string, unknown> | string {
    if (
      data === null ||
      data === undefined ||
      (typeof data === "string" && data.trim().toLowerCase() === "none")
    ) {
      return "None";
    }

    if (typeof data === "object") return data as Record<string, unknown>;
    if (typeof data !== "string") return {};

    try {
      return JSON.parse(data);
    } catch {
      try {
        const fixed = data
          .replace(/'/g, '"')
          .replace(/,\s*}/g, "}")
          .replace(/,\s*]/g, "]");
        return JSON.parse(fixed);
      } catch (err2) {
        console.warn("Invalid metadata JSON:", data, err2);
        return {};
      }
    }
  }**/

  //const snapshotVolumesObj = safeParseJSON(snapshotDetail?.snapshot_volumes);

  /** TAB PANEL **/
  const TabPanel = ({ children, value, index }: any) => (
    <div className="tabpanelContainer" role="tabpanel" hidden={value !== index}>
      {value === index && <Box className="tab-panel-box">{children}</Box>}
    </div>
  );

  const mainTabs = [Utils.translate("compute.overview.overview")];
  // const subTabs = [
  //   "DETAILS",
  //   "SNAPSHOT VOLUME TYPES",
  //   "VOLUME TYPES",
  // ];

  const handleMainChange = (_: any, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceMainTab(newValue));
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_: any, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  const subTabConfig = [
    // --- DETAILS ---
    {
      label: Utils.translate('compute.overview.details'),
      render: () => (
        <DetailTabPanel
          rows={[
            [Utils.translate('compute.overview.name'), groupSnapshotDetails?.name],
            [Utils.translate('compute.overview.id'), groupSnapshotDetails?.id],
            [Utils.translate('common.status'), groupSnapshotDetails?.status],
            ['Group', groupSnapshotDetails?.group],
            ['Group Type', groupSnapshotDetails?.group_type],
            ['Created', groupSnapshotDetails?.created]
          ]}
          columns={8}
        />
      )
    },

    // --- SNAPSHOT VOLUME TYPES ---

    {
      label: 'SNAPSHOT VOLUME TYPES',
      render: () => groupSnapshotDetails?.snapshot_volume_type ? (
        <DetailTabPanel
          rows={[
            [groupSnapshotDetails?.snapshot_volume_type as string, '']
          ]}
          columns={8}
        />
      ): (
          <Typography className="noDataAvailableTypography">{'No Snapshot Volume Types found'}</Typography>
        )
    },

    // --- VOLUME ---

    {
      label: 'VOLUMES',
      render: () => 
        {
          if (Array.isArray(groupSnapshotDetails?.snapshot_volumes) && groupSnapshotDetails?.snapshot_volumes.length > 0) {
          return (
            <DetailTabPanel
              rows={groupSnapshotDetails?.snapshot_volumes.map((volume: any) => [
                volume?.name || '-',
                ''
              ])}
              columns={8}
            />
          );
        }
        else {
          return (<Typography className="noDataAvailableTypography">{'No Volumes found'}</Typography>)
        }
     }
  }

  ]
  return (
    <>
      <ECPBackdrop
          statusText={'Loading...'}
          open={snapshotStatus === 'loading' || loadingOperation !== '' ? true : false}
        />
      
      <ECPGrid size={12}>
          <ECPGrid container size={12} columns={12}
            sx={{ justifyContent: "flex-start" }}>

            <ECPBreadcrumb
              pathname={`/storage/alpha-block-storage/group-snapshot/${groupSnapshotDetails?.name || "Group Snapshot Details"}`}
              onNavigate={(path: any) => navigate(path)} />
          </ECPGrid>

          {/* divider */}
          <ECPGrid size={12} >
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
      </ECPGrid>
      <ECPGrid size={12} sx={{
        alignItems: "stretch", backgroundColor: "#f5f5f5",
        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
        marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
        height: "calc(100vh - 205px)",
        overflow: "hidden",
        fontFamily: "poppins"
      }}>
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>

          <ECPGrid size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
            }}>
            <Tabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <Tab key={index} label={label} {...primaryTabProps(index)} sx={{
                  justifyContent: "flex-start",
                  alignItems: "stretch",
                  marginBottom: "4px",
                  borderRadius: "4px 0 0 4px",
                  textTransform: "none",
                  textAlign: "left",
                }} />
              ))}
            </Tabs>
          </ECPGrid>
          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
              <TabPanel value={mainTab} index={0}>
                  {snapshotDetailsData && (
                    <ECPGrid container columns={10} sx={{
                      alignItems: "stretch", height: "100%", font: "poppins"
                    }}>

                      <ECPGrid size={2} sx={{
                        borderRight: 1, height: "100%",
                        borderColor: "divider", paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                      }}>
                        <Tabs value={subTab} onChange={handleSubChange} orientation="vertical"
                          sx={{
                            height: "100%",
                            alignItems: "space-around",
                          }}
                        >
                          {subTabConfig.map((tab: any, index) => (
                            <Tab key={index} label={tab.label}
                              sx={{
                                alignItems: "stretch",
                                justifyContent: "flex-start",
                                marginBottom: "4px",
                                borderRadius: "4px 0 0 4px",
                                textTransform: "none",
                                textAlign: "left"
                              }}
                            />
                          ))}
                        </Tabs>

                      </ECPGrid>


                      <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                        {subTabConfig.map((tab: any, index) => (
                          <TabPanel value={subTab} index={index} key={index} >
                            {tab.render()}
                          </TabPanel>
                        ))}
                      </ECPGrid>

                    </ECPGrid>
                  )}

              </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
 
    </>
  );
};

export default GroupSnapshotDetails;
