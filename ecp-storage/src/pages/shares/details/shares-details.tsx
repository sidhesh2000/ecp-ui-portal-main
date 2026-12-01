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
import { useState, useEffect } from "react";
import { store } from "ecp-store/store";
import { useNavigate, useParams, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import {
  fetchSharesDetail,
  // resetShareDetails,
  setSliceMainTab,
  setSliceSubTab
} from "../../../slices/shares-details.slice";
import { Utils } from "ecp-utils-lib";
import { Typography } from "@mui/material";

interface ExportLocation {
  path: string;
  preferred: boolean;
}

interface Metadata {
  [key: string]: string;
}

interface AccessRules {
  id: string;
  access_type: string;
  access_to: string;
  access_level: string;
  state: string;
  access_key: string;
  created_at: string;
  updated_at: string;
}

interface CoreType {
  name: string;
  id: string;
  description: string;
  status: string;
  snapshot_id: string;
  visibility: string;
  availability_zone: string;
  size: string;
  protocol: string;
  share_type_id: string;
  share_type_name: string;
  share_network_id: string;
  share_group_id: string;
  mount_snapshot_support: boolean;
  created_at: string;
  task_state: string;
}

interface SharesOverveiwDetailsTypes {
  core: CoreType;
  export_locations: ExportLocation[];
  metadata: Metadata;
  access_rules: AccessRules[];
}

const SharesDetailsOverviewDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  type RootState = ReturnType<typeof store.getState>;

  const sharesDetails = useSelector(
    (state: RootState) => state.sharesDetailsReducer.items?.data
  );
  const sharesStatus = useSelector(
    (state: RootState) => state?.sharesDetailsReducer.status
  );

  const mainTabState = useSelector(
    (state: RootState) => state?.sharesDetailsReducer.mainTab
  );

  const subTabState = useSelector(
    (state: RootState) => state?.sharesDetailsReducer.subTab
  );

  const currentItem = location.state?.name || sharesDetails?.core?.name;
  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(subTabState);

  const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
  const userPermissionData=JSON.parse(localStorage.getItem("userPermission")as any)?.find((el:any)=>el.service==='manila');
  const permissionList= manilaPermissionList ? manilaPermissionList : userPermissionData;
       
  const isGetShareMeta=permissionList?.allowed_rules_grouped?.share?.includes("get_share_metadata");
  
  const [sharesOverviewDetails, setSharesOverviewDetails] =
    useState<SharesOverveiwDetailsTypes>();

  // useEffect(() => {
  //   return () => {
  //     dispatch(resetShareDetails());
  //   };
  // }, []);

  useEffect(() => {
    if (sharesStatus === "idle") {
      dispatch(fetchSharesDetail({ sharesId: id as string }));
    } else if(sharesStatus === "succeeded") {
      setSharesOverviewDetails(sharesDetails);
    }    
  }, [id, sharesStatus, dispatch]);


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
    dispatch(setSliceMainTab(newValue));
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  const mainTabs = [Utils.translate("storage.shares.overviewDetails.overview")];

  const subTabConfig = [
    // --- DETAILS ---
    {
      label: "DETAILS",
      render: () => (
        <DetailTabPanel
          rows={[
            [Utils.translate("storage.shares.overviewDetails.name"), sharesOverviewDetails?.core?.name],
            [Utils.translate("storage.shares.overviewDetails.id"), sharesOverviewDetails?.core?.id],
            [Utils.translate("storage.shares.overviewDetails.status"), sharesOverviewDetails?.core?.status],
            [
              Utils.translate("storage.shares.overviewDetails.exportLocations"),
              <>
                {(sharesOverviewDetails?.export_locations || []).length > 0
                  ? sharesOverviewDetails?.export_locations?.map((loc, idx) => (
                      <div key={idx} style={{ marginBottom: "8px" }}>
                        <div>
                          <strong>Path:</strong> <a
                      href="#"
                      style={{
                        color:"#262626",
                        textDecoration: "underline",
                        cursor: "pointer",
                      }}
                    >{" "}{loc.path}</a>
                        </div>
                        <div>
                          <strong>Preferred:</strong>{" "}
                    {String(loc.preferred)}
                        </div>
                      </div>
                    ))
                  : "-"}
              </>,
            ],
            [Utils.translate("storage.shares.overviewDetails.visibility"), sharesOverviewDetails?.core?.visibility || "-"],
            [
              Utils.translate("storage.shares.overviewDetails.availabilityZone"),
              sharesOverviewDetails?.core?.availability_zone || "-",
            ],
            [Utils.translate("storage.shares.overviewDetails.size"), sharesOverviewDetails?.core?.size || "-"],
            [Utils.translate("storage.shares.overviewDetails.protocol"), sharesOverviewDetails?.core?.protocol || "-"],
            [
              Utils.translate("storage.shares.overviewDetails.shareType"),
              <>
                <div style={{ marginBottom: "8px" }}>
                  <div>
                    <strong>Name:</strong>{" "}{sharesOverviewDetails?.core?.share_type_name}
                  </div>
                  <div>
                    <strong>ID:</strong>{" "}{sharesOverviewDetails?.core?.share_type_id}
                  </div>
                </div>
              </>,
            ],

            [
              Utils.translate("storage.shares.overviewDetails.shareNetwork"),
              <Link
              to={`/storage/alpha-file-storage/share-network/${sharesOverviewDetails?.core?.share_network_id}`}
              
                style={{
                  color: "#0063cc",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                {sharesOverviewDetails?.core?.share_network_id}
              </Link>,
            ],
            [
              Utils.translate("storage.shares.overviewDetails.mountSnapshotSupport"),
              sharesOverviewDetails?.core?.mount_snapshot_support === false
                ? "False"
                : "True",
            ],
            [Utils.translate("storage.shares.overviewDetails.created"), sharesOverviewDetails?.core?.created_at || "-"],
            [Utils.translate("storage.shares.overviewDetails.taskState"), sharesOverviewDetails?.core?.task_state || "-"],
          ]}
          columns={8}
        />
      ),
    },

    //--- ACCESS RULES ---

    {
      label: Utils.translate("storage.shares.overviewDetails.accessRules"),
      render: () =>
        sharesOverviewDetails?.access_rules?.length ? (
          <DetailTabPanel
            rows={sharesOverviewDetails?.access_rules?.flatMap((rule, idx) => {
              const rowsForRule: [string, React.ReactNode][] = [
                [rule.access_type || "-", ""],
                [Utils.translate("storage.shares.accessRules.accessTo"), rule.access_to || "-"],
                [Utils.translate("storage.shares.accessRules.accessLevel"), rule.access_level || "-"],
                [Utils.translate("storage.shares.accessRules.status"), rule.state || "-"],
                [Utils.translate("storage.shares.accessRules.accessKey"), (rule.access_key ?? "None") || "None"],
                [Utils.translate("storage.shares.accessRules.createdAt"), rule.created_at || "-"],
                [Utils.translate("storage.shares.accessRules.updatedAt"), rule.updated_at || "-"],
              ];
              if (idx < sharesOverviewDetails?.access_rules?.length - 1) {
                rowsForRule.push([
                  "",
                  <hr key={`rule-hr-${idx}`} style={{ width: "100%" }} />,
                ]);
              }
              return rowsForRule;
            })}
            columns={8}
          />
        ) : (
          <Typography sx={{ padding: "1%", textAlign: "center" }}>
            {"No Access rules available"}
          </Typography>
        ),
    },
...(isGetShareMeta ? [
      // --- METADATA ---
    {
      label: Utils.translate("storage.shares.overviewDetails.metadata"),
      render: () =>
        sharesOverviewDetails?.metadata && Object.keys(sharesOverviewDetails.metadata).length > 0 ? (
          <DetailTabPanel
            rows={Object.entries(sharesOverviewDetails?.metadata).map(
              ([key, val]) => {
                return [key.replace("_", " "), val || "-"];
              }
            )}
            columns={8}
          />
        ) : (
          <Typography sx={{ padding: "1%", textAlign: "center" }}>
            {"No Metadata available"}
          </Typography>
        ),
    },
]:[] )

  ].filter(Boolean);

  return (
    <>
    <ECPBackdrop       
        open={sharesStatus === 'loading' }
      />
      {/* //Breadcrumb. */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12} >
          <ECPGrid container size={10} columns={10}
            sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/storage/alpha-file-storage/shares/${currentItem ?? id}`}
              onNavigate={(path: any) => navigate(path)} />
          </ECPGrid>
          
          {/* divider */}
          <ECPGrid size={12} >
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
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
              {sharesOverviewDetails && (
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
                      overflow: "auto",
                      height: "calc(100vh - 204px)"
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
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default SharesDetailsOverviewDetails;
