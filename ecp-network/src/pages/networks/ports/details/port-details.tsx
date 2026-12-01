import { useEffect, useState } from "react";
import "./port-details.scss";

import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
    ECPBreadcrumb,
    ECPGrid,
    ECPDivider,
    DetailTabPanel,
    ECPBox,
    ECPTypography,
    ECPDynamicTabs,
    ECPDynamicTab,
    ECPBackdrop,
} from "ecp-design-system";
import {
    fetchPortDetails
} from "../../../../slices/network-port-details-slice";
import PortAllowedAddress from "./port-allowed-address";

type FixedIP = {
    ip_address: string;
    subnet_id: string;
};

type AttachedDevice = {
    attached_device_owner: string;
    attached_device_id: string;
};

type AllowedAddressPair = {
    ip_address_or_cidr: string;
    mac_address: string;
};

type SecurityGroup = {
    name: string;
    rules: string[];
};

type NetworkPortDetailsResponse = {
    name: string;
    id: string;
    network_name: string;
    network_id: string;
    project_id: string;
    mac_address: string;
    status: string;
    admin_state: string;
    port_security_enabled: string;
    dns_name: string;
    dns_assignment: string[];
    fixed_ips: FixedIP[];
    attached_device: AttachedDevice[];
    security_groups: SecurityGroup[];
    allowed_address_pairs: AllowedAddressPair[];
    vnic_type: string;
};

