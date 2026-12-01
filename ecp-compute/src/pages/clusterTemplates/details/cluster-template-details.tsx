// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { useEffect, useState } from "react";
import "./cluster-template-details.scss";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { Utils } from "ecp-utils-lib";
import { 
  ECPBreadcrumb, 
  ECPGrid, 
  ECPDivider, 
  ECPButton,
  DetailTabPanel, 
  ECPBox, 
  ECPDynamicTabs, 
  ECPDynamicTab, 
  ECPBackdrop,
  ECPMenu,
  ECPMenuItem,
  ECPListItemIcon,
  ECPListItemText
} from "ecp-design-system";
import { 
  fetchClusterTemplateDetails, 
  resetTemplateClusterDetails, 
  setClusterDetails, 
  setSliceSubTab
} from "../../../slices/cluster-template-slice";

const ComputeClusterTemplateDetails = () => {
  const { id } = useParams<{ id: string }>()
  const clusterId = id ?? '';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const subTabState = useSelector(
    (state: RootState) => state?.clusterTemplateListReducer.subTab
  );
  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(subTabState);

  type RootState = ReturnType<typeof store.getState>;
  const clusterDetails = useSelector((state: RootState) => state.clusterTemplateListReducer.details);
  const clusterStatus = useSelector((state: RootState) => state.clusterTemplateListReducer.detailsStatus);

  useEffect(() => {
    if(clusterStatus === "idle"){
      dispatch(fetchClusterTemplateDetails(clusterId));
    }    
    
    // return () => {
    //   dispatch(resetTemplateClusterDetails())
    // }
  }, [clusterId, clusterStatus, dispatch, location.state]);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action: string) => {
    console.log("Selected:", action);
    handleClose();
  };

  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        style={{ height: '100%' }}
        role="tabpanel"
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index &&
          <ECPBox
            sx={{
              height: '100%',
              overflowY: 'auto',
            }}
          >
            {children}
          </ECPBox>}
      </div>
    );
  }

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  const handleMainChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceSubTab(0))
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };

  const mainTabs = [
    Utils.translate('compute.overview.overview')
  ];

  const subTabConfig = [
    {
      label: "DETAILS",
      render: () => (
        clusterDetails?.data ? (
          <DetailTabPanel
            rows={[
              ["Name", clusterDetails.data.name || "-"],
              ["ID", clusterDetails.data.record?.id || "-"],
              ["COE", clusterDetails.data.cluster_type?.coe || "-"],
              ["Network Driver", clusterDetails.data.network?.network_driver || "-"],
              ["Image ID", clusterDetails.data.node_spec?.image_id || "-"],
              ["Keypair", clusterDetails.data.node_spec?.keypair || "None"],
              ["Registry Enabled", String(clusterDetails.data.cluster_type?.registry_enabled || "-")],
            ]}
            columns={8}
          />
        ) : null
      )
    },
    {
      label: "CLUSTER DETAILS",
      render: () => (
        clusterDetails?.data?.cluster_type ? (
          <DetailTabPanel
            rows={[
              ["COE", clusterDetails.data.cluster_type.coe || "-"],
              ["Cluster Distro", clusterDetails.data.cluster_type.cluster_distro || "-"],
              ["Server Type", clusterDetails.data.cluster_type.server_type || "-"],
              ["Public", String(clusterDetails.data.cluster_type.public || "-")],
              ["Registry Enabled", String(clusterDetails.data.cluster_type.registry_enabled || "-")],
              ["TLS Disabled", String(clusterDetails.data.cluster_type.tls_disabled || "-")],
            ]}
            columns={8}
          />
        ) : null
      )
    },
    {
      label: "NODE SPEC",
      render: () => (
        clusterDetails?.data?.node_spec ? (
          <DetailTabPanel
            rows={[
              ["Image ID", clusterDetails.data.node_spec.image_id || "-"],
              ["Keypair", clusterDetails.data.node_spec.keypair || "-"],
              ["Flavor ID", clusterDetails.data.node_spec.flavor_id || "-"],
              ["Master Flavor ID", clusterDetails.data.node_spec.master_flavor_id || "-"],
              ["Volume Driver", clusterDetails.data.node_spec.volume_driver || "-"],
              ["Docker Storage Driver", clusterDetails.data.node_spec.docker_storage_driver || "-"],
              ["Docker Volume Size", String(clusterDetails.data.node_spec.docker_volume_size || "-")],
              ["Insecure Registry", clusterDetails.data.node_spec.insecure_registry || "-"],
            ]}
            columns={8}
          />
        ) : null
      )
    },
    {
      label: "NETWORK",
      render: () => (
        clusterDetails?.data?.network ? (
          <DetailTabPanel
            rows={[
              ["Network Driver", clusterDetails.data.network.network_driver || "-"],
              ["HTTP Proxy", clusterDetails.data.network.http_proxy || "-"],
              ["HTTPS Proxy", clusterDetails.data.network.https_proxy || "-"],
              ["No Proxy", clusterDetails.data.network.no_proxy || "-"],
              ["External Network ID", clusterDetails.data.network.external_network_id || "-"],
              ["Fixed Network", clusterDetails.data.network.fixed_network || "-"],
              ["Fixed Subnet", clusterDetails.data.network.fixed_subnet || "-"],
              ["DNS", clusterDetails.data.network.dns || "-"],
              ["Master LB Enabled", String(clusterDetails.data.network.master_lb_enabled || "-")],
              ["Floating IP Enabled", String(clusterDetails.data.network.floating_ip_enabled || "-")],
            ]}
            columns={8}
          />
        ) : null
      )
    },
    {
      label: "LABELS",
      render: () => (
        clusterDetails?.data?.labels ? (
          Object.keys(clusterDetails.data.labels).length > 0 ? (
            <DetailTabPanel
              rows={Object.entries(clusterDetails.data.labels).map(([key, value]) => [
                key.replace(/_/g, ' ').split(' ').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' '),
                String(value)
              ])}
              columns={8}
            />
          ) : null
        ) : null
      )
    },
    {
      label: "RECORD PROPERTIES",
      render: () => (
        clusterDetails?.data?.record ? (
          <DetailTabPanel
            rows={[
              ["ID", clusterDetails.data.record.id || "-"],
              ["Created", clusterDetails.data.record.created || "-"],
              ["Updated", clusterDetails.data.record.updated || "-"],
            ]}
            columns={8}
          />
        ) : null
      )
    },
  ];
console.log(clusterStatus,"checkstatus")
  return (
    <>
      <ECPBackdrop
        open={clusterStatus == 'loading'? 'loading':''}
      />
      
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`/infra/cluster-templates/${clusterDetails?.data?.name || clusterId}`}
              onNavigate={(path: any) => navigate(path)} />
          </ECPGrid>
          
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      <ECPGrid size={12} sx={{
        alignItems: "stretch", 
        backgroundColor: "#f5f5f5",
        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
        marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
        height: "calc(100vh - 205px)",
        overflow: "hidden",
        fontFamily: "poppins"
      }}>
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid size={2} sx={{
            borderRight: 1,
            height: "100%",
            borderColor: "divider",
            boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
            paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
          }}>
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
          
          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: '100%' }}>
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{ alignItems: "stretch", height: "100%", font: "poppins" }}>
                <ECPGrid size={2} sx={{
                  borderRight: 1, 
                  height: "100%",
                  borderColor: "divider", 
                  paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                }}>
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
                          textAlign: "left"
                        }}
                      />
                    ))}
                  </ECPDynamicTabs>
                </ECPGrid>
                
                <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                  {subTabConfig.map((tab: any, index) => (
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
};

export default ComputeClusterTemplateDetails;