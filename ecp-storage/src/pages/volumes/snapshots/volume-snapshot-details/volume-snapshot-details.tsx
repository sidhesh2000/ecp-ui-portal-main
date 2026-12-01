import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { DetailTabPanel, ECPBackdrop, ECPBreadcrumb, ECPDivider, ECPDynamicTab, ECPDynamicTabs, ECPGrid } from "ecp-design-system";
import { fetchVolumeSnapshotDetails, 
  // resetVolumeSnapshotDetails ,
  setSliceSubTab
} from "../../../../slices/volume-snapshot-slice";
import "./volume-snapshot-details.scss";

import { Utils } from "ecp-utils-lib";

type InstDetailsResponse ={
  created : string;
description: string;
group_snapshot_id: string;
group_snapshot_name: string;
id :string;
metadata: string;
name: string;
project_id: string;
size: string;
status: string;
volume_id: string;
volume_name:string;
}
type RootState = ReturnType<typeof store.getState>;

const VolumeSnapshotDetails = () => {
  const { id:snapshotId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const snapshotDetailsData = useSelector((state: RootState) => state.volumeSnapshotReducer?.details?.data);
  const snapshotStatus = useSelector((state: RootState) => state.volumeSnapshotReducer.status.volSnapShotDetailsStatus);
  
   const subTabState = useSelector(
    (state: RootState) => state?.volumeSnapshotReducer?.subTab
   );

     //permission-checklist
    const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
    const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='cinder');
    const permissionList= volumePermissionList ? volumePermissionList : userPermissionData;
    
    const isVolumMetadataTab=permissionList?.allowed_rules_grouped?.volume?.includes("get_snapshot_metadata");

  const [snapshotDetail, setSnapshotDetail] = useState<InstDetailsResponse>();

  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(subTabState);

  useEffect(() => {
    if (snapshotStatus === "idle" && snapshotId) {
      dispatch(fetchVolumeSnapshotDetails(snapshotId));
    } else if (snapshotStatus === "succeeded" && snapshotDetailsData) {
      setSnapshotDetail(snapshotDetailsData);
    }
  }, [snapshotStatus, snapshotDetailsData, snapshotId, dispatch]);

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetVolumeSnapshotDetails());
  //   };
  // }, [dispatch]);

  if (snapshotStatus === "failed") {
    return <Typography color="error">{Utils.translate('storage.volumeSnapNoData.VolumeSnapshotLoadErrorDetails')}</Typography>;
  }


  // Metadata Field display formatting
  // function safeParseJSON(data: unknown): Record<string, unknown> | string {
  //   if (
  //     data === null ||
  //     data === undefined ||
  //     (typeof data === "string" && data.trim().toLowerCase() === "none")
  //   ) {
  //     return "None";
  //   }

  //   if (typeof data === "object") return data as Record<string, unknown>;

  //   if (typeof data !== "string") return {};

  //   try {
  //     return JSON.parse(data);
  //   } catch {
  //     try {
  //       const fixed = data
  //         .replace(/'/g, '"')
  //         .replace(/,\s*}/g, "}")
  //         .replace(/,\s*]/g, "]");
  //       return JSON.parse(fixed);
  //     } catch (err2) {
  //       console.warn("Invalid metadata JSON:", data, err2);
  //       return {};
  //     }
  //   }
  // }


  // const metadataObj = safeParseJSON(snapshotDetail?.metadata);

  // const TabPanel = ({ children, value, index }: any) => (
  //   <div role="tabpanel" hidden={value !== index}>
  //     {value === index && <Box className="tab-panel-box">{children}</Box>}
  //   </div>
  // );

  // const mainTabs = [Utils.translate('compute.overview.overview')];
  // const subTabs = [Utils.translate('storage.volumeSnapshotListDetails.subTabDetails'),
  // Utils.translate('storage.volumeSnapshotListDetails.subTabSpec'),
  // Utils.translate('storage.volumeSnapshotListDetails.subTabMetaData'),];
  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        style={{height: '100%'}}
        role="tabpanel"
        // style={{paddingTop:"16px"}}
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index &&
          <Box sx={{ height: '100%', overflowY: 'auto' }}>
            {children}
          </Box>}
      </div>
    );
  }

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }
  const mainTabs = [
    Utils.translate('storage.overview.overview'),
  ];

const subTabConfig = [
    // --- DETAILS ---
    {
      label: Utils.translate('storage.overview.details'),
      render: () => (
        <DetailTabPanel
          rows={[
            [Utils.translate('storage.overview.name'), snapshotDetail?.name],
            [Utils.translate('storage.overview.id'), snapshotDetail?.id],
            [Utils.translate('storage.overview.description'), snapshotDetail?.description || "-"],
            [Utils.translate('storage.overview.projectId'), snapshotDetail?.project_id],
            [Utils.translate('storage.overview.status'), snapshotDetail?.status],
            [Utils.translate('storage.overview.volumeId'), snapshotDetail?.volume_id || "-"],
            [Utils.translate('storage.overview.volumeName'), snapshotDetail?.volume_name || "-"],
            [Utils.translate('storage.overview.groupSnapshotId'), snapshotDetail?.group_snapshot_id || "-"],
            [Utils.translate('storage.overview.groupSnapshotName'), snapshotDetail?.group_snapshot_name || "-"],
          ]}
          columns={8}
        />
      )
    },

    // --- SPECS TAB ---
    {
      label: Utils.translate('storage.overview.spec'),
      render: () =>
      snapshotDetail ? (
          <DetailTabPanel
            rows={[              
              [Utils.translate('storage.overview.size'), `${snapshotDetail.size} GB`],
              [Utils.translate('storage.overview.created'), snapshotDetail.created],
            ]}
            columns={8}
          />
        ) : (
          <Typography>{Utils.translate('storage.overview.noSpecsData')}</Typography>
        )
    },
    // --- METADATA ---
    (isVolumMetadataTab && {
      label: Utils.translate('storage.overview.metadata'),
      render: () =>
      snapshotDetail?.metadata ? (
          <DetailTabPanel
            rows={Object.entries(snapshotDetail?.metadata).map(([key, val]) => {
              return [
                key.replace("_", " "),
                val || "-"
              ];
            })}
            columns={8}
          />
        ) : (
          <Typography textAlign='center'>{Utils.translate('storage.overview.noMetadata')}</Typography>
        )
    }),
  ].filter(Boolean); // removes undefined if fault doesn't exist

  const handleMainChange = (_: any, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_: any, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  return (
    <>
    <ECPBackdrop open={snapshotStatus==='loading' } />
    <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12} >
          <ECPGrid container size={10} columns={10}
            sx={{ justifyContent: "flex-start" }}>
          <ECPBreadcrumb
            pathname={`/storage/alpha-block-storage/snapshots/${snapshotDetail?.name || "Snapshot Details"}`}
            onNavigate={(path: any) => navigate(path)}
          />
        
      </ECPGrid>
        <ECPGrid size={12} >
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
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
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%"}}>
          <ECPGrid size={2} 
              sx={{
                borderRight: 1,
                height: "100%",
                borderColor: "divider",
                boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
                paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
              }}>
            <ECPDynamicTabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" sx={{height: "100%"}}
            >
              {mainTabs.map((label, index) => (
                <ECPDynamicTab key={index} label={label} {...primaryTabProps(index)} sx={{
                  justifyContent: "flex-start",
                  alignItems: "stretch",
                  marginBottom: "4px",
                  borderRadius: "4px 0 0 4px",
                  textTransform: "none",
                  textAlign: "left",
                }} />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>


          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff"}}>
            <TabPanel value={mainTab} index={0}>

              {snapshotDetail&& (
                <ECPGrid container columns={10} sx={{
                  alignItems: "stretch", height: "100%", font : "poppins"
                }}>

                  <ECPGrid size={2} sx={{borderRight: 1, height: "100%",
                        borderColor: "divider", paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}}>
                    <ECPDynamicTabs value={subTab} onChange={handleSubChange} orientation="vertical"
                      sx={{
                        height: "100%",
                        alignItems: "space-around",
                      }}
                    >
                      {subTabConfig?.map((tab: any, index) => (
                        <ECPDynamicTab key={index} label={tab.label}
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
                    </ECPDynamicTabs>

                  </ECPGrid>


                  <ECPGrid size={8} sx={{paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }}}>
                    {subTabConfig?.map((tab: any, index) => (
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

export default VolumeSnapshotDetails;
