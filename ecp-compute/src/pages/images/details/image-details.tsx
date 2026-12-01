import './image-details.scss';
import { useParams, useNavigate } from "react-router-dom";
import { store } from 'ecp-store/store';
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { useEffect, useState } from 'react';
import { fetchImageDetails, setSliceMainTab, setSliceSubTab } from '../../../slices/image-list-slice';
import { DetailTabPanel, ECPBackdrop, ECPBox, ECPBreadcrumb, ECPDivider, ECPDynamicTab, ECPDynamicTabs, ECPGrid, ECPAlert } from "ecp-design-system";
import { Utils } from 'ecp-utils-lib';
import { Typography } from '@mui/material';

// Type definitions for image details response
type ImageDetailsType = {
    image: {
        id: string;
        name: string;
        type: string;
        status: string;
        active: string;
        size: string;
        min_disk: string;
        min_ram: string;
        disk_format: string;
        container_format: string;
        created_at: string;
        updated_at: string;
    };
    security: {
        owner: string;
        filename: string;
        visibility: string;
        protected: string;
        checksum: string;
    };
    custom_properties: {
        virtual_size: string;

        "owner_specified.openstack.md5": string;
        "owner_specified.openstack.object": string;
        "owner_specified.openstack.sha256": string;
        stores: string;
        direct_url: string;
        hw_disk_bus: string;
        hw_vif_model: string;
        os_hidden: string;
        os_hash_algo: string;
        os_hash_value: string;
        kernel_id: string;
        ramdisk_id: string;
        locations: Array<{
            url: string;
            metadata: {
                store: string;
            };
        }>;
        tags: string[];
        file: string;
        schema: string;
        metadata: {
            [key: string]: any;
        };
        properties: {
            [key: string]: any;
        };
    };
};

