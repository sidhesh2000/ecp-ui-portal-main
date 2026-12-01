import { ECPBox, ECPDynamicTab, ECPDynamicTabs, ECPGrid } from 'ecp-design-system';
import './networking.scss'
import { useEffect, useRef, useState } from 'react';
import Networks from "./networks/networks";
import NetworkPorts from "./network-ports/network-ports";
import SecurityGroups from "./security-groups/security-groups";

interface NetworkingProps {
    NetworkingStepInfo: NetworkingInfo;
    getNetworkingInfo: (property: NetworkingInfo) => void;
}

export interface NetworkingInfo {
    networks: { allocated: Array<any> };
    networkPorts: { allocated: Array<any> };
    securityGroups: { allocated: Array<any> };
}

const Networking = (props: NetworkingProps) => {
    const [mainTab, setMainTab] = useState(0);
    
    // State to track network ports for tab label updates
    const [networkPortsCount, setNetworkPortsCount] = useState(props.NetworkingStepInfo.networkPorts.allocated.length);
    
    // Dynamic tab labels based on network ports selection  
    const [mainTabs, setMainTabs] = useState([
        'NETWORKS*',
        'NETWORK PORTS', 
        'SECURITY GROUPS'
    ]);
    const networking = useRef<NetworkingInfo>({
        networks: {
            allocated: props.NetworkingStepInfo.networks.allocated
        },
        networkPorts: {
            allocated: props.NetworkingStepInfo.networkPorts.allocated
        },
        securityGroups: {
            allocated: props.NetworkingStepInfo.securityGroups.allocated
        }
    });

    useEffect(() => {
        const mainContainerRef = document.getElementsByClassName('main-container');
        (mainContainerRef[0] as HTMLElement).style.overflowY = 'clip';
        return () => {
            const mainContainerRef = document.getElementsByClassName('main-container');
            (mainContainerRef[0] as HTMLElement).style.overflowY = 'auto';
        }
    }, [])

    // Update tab labels when network ports change
    useEffect(() => {
        const hasNetworkPorts = networkPortsCount > 0;
        setMainTabs([
            hasNetworkPorts ? 'NETWORKS' : 'NETWORKS*',
            'NETWORK PORTS',
            'SECURITY GROUPS'
        ]);
    }, [networkPortsCount]);


    const TabPanel = (props: {
        children?: React.ReactNode;
        index: number;
        value: number;
    }) => {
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
                    <ECPBox sx={{ height: '100%', overflowY: 'auto' }}>
                        {children}
                    </ECPBox>}
            </div>
        );
    }

    const primaryTabProps = (index: number) => {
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
    };

    const setNetworkInfo = (info: any) => {
        networking.current.networks = { ...info };
        props.getNetworkingInfo(networking.current);
    }

    const setNetworkPortInfo = (info: any) => {
        networking.current.networkPorts = { ...info };
        setNetworkPortsCount(info.allocated.length); // Update state to trigger tab label change
        props.getNetworkingInfo(networking.current);
    }

    const setSecurityGroupsInfo = (info: any) => {
        networking.current.securityGroups = { ...info };
        props.getNetworkingInfo(networking.current);
    }

    return (
        <>
            <ECPGrid container sx={{ width: "100%" }}>
                <ECPGrid size={2} className='launch-instance-left-menu'>
                    <ECPDynamicTabs
                        value={mainTab}
                        onChange={handleMainChange}
                        orientation="vertical" sx={{ height: "100%" }}
                    >
                        {
                            mainTabs.map((label, index) => (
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
                            )
                            )
                        }
                    </ECPDynamicTabs>
                </ECPGrid>
                <ECPGrid size={10} sx={{ height: "calc(100vh - 310px)" }}>                              
                    <TabPanel value={mainTab} index={0}>
                        <Networks 
                            NetworksInfo={networking.current.networks} 
                            setNetworkInfo={setNetworkInfo} 
                        />
                    </TabPanel>
                    <TabPanel value={mainTab} index={1}>
                        <NetworkPorts NetworksPortInfo={networking.current.networkPorts} setNetworkPortInfo={setNetworkPortInfo} />
                    </TabPanel>
                    <TabPanel value={mainTab} index={2}>
                        <SecurityGroups SecurityGroupsInfo={networking.current.securityGroups} setSecurityGroupsInfo={setSecurityGroupsInfo} />
                    </TabPanel>
                </ECPGrid>
            </ECPGrid>
        </>
    )
}

export default Networking;