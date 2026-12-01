import { ECPBox, ECPDynamicTab, ECPDynamicTabs, ECPGrid } from 'ecp-design-system';
import './resources.scss'
import { useEffect, useRef, useState } from 'react';
import Sources, { type SourceInfo } from "./sources/sources";
import { type DetailsFormInfo } from "../details/details";
import Flavor from "./flavor/flavor";
import KeyPair from "./key-pair/key-pair";
import ServerGroups from "./server-groups/server-groups";

interface ResourcesProps {
    DetailsStepInfo: DetailsFormInfo;
    ResourceStepInfo: ResourceInfo;
    getResourcesInfo: (property: ResourceInfo) => void;
}

export interface ResourceInfo {
    source: SourceInfo;
    flavor: { allocated: Array<any> };
    keyPair: { allocated: Array<any> };
    serverGroup: { allocated: Array<any> };
}

const Resources = (props: ResourcesProps) => {
    const [mainTab, setMainTab] = useState(0);
    const mainTabs = props.DetailsStepInfo.type === 'baremetal'
        ? ['SOURCE*', 'FLAVOR*', 'KEY PAIR']
        : ['SOURCE*', 'FLAVOR*', 'KEY PAIR', 'SERVER GROUPS'];

    const resources = useRef<ResourceInfo>({
        source: {
            bootSource: props.ResourceStepInfo.source.bootSource,
            isCreateNewVolume: props.ResourceStepInfo.source.isCreateNewVolume,
            volumeType: props.ResourceStepInfo.source.volumeType,
            volumeSize: props.ResourceStepInfo.source.volumeSize,
            isDeleteVolumeOnInstanceDelete: props.ResourceStepInfo.source.isDeleteVolumeOnInstanceDelete,
            allocated: props.ResourceStepInfo.source.allocated
        },
        flavor: {
            allocated: props.ResourceStepInfo.flavor.allocated
        },
        keyPair: {
            allocated: props.ResourceStepInfo.keyPair.allocated
        },
        serverGroup: {
            allocated: props.ResourceStepInfo.serverGroup.allocated
        },
    });

    const flavorSupportingParamInfo = useRef<any>({
        count: props.DetailsStepInfo.count.value
    });

    // Update flavorSupportingParamInfo when count changes from Details component
    useEffect(() => {
        flavorSupportingParamInfo.current = {
            ...flavorSupportingParamInfo.current,
            count: props.DetailsStepInfo.count.value
        };
    }, [props.DetailsStepInfo.count.value]);

    useEffect(() => {
        const mainContainerRef = document.getElementsByClassName('main-container');
        (mainContainerRef[0] as HTMLElement).style.overflowY = 'clip';
        return () => {
            const mainContainerRef = document.getElementsByClassName('main-container');
            (mainContainerRef[0] as HTMLElement).style.overflowY = 'auto';
        }
    }, [])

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

    const setSourceInfo = (info: any) => {
        console.log("SOURCE CALLBACK:", structuredClone(info));

        resources.current.source = { ...info };
        // Only calculate volume size if creating new volume, otherwise set to 0
        let volumeGibAdded = 0;
        if (info.isCreateNewVolume === 'yes' && info.volumeSize) {
            volumeGibAdded = parseInt(info.volumeSize.split(' ')[0]) * flavorSupportingParamInfo.current.count;
        }
        flavorSupportingParamInfo.current = ({
            ...flavorSupportingParamInfo.current,
            volumes_added: (info.isCreateNewVolume === 'yes' ? 1 : 0) * flavorSupportingParamInfo.current.count,
            volume_gib_added: volumeGibAdded
        })
        props.getResourcesInfo(resources.current);
    }

    const setFlavorInfo = (info: any) => {
        resources.current.flavor = { ...info };
        props.getResourcesInfo(resources.current);
    }

    const setKeyPairInfo = (info: any) => {
        resources.current.keyPair = { ...info };
        props.getResourcesInfo(resources.current);
    }

    const setServerGroupInfo = (info: any) => {
        resources.current.serverGroup = { ...info };
        props.getResourcesInfo(resources.current);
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
                    <TabPanel value={mainTab} key={0} index={0}>
                        <Sources SourceTabInfo={resources.current.source} getSourceInfo={setSourceInfo} />
                    </TabPanel>
                    <TabPanel value={mainTab} key={1} index={1}>
                        <Flavor SupportingParamInfo={flavorSupportingParamInfo.current} FlavorInfo={resources.current.flavor} setFlavorInfo={setFlavorInfo} />
                    </TabPanel>
                    <TabPanel value={mainTab} key={2} index={2}>
                        <KeyPair KeyPairInfo={resources.current.keyPair} setKeyPairInfo={setKeyPairInfo} />
                    </TabPanel>
                    {props.DetailsStepInfo.type !== 'baremetal' && (
                        <TabPanel value={mainTab} key={3} index={3}>
                            <ServerGroups ServerGroupsInfo={resources.current.serverGroup} setServerGroupInfo={setServerGroupInfo} />
                        </TabPanel>
                    )}
                </ECPGrid>
            </ECPGrid>
        </>
    )
}

export default Resources;