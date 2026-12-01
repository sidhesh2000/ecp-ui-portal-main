import { useEffect, useRef, useState } from 'react';
import './optional.scss'
import { ECPBox, ECPDynamicTab, ECPDynamicTabs, ECPGrid } from 'ecp-design-system';
import Configration from "./configration/configration";
import Metadata from "./metadata/metadata";
import SchedularHints from "./schedular-hints/schedular-hints";

export interface OptionalInfo {
    configration: {}
    metadata: [];
    schedularHints: [];
}

interface OptionalProps {
    OptionalStepInfo: OptionalInfo;
    getOptionalInfo: (property: OptionalInfo) => void;
}

const Optional = (props: OptionalProps) => {
    const [mainTab, setMainTab] = useState(0);
    const mainTabs = [
        'CONFIGRATION',
        'METADATA',
        'SCHEDULER HINTS'
    ];
    const optional = useRef<OptionalInfo>({
        configration: {
            diskPartition: 'automatic',
            configDrive: false,
            userData: ''
        },
        metadata: [],
        schedularHints: []
    });

    useEffect(() => {
        const mainContainerRef = document.getElementsByClassName('main-container');
        (mainContainerRef[0] as HTMLElement).style.overflowY = 'clip';
        return () => {
            const mainContainerRef = document.getElementsByClassName('main-container');
            (mainContainerRef[0] as HTMLElement).style.overflowY = 'auto';
        }
    }, []);

    const setConfigrationInfo = (configrationInfo: any) => {
        optional.current.configration = configrationInfo;
        props.getOptionalInfo(optional.current);
    }

    const setMetadataInfo = (metadata: any) => {
        optional.current.metadata = metadata;
        props.getOptionalInfo(optional.current);
    }

    const setSchedularHintsInfo = (schedularHints: any) => {
        optional.current.schedularHints = schedularHints;
        props.getOptionalInfo(optional.current);
    }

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
                            ))
                        }
                    </ECPDynamicTabs>
                </ECPGrid>
                <ECPGrid size={10} sx={{ height: "calc(100vh - 310px)" }}>
                    <TabPanel value={mainTab} index={0}>
                        <Configration configrationInfo={optional.current.configration} setConfigrationInfo={setConfigrationInfo} />
                    </TabPanel>
                    <TabPanel value={mainTab} index={1}>
                        <Metadata metadata={optional.current.metadata} setMetadataInfo={setMetadataInfo} />
                    </TabPanel>
                    <TabPanel value={mainTab} index={2}>
                        <SchedularHints schedularHints={optional.current.schedularHints} setSchedularHintsInfo={setSchedularHintsInfo} />
                    </TabPanel>
                </ECPGrid>
            </ECPGrid>
        </>
    )
}

export default Optional;