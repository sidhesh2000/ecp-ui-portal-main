import { useEffect, useState } from "react";
import "./network-overview.scss";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { fetchOverviewDetailsList, setSliceMainTab } from "../../../slices/overview-details-slice";
import { Utils } from "ecp-utils-lib";
import { ECPBreadcrumb, ECPGrid, ECPDivider, DetailTabPanel, ECPBox, ECPDynamicTabs, ECPDynamicTab, ECPBackdrop } from "ecp-design-system";
import NetworkSubnets from "../subnets/subnet-list";
import NetworkPorts from "../ports/ports-list";
type NetworkDetailsResponse = {
    id: string;
    name: string;
    project_id: string;
    admin_state: string;
    shared: string;
    external_network: string;
    mtu: number;
    status: string;
};

const NetworkOverview = () => {
    const { id, } = useParams<{ id: string, }>();
    const networkId = id ?? '';
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const openFrom = location.state?.openFrom;
    type RootState = ReturnType<typeof store.getState>;
    const overviewDetails = useSelector((state: RootState) => state.networkOverviewDetailsReducer?.items?.data);
    const overviewStatus = useSelector(
        (state: RootState) => state?.networkOverviewDetailsReducer.status
    );
    const mainTabState = useSelector(
        (state: RootState) => state?.networkOverviewDetailsReducer?.mainTab
    );
    const [overviewDetail, setOverviewDetail] = useState<NetworkDetailsResponse>();
    const networkName = overviewDetail?.name || location?.state?.name;
    const [mainTab, setMainTab] = useState(openFrom === 'interface' ? 2 : mainTabState);
    const [subTab, setSubTab] = useState(0);
    const [loadingOperation, setLoadingOperation] = useState('');
    const [pid, setPid] = useState(null)

    // Handle navigation state to set active tab
    useEffect(() => {
        if (location?.state?.activeTab) {
            switch (location.state.activeTab) {
                case 'subnets':
                    setMainTab(1);
                    break;
                case 'ports':
                    setMainTab(2);
                    break;
                default:
                    setMainTab(0);
                    break;
            }
        }
        if (location?.state?.tab) {
            setMainTab(location?.state?.tab);
        }

        if (location?.state?.activeTab === 'ports') {
            setPid(location?.state?.interfacePortId)
        }

    }, [location?.state?.activeTab, location?.state?.tab, location?.state?.interfacePortId]);

    useEffect(() => {
        if (overviewStatus === 'idle') {
            setLoadingOperation('Loading...');
            dispatch(fetchOverviewDetailsList({ networkId: networkId }));
        }
        else if (overviewStatus === 'succeeded' && overviewDetails) {
            setLoadingOperation(''); // Clear loading operation when succeeded
            setOverviewDetail(overviewDetails);
        }
        else if (overviewStatus === 'failed') {
            setLoadingOperation(''); // Clear loading operation when failed
        }
        else if (overviewStatus === 'loading') {
            setLoadingOperation('Loading...');
        }
    }, [networkId, overviewStatus]); // Only depend on networkId and status, not the data itself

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
                    <ECPBox
                        sx={{
                            height: '100%',
                            overflowY: 'auto',
                            // '&::-webkit-scrollbar': {
                            //     display: 'none'
                            // },
                            // msOverflowStyle: 'none', // IE and Edge
                            // scrollbarWidth: 'none' // Firefox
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
        dispatch(setSliceMainTab(newValue));
    };

    const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {

        setSubTab(newValue);

    };


    const mainTabs = [
        Utils.translate('network.overview.overview'),
        Utils.translate('network.overview.subnets'),
        Utils.translate('network.overview.ports'),
    ];

    const subTabConfig = [
        // --- DETAILS ---
        {
            label: Utils.translate('network.overview.details'),
            render: () => (
                <DetailTabPanel
                    rows={[
                        [Utils.translate('network.overview.name'), overviewDetail?.name || "-"],
                        [Utils.translate('network.overview.id'), overviewDetail?.id || "-"],
                        [Utils.translate('network.overview.projectId'), overviewDetail?.project_id || "-"],
                        [Utils.translate('common.status'), overviewDetail?.status || "-"],
                        [Utils.translate('network.overview.adminState'), overviewDetail?.admin_state || "-"],
                        [Utils.translate('network.overview.shared'), overviewDetail?.shared || "-"],
                        [Utils.translate('network.overview.externalNetworks'), overviewDetail?.external_network || "-"],
                        [Utils.translate('network.overview.MTU'), overviewDetail?.mtu || "-"],
                    ]}
                    columns={8}
                />
            )
        },
    ].filter(Boolean); // removes undefined if fault doesn't exist

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || 'Loading...'}
                open={overviewStatus === 'loading' || loadingOperation !== ''}
            />
            {/* //Breadcrumb- to be moved to app.tsx*/}
            <ECPGrid size={12}>
                <ECPGrid container size={12} columns={12} >
                    <ECPGrid container size={10} columns={10}
                        sx={{ justifyContent: "flex-start" }}>

                        <ECPBreadcrumb
                            pathname={`/network/networks/${networkName}`}
                            onNavigate={(path: any) => navigate(path)} />
                    </ECPGrid>

                    {/* divider */}
                    <ECPGrid size={12} >
                        <ECPDivider variant="fullWidth" />
                    </ECPGrid>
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
                    <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: '100%' }}>
                        <TabPanel value={mainTab} index={0}>

                            {/* {overviewDetails.length > 0 && ( */}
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


                                <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                                    {subTabConfig.map((tab: any, index) => (
                                        <TabPanel value={subTab} index={index} key={index} >
                                            {tab.render()}
                                        </TabPanel>
                                    ))}
                                </ECPGrid>

                            </ECPGrid>
                            {/* )} */}

                        </TabPanel>
                        {/* different main's ECPDynamicTab panel */}
                        <TabPanel value={mainTab} index={1}>
                            <NetworkSubnets
                                networkId={networkId}
                            //  highlightSubnetId={location?.state?.subnetId}
                            />
                        </TabPanel>
                        <TabPanel value={mainTab} index={2}>
                            <NetworkPorts
                                networkId={networkId}
                                interfacePortId={pid}
                            />
                        </TabPanel>
                    </ECPGrid>
                </ECPGrid>
            </ECPGrid>

        </>
    );

};

export default NetworkOverview;