const NetworkPortDetails = () => {
    const { id } = useParams<{ id: string }>();
    const portId = id ?? "";
    const dispatch = useDispatch();
    const navigate = useNavigate();

    type RootState = ReturnType<typeof store.getState>;

    // Replace with your actual selector
    const portDetails = useSelector(
        (state: RootState) => state.networkPortDetailsReducer?.items?.data || []
    );
    const portStatus = useSelector(
        (state: RootState) => state.networkPortDetailsReducer?.status
    );

    const [portDetail, setPortDetail] = useState<NetworkPortDetailsResponse>();
    const [mainTab, setMainTab] = useState(0);
    const [subTab, setSubTab] = useState(0);
    const [loadingOperation, setLoadingOperation] = useState("");
    const currentItem = portDetail?.name || portDetail?.id;

    useEffect(() => {
        if (portStatus === "idle") {
            setLoadingOperation("Loading...");
            dispatch(fetchPortDetails({ PortId: portId }));
        } else if (portStatus === "succeeded") {
            setLoadingOperation(""); // Clear loading operation when succeeded
            const mappedPortData = {
                name: portDetails?.name,
                id: portDetails?.id,
                network_name: portDetails?.network_name,
                network_id: portDetails?.network_id,
                project_id: portDetails?.project_id,
                mac_address: portDetails?.mac_address,
                status: portDetails?.status,
                admin_state: portDetails?.admin_state,
                port_security_enabled: portDetails?.port_security_enabled,
                dns_name: portDetails?.dns_name,
                dns_assignment: portDetails?.dns_assignment,
                fixed_ips: portDetails?.fixed_ips,
                attached_device: portDetails?.attached_device,
                security_groups: portDetails?.security_groups,
                allowed_address_pairs: portDetails?.allowed_address_pairs,
                vnic_type: portDetails?.vnic_type,
            };

            setPortDetail(mappedPortData);
        } else if (portStatus === "failed") {
            setLoadingOperation(""); // Clear loading operation when failed
        } else if (portStatus === "loading") {
            setLoadingOperation("Loading...");
        }
    }, [portId, portStatus, portDetails, dispatch]);

    function TabPanel(props: {
        children?: React.ReactNode;
        index: number;
        value: number;
    }) {
        const { children, value, index, ...other } = props;
        return (
            <div
                style={{ height: "100%", overflow: "auto" }}
                role="tabpanel"
                hidden={value !== index}
                id={`tabpanel-${index}`}
                aria-labelledby={`tab-${index}`}
                {...other}
            >
                {value === index && (
                    <ECPBox
                        sx={{
                            height: "100%",
                            overflow: "auto",
                            "&::-webkit-scrollbar": {
                                display: "none",
                            },
                            msOverflowStyle: "none", // IE and Edge
                            scrollbarWidth: "none", // Firefox
                        }}
                    >
                        {children}
                    </ECPBox>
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
    };

    const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
        setSubTab(newValue);
    };

    const mainTabs = [
        "OVERVIEW",
        "ALLOWED ADDRESS PAIRS",
        // Add more main tabs as needed
    ];

    const subTabConfig = [
        // --- DETAILS ---
        {
            label: "DETAILS",
            render: () => (
                <DetailTabPanel
                    rows={[
                        ["Name", portDetail?.name || "-"],
                        ["ID", portDetail?.id || "-"],
                        ["Network Name", portDetail?.network_name || "-"],
                        ["Network ID",
                            portDetail?.network_id && portDetail?.network_name ? (
                                <Link
                                    to={`/network/networks/${portDetail.network_id}`}
                                    state={{ name: portDetail.network_name }}
                                    className="port-link-highlight"
                                >
                                    {portDetail.network_id}
                                </Link>
                            ) : "-"
                        ],
                        //["Network ID", portDetail?.network_id || "-"],
                        ["Project ID", portDetail?.project_id || "-"],
                        ["MAC Address", portDetail?.mac_address || "-"],
                        ["Status", portDetail?.status || "-"],
                        ["Admin State", portDetail?.admin_state || "-"],
                        ["Port Security Enabled", portDetail?.port_security_enabled || "-"],
                        ["DNS Name", portDetail?.dns_name || "-"],
                    ]}
                    columns={8}
                />
            ),
        },

        // --- DNS ASSIGNMENT ---
        {
            label: "DNS ASSIGNMENT",
            render: () =>
                portDetail?.dns_assignment?.length ? (
                    <DetailTabPanel
                        rows={portDetail.dns_assignment.map((dns, index) => [
                            `DNS ${index + 1}`,
                            dns || "-",
                        ])}
                        columns={8}
                    />
                ) : (
                    <ECPTypography>No DNS assignments found</ECPTypography>
                ),
        },

        // --- FIXED IPs ---
        {
            label: "FIXED IPs",
            render: () =>
                portDetail?.fixed_ips?.length ? (
                    <DetailTabPanel
                        rows={portDetail.fixed_ips.map((ip, index) => [
                            `Fixed IP ${index + 1}`,
                            <div key={index}>
                                <div>IP Address: {ip.ip_address || "-"}</div>
                                <div>Subnet ID: {
                                    ip?.subnet_id && portDetail?.network_id ? (
                                        <Link
                                            to={`/network/networks/${portDetail.network_id}`}
                                            state={{
                                                name: portDetail.network_name,
                                                activeTab: 'subnets',
                                                subnetId: ip?.subnet_id
                                            }}
                                            className="port-link-highlight"
                                        >
                                            {ip?.subnet_id}
                                        </Link>
                                    ) : (ip?.subnet_id || "-")
                                }</div>
                            </div>,
                        ])}
                        columns={8}
                    />
                ) : (
                    <ECPTypography>No fixed IPs found</ECPTypography>
                ),
        },

        // --- ATTACHED DEVICES ---
        {
            label: "ATTACHED DEVICES",
            render: () =>
                portDetail?.attached_device?.length ? (
                    <DetailTabPanel
                        rows={portDetail.attached_device.map((device, index) => [
                            `Device ${index + 1}`,
                            <div key={index}>
                                <div>Owner: {device.attached_device_owner || "-"}</div>
                                <div>Device ID: {device.attached_device_id || "-"}</div>
                            </div>,
                        ])}
                        columns={8}
                    />
                ) : (
                    <ECPTypography>No attached devices found</ECPTypography>
                ),
        },

        // --- SECURITY GROUPS ---
        {
            label: "SECURITY GROUPS",
            render: () =>
                portDetail?.security_groups?.length ? (
                    <DetailTabPanel
                        rows={portDetail.security_groups.map((group) => [
                            group?.name,
                            group?.rules?.map((rule, idx) => (
                                <span key={idx}>
                                    {rule}
                                    <br />
                                </span>
                            )),
                        ])}
                        columns={8}
                    />
                ) : (
                    <ECPTypography>No security groups found</ECPTypography>
                ),
        },

        {
            label: "BINDING",
            render: () => (
                <DetailTabPanel
                    rows={[["VNIC Type", portDetail?.vnic_type || "-"]]}
                    columns={8}
                />
            ),
        },
    ].filter(Boolean);

    return (
        <>
            <ECPBackdrop
                statusText={loadingOperation || "Loading..."}
                open={portStatus === "loading" || loadingOperation !== ""}
            />
            {/* Breadcrumb */}
            <ECPGrid size={12}>
                <ECPGrid container size={12} columns={12}>
                    <ECPGrid
                        container
                        size={10}
                        columns={10}
                        sx={{ justifyContent: "flex-start" }}
                    >
                        <ECPBreadcrumb
                            pathname={`/network/networks/${portDetail?.network_id}/${currentItem}`}
                            onNavigate={(path: any) => navigate(path)}
                        />
                    </ECPGrid>

                    <ECPGrid
                        container
                        size={2}
                        columns={2}
                        sx={{
                            justifyContent: "flex-end",
                            alignItems: "center",
                        }}
                    >
                    </ECPGrid>

                    {/* divider */}
                    <ECPGrid size={12}>
                        <ECPDivider variant="fullWidth" />
                    </ECPGrid>
                </ECPGrid>
            </ECPGrid>

            {/* Detail Section */}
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
                            {portDetail && (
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
                        <TabPanel value={mainTab} index={1}>
                            <PortAllowedAddress
                                allowedAddressPairs={portDetail?.allowed_address_pairs || []}
                                portId={portId}
                            />
                        </TabPanel>
                    </ECPGrid>
                </ECPGrid>
            </ECPGrid>
        </>
    );
};

export default NetworkPortDetails;