const ImageDetails = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const imageId = id ?? '';

    type RootState = ReturnType<typeof store.getState>;
    const imageDetails = useSelector((state: RootState) => state.imageListReducer?.imageDetails);
    const imgDetailstatus = useSelector((state: RootState) => state.imageListReducer?.imgDetailstatus);
    const error = useSelector((state: RootState) => state.imageListReducer?.error);
    const mainTabState = useSelector((state: RootState) => state.imageListReducer?.mainTab);
    const subTabState = useSelector((state: RootState) => state.imageListReducer?.subTab);

    const [imageDetail, setImageDetail] = useState<ImageDetailsType | null>(null);
    const [mainTab, setMainTab] = useState(mainTabState);
    const [subTab, setSubTab] = useState(subTabState);
    // Error alert state
    const [errorAlert, setErrorAlert] = useState<string | null>(null);

    useEffect(() => {
        if (imageId && imgDetailstatus==='idle') {
                dispatch(fetchImageDetails(imageId));
        } else if (imgDetailstatus === 'succeeded' && imageDetails?.data) {
            setImageDetail(imageDetails.data[0]);
        }
    }, [imageId, dispatch, imageDetails]);

    // Error handling useEffect
    useEffect(() => {
        if (imgDetailstatus === 'failed' && error) {
            setErrorAlert(error);
            // Auto-dismiss error after 60 seconds
            const timer = setTimeout(() => {
                setErrorAlert(null);
            }, 60000);
            return () => clearTimeout(timer);
        } else if (imgDetailstatus === 'succeeded') {
            // Clear error alert on success
            setErrorAlert(null);
        }
    }, [imgDetailstatus, error]);

    // Reset error alert on component mount
    useEffect(() => {
        setErrorAlert(null);
    }, []);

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
        dispatch(setSliceSubTab(0));
    };

    const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
        setSubTab(newValue);
        dispatch(setSliceSubTab(newValue));
    };

    const mainTabs = [
        'OVERVIEW',
        // Future tabs can be added here
    ];
    const subTabConfig = [
        // --- DETAILS ---
        {
            label: Utils.translate('compute.imageOverview.image'),
            render: () => (
                <DetailTabPanel
                    rows={[
                        [Utils.translate('compute.imageOverview.id'), imageDetail?.image?.id || "-"],
                        [Utils.translate('compute.imageOverview.type'), imageDetail?.image?.type || "-"],
                        [Utils.translate('compute.imageOverview.status'), imageDetail?.image?.status || "-"],
                        [Utils.translate('compute.imageOverview.active'), imageDetail?.image?.active || "-"],
                        [Utils.translate('compute.imageOverview.size'), imageDetail?.image?.size || "-"],
                        [Utils.translate('compute.imageOverview.minDisk'), imageDetail?.image?.min_disk || "-"],
                        [Utils.translate('compute.imageOverview.minRAM'), imageDetail?.image.min_ram || "-"],
                        [Utils.translate('compute.imageOverview.diskFormat'), imageDetail?.image.disk_format || "-"],
                        [Utils.translate('compute.imageOverview.containerFormat'), imageDetail?.image.container_format || "-"],
                        [Utils.translate('compute.imageOverview.createdAt'), imageDetail?.image?.created_at || "-"],
                        [Utils.translate('compute.imageOverview.updatedAt'), imageDetail?.image?.updated_at || "-"],
                    ]}
                    columns={8}
                />
            )
        },
        {
            label: Utils.translate('compute.imageOverview.security'),
            render: () => (
                <DetailTabPanel
                    rows={[
                        [Utils.translate('compute.imageOverview.owner'), imageDetail?.security?.owner || "-"],
                        [Utils.translate('compute.imageOverview.filename'), imageDetail?.security?.filename || "-"],
                        [Utils.translate('compute.imageOverview.visibility'), imageDetail?.security?.visibility || "-"],
                        [Utils.translate('compute.imageOverview.protected'), imageDetail?.security?.protected || "-"],
                        [Utils.translate('compute.imageOverview.checksum'), imageDetail?.security?.checksum || "-"],
                    ]}
                    columns={8}
                />
            )
        },
        {
            label: Utils.translate('compute.imageOverview.customProperties'),
            render: () => (
                <div style={{
                    height: '100%',
                    overflowY: 'auto',
                    maxHeight: 'calc(100vh - 300px)',
                    padding: '16px'
                }}>
                    {imageDetail?.custom_properties ?
                        <DetailTabPanel
                            rows={imageDetail?.custom_properties
                                ? Object.entries(imageDetail.custom_properties)
                                    .filter(([key]) => {
                                        const displayKey = key.replace(/_/g, ' ').replace(/\./g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                                        return displayKey !== 'Metadata';
                                    })
                                    .map(([key, value]) => {
                                        // Format the key for display
                                        const displayKey = key.replace(/_/g, ' ').replace(/\./g, ' ').replace(/\b\w/g, l => l.toUpperCase());

                                        // Handle different value types
                                        let displayValue;
                                        if (value === null || value === undefined) {
                                            displayValue = "-";
                                        } else if (typeof value === 'object') {
                                            displayValue = JSON.stringify(value, null, 2);
                                        } else if (Array.isArray(value)) {
                                            displayValue = value.length > 0 ? JSON.stringify(value, null, 2) : "None";
                                        } else {
                                            displayValue = value.toString();
                                        }

                                        return [displayKey, displayValue || "-"];
                                    })
                                : []
                            }
                            columns={8}
                        /> : (
                            <Typography>{Utils.translate('compute.imageOverview.notAvailable')}</Typography>
                        )
                    }
                </div>
            )
        },
    ].filter(Boolean); // removes undefined if fault doesn't exist

    if (imgDetailstatus === 'loading') return <ECPBackdrop open={true} />;



    return (
        <>
            <ECPGrid size={12}>
                <ECPGrid container size={12} columns={12} >
                    <ECPGrid container size={10} columns={10}
                        sx={{ justifyContent: "flex-start" }}>
                        <ECPBreadcrumb
                            pathname={`/compute/images/${imageDetail?.image?.name}`}
                            onNavigate={(path: any) => navigate(path)} />
                    </ECPGrid>
                    <ECPGrid size={12} >
                        <ECPDivider variant="fullWidth" />
                    </ECPGrid>
                </ECPGrid>
            </ECPGrid>

            {/* Error Alert */}
            {errorAlert && (
                <ECPGrid size={12} sx={{ mb: 2 }}>
                    <ECPAlert 
                        severity="error" 
                        message={errorAlert}
                        onClose={() => setErrorAlert(null)}
                        sx={{ width: '100%' }}
                    />
                </ECPGrid>
            )}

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
                            // boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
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
                                    textTransform: "uppercase",
                                    textAlign: "left",
                                }} />
                            ))}
                        </ECPDynamicTabs>
                    </ECPGrid>
                    <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
                        <TabPanel value={mainTab} index={0}>
                            <ECPGrid container columns={10} sx={{
                                alignItems: "stretch", height: "100%", font: "poppins"
                            }}>
                                <ECPGrid size={2} sx={{
                                    borderRight: 1, height: "100%",
                                    borderColor: "divider",
                                    // boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
                                    paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
                                }}>
                                    <ECPDynamicTabs value={subTab}
                                        onChange={handleSubChange} orientation="vertical"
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
                                                    textTransform: "uppercase",
                                                    textAlign: "left"
                                                }}
                                            />
                                        ))}
                                    </ECPDynamicTabs>

                                </ECPGrid>
                                <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                                    {
                                        subTabConfig?.map((tab: any, index) => (
                                            <TabPanel value={subTab} index={index} key={index} >
                                                {tab.render()}
                                            </TabPanel>
                                        ))
                                    }
                                </ECPGrid>
                            </ECPGrid>
                        </TabPanel>
                    </ECPGrid>
                </ECPGrid>
            </ECPGrid>

        </>
    );
};

export default ImageDetails;