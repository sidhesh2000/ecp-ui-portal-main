import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { ECPBreadcrumb, ECPGrid ,ECPBox, ECPTypography, ECPDynamicTab, ECPDynamicTabs,ECPBackdrop, ECPPaper,ECPDivider} from "ecp-design-system";
import { fetchResourceTypeDetail,setSliceMainTab } from "../../../slices/resource-type-details";
import "./resource-type-details.scss";
import { Utils } from "ecp-utils-lib";

type RootState = ReturnType<typeof store.getState>;

const ResourceTypeDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();


  
  const { type_name } = useParams<{ type_name: string }>();


  const resourceDetailsData = useSelector((state: RootState) => state.resourceTypeDetailReducer?.item?.data);
  const resourceStatus = useSelector((state: RootState) => state.resourceTypeDetailReducer.status);
  const resourceStatusMessage = useSelector((state: RootState) => state.resourceTypeDetailReducer?.item?.status?.message);
  const mainTabState = useSelector(
    (state: RootState) => state?.resourceTypeDetailReducer?.mainTab
    );
  const [resourceDetail, setResourceDetail] = useState<any>(null);

  const [mainTab, setMainTab] = useState(mainTabState);

  useEffect(() => {
  if (resourceStatus === "idle" && type_name) {
    dispatch(fetchResourceTypeDetail(type_name));
  }
}, [type_name, dispatch]);



  //Success
  useEffect(() => {
  if (resourceStatus === "succeeded" && resourceDetailsData) {
    setResourceDetail(resourceDetailsData);
  }
}, [resourceStatus, resourceDetailsData]);



  if (resourceStatus === "failed") {
    return <ECPTypography color="error">
      {resourceStatusMessage ||
       Utils.translate('orchestration.resourceTypeDetailsDataFound.resourceDetailsLoadErrorDetails')}
       </ECPTypography>;
  }




    function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  const TabPanel = ({ children, value, index }: any) => (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <ECPBox className="tab-panel-box">{children}</ECPBox>}
    </div>
  );


  const mainTabs = resourceDetail
  ? Object.keys(resourceDetail)
      .filter((key) => key !== "type")
      .map((key) => ({
        key,
        label: key.replace(/_/g, " ").replace(/_/g, " ").toUpperCase()
      }))
  : [];

  const handleMainChange = (_: any, newValue: number) => {
    setMainTab(newValue);
    dispatch(setSliceMainTab(newValue));
  };

  const ResourceTextPanel = ({ content }: { content?: string }) => {
  if (!content) {
    return <ECPTypography>No data available</ECPTypography>;
  }

  return (
    <ECPPaper
      elevation={0}
      sx={{
        flex:1,
        maxHeight:"calc(100vh - 320px)",
        minHeigh:"auto",
        border: "1px solid #000000",
        backgroundColor: "#F5F5F5",
        padding: "16px",
        overflow: "auto",
        fontFamily: "Sometype Mono",
        weight:400,
        fontSize: "14px",
        whiteSpace: "pre",
        lineHeight: "24px",
      }}
    >
      {content}
    </ECPPaper>
  );
};




  return (
    <>
      {/* Breadcrumb */}
      <ECPGrid size={12}>
                <ECPGrid container size={12} columns={12} >
                    <ECPGrid container size={10} columns={10}
                        sx={{ justifyContent: "flex-start" }}>

                        <ECPBreadcrumb
                            pathname={`/orchestration/resource-type/${resourceDetail?.type || "Resource Type Details"}`}
                            onNavigate={(path: any) => navigate(path)} />
                    </ECPGrid>

                    {/* divider */}
                    <ECPGrid size={12} >
                        <ECPDivider variant="fullWidth" />
                    </ECPGrid>
                </ECPGrid>

                <ECPBackdrop open={resourceStatus === 'loading'} />
            </ECPGrid>

      {/* Tabs Layout */}
      {/* Detail Section - reusable code start here */}
            <ECPGrid size={12} sx={{
                alignItems: "stretch", backgroundColor: "#f5f5f5",
                marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
                paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
                width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
                marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
                height: "calc(100vh - 205px)",
                display:"flex",
                overflow: "hidden",
                fontFamily: "poppins"
            }}>
                <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" ,flex: 1 }}>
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
                            orientation="vertical" sx={{ height: "100%"    }}
                        >
                            {mainTabs.map((tab, index) => (
                                <ECPDynamicTab 
                                key={tab.key} 
                                label={tab.label} 
                                {...primaryTabProps(index)} sx={{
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


          {/* Content Area */}
          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff",padding: "16px" }}>
              {mainTabs.map((tab, index) => (
                <TabPanel key={tab.key} value={mainTab} index={index}>
                  <ResourceTextPanel content={resourceDetail?.[tab.key]} />
                </TabPanel>
              ))}
          
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
};

export default ResourceTypeDetails;
