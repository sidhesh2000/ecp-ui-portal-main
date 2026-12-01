import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { ECPBox, ECPDynamicTab, ECPDynamicTabs } from 'ecp-design-system'
import { Utils, } from "ecp-utils-lib";
import { ECPBreadcrumb, ECPGrid, ECPDivider, DetailTabPanel, } from "ecp-design-system";
import LoadbalancersListeners from "../listeners/listeners-list";
import LoadbalancersPools from "../pools/pools-list";
import { store } from 'ecp-store/store';
import { setSliceMainTab } from "../../../slices/load-balancers-list-slice";


type LoadBalancersOverviewDetails = {
  name: string,
  ip_address: string,
  availability_zone: string,
  operating_status: string,
  provisioning_status: string,
  admin_state_up: string,
  id: string,
  project_id: string,
  created_at: string,
  updated_at: string,
  description: string,
  network_id: string,
  subnet_id: string,
  port_id: string,
  flavor_id: string,
  provider: string,
  floating_ip: string
}

const LoadBalancerOverviewDetails = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams<{ id: any }>()

  // Get load balancer list from store
  type RootState = ReturnType<typeof store.getState>;
  const loadBalancersList = useSelector((state: RootState) => state.loadBalancersListReducer.items);

  const mainTabState = useSelector(
    (state: RootState) => state?.loadBalancersListReducer?.mainTab
    );
  // Get load balancer data from store by ID
  const [currentItem, setCurrentItem] = useState<LoadBalancersOverviewDetails | undefined>();

  // Find load balancer in store
  useEffect(() => {
    if (id && loadBalancersList?.data) {
      const foundItem = loadBalancersList.data.find((item: any) => item.id === id);
      if (foundItem) {
        setCurrentItem(foundItem);
      }
    }
  }, [id, loadBalancersList]);

  const [mainTab, setMainTab] = useState(mainTabState);
  const [subTab, setSubTab] = useState(0);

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
        // style={{paddingTop:"16px"}}
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index &&
          <ECPBox sx={{ height: '100%', overflowY: 'auto' }}>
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
    dispatch(setSliceMainTab(newValue));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {

    setSubTab(newValue);

  };

  const mainTabs = [
    Utils.translate('network.overview.overview'),
    Utils.translate('network.overview.listners'),
    Utils.translate('network.overview.pools')
  ];

  const subTabConfig = [

    // --- DETAILS ---
    {
      label: 'DETAILS',
      render: () => (
        <DetailTabPanel
          rows={[
            ['ID', currentItem?.id],
            ['Name', currentItem?.name],
            ['Description', currentItem?.description],
            ['Project ID', currentItem?.project_id || "-"],
            ['Created At', currentItem?.created_at || "-"],
            ['Updated At', currentItem?.updated_at || "-"],
            ['Port ID', currentItem?.port_id || "-"],
            ['Subnet ID', currentItem?.subnet_id || "-"],
            ['Network ID', currentItem?.network_id || "-"],
            ['Provider', currentItem?.provider || "-"],
            ['Flavor ID', currentItem?.flavor_id || "-"],
            ['Availability Zone', currentItem?.availability_zone || "-"],
            ['Floating IP', currentItem?.floating_ip || "-"]
          ]}
          columns={8}
        />
      )
    },

  ].filter(Boolean);

  return (
    <>
      <ECPGrid size={12} container alignItems="center" justifyContent="space-between" >
        <ECPGrid size={10}>
          <div className="left-header">
            <ECPBreadcrumb
              pathname={`/network/load-balancers/${id}`}
              onNavigate={(path: any) => navigate(path)} />
          </div>
        </ECPGrid>
        <ECPGrid size={12}>
          <ECPDivider variant="fullWidth" />
        </ECPGrid>
      </ECPGrid>
      {/* Detail Section - reusable code start here */}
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
            <ECPDynamicTabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" sx={{ height: "100%" }}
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


          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
            <TabPanel value={mainTab} index={0}>

              {currentItem && (
                <ECPGrid container columns={10} sx={{
                  alignItems: "stretch", height: "100%", font: "poppins"
                }}>

                  <ECPGrid size={2} sx={{
                    borderRight: 1, height: "100%",
                    borderColor: "divider", paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                  }}>
                    <ECPDynamicTabs value={subTab} onChange={handleSubChange} orientation="vertical"
                      sx={{
                        height: "100%",
                        alignItems: "space-around",
                      }}
                    >
                      {subTabConfig.map((tab: any, index) => (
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


                  <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }, height: "calc(100vh - 204px)", overflow: "auto" }}>
                    {subTabConfig.map((tab: any, index) => (
                      <TabPanel value={subTab} index={index} key={index} >


                        {tab.render()}

                      </TabPanel>
                    ))}
                  </ECPGrid>

                </ECPGrid>
              )}

            </TabPanel>
            {/* different main's Tab panel */}
            <TabPanel value={mainTab} index={1}>
              <LoadbalancersListeners loadbalancersId={id} />
            </TabPanel>
            <TabPanel value={mainTab} index={2}>
              <LoadbalancersPools  loadbalancersId={id}/>
            </TabPanel>


          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  )
}

export default LoadBalancerOverviewDetails;