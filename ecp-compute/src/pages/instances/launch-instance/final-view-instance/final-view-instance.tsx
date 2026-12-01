import { ECPAlert, ECPBox, ECPButton, ECPGrid, ECPMuiIcon, ECPTypography } from 'ecp-design-system';
import './final-view-instance.scss';
import { Utils } from "ecp-utils-lib";
import { Chip, Table } from '@mui/material';
import { useEffect, useRef } from 'react';

export interface LaunchInstancePayload {
    instance_name: string,
    description: string,
    availability_zone: string,
    count: number,
    boot_source: string,
    image_id: string,
    snapshot_id: string,
    volume_id: string,
    volume_snapshot_id: string,
    create_new_volume: boolean,
    volume_size_gb: number,
    delete_volume_on_terminate: boolean,
    volume_type: string,
    flavor_id: string,
    networks: Array<string>,
    ports: Array<string>,
    security_groups: Array<string>,
    keypair: string,
    user_data: string,
    disk_partition: string,
    config_drive: boolean,
    server_group: string,
    metadata: any,
    scheduler_hints: any,
    tags: Array<string>,
}

interface FinalViewInstanceProps {
    finalInfo: any;
    isError?: boolean;
    errorMessage?: string;
    onEdit: () => void;
    onSubmit: (property: LaunchInstancePayload) => void;
}

const FinalViewInstance = (props: FinalViewInstanceProps) => {
    const dataContainer = useRef<any>(null);
    const sourceColumns: any = {
        image: [
            {
                id: 'name',
                label: 'Name'
            },
            {
                id: 'type',
                label: 'Type',
            },
            {
                id: 'status',
                label: 'Status',
            },
            {
                id: 'visibility',
                label: 'Visibility',
            },
            {
                id: 'protected',
                label: 'Protection',
            },
            {
                id: 'disk_format',
                label: 'Disk Format',
            },
            {
                id: 'size',
                label: 'Size',
            }
        ],
        instance_snapshot: [
            {
                id: 'name',
                label: 'Name'
            },
            {
                id: 'os_type',
                label: 'OS Name',
            },
            {
                id: 'type',
                label: 'Type',
            },
            {
                id: 'status',
                label: 'Status',
            },
            {
                id: 'visibility',
                label: 'Visibility',
            },
            {
                id: 'protected',
                label: 'Protection',
            },
            {
                id: 'disk_format',
                label: 'Disk Format',
            },
            {
                id: 'size',
                label: 'Size',
            }
        ],
        volume: [
            {
                id: 'name',
                label: 'Name'
            },
            {
                id: 'description',
                label: 'Description',
            },
            {
                id: 'status',
                label: 'Status',
            },
            {
                id: 'availability_zone',
                label: 'Availability Zones',
            },
            {
                id: 'volume_type',
                label: 'Volume Type(s)',
            },
            {
                id: 'has_snapshots',
                label: 'Has Snapshot',
            }
        ],
        volume_snapshot: [
            {
                id: 'name',
                label: 'Name'
            },
            {
                id: 'description',
                label: 'Description',
            },
            {
                id: 'size',
                label: 'Size',
            },
            {
                id: 'status',
                label: 'Status',
            },
            {
                id: 'group_snapshot_name',
                label: 'Group Snapshot Name'
            },
            {
                id: 'volume_name',
                label: 'Volume Name'
            }
        ]
    };

    const flavorColumns: any[] = [
        {
            id: 'name',
            label: 'Name'
        },
        {
            id: 'vcpus',
            label: 'VCPUs',
        },
        {
            id: 'ram',
            label: 'RAM',
        },
        {
            id: 'disk',
            label: 'Total Disk',
        },
        {
            id: 'ephemeral',
            label: 'Ephemeral Disk',
        },
        {
            id: 'public',
            label: 'Public',
        }
    ];

    const keyPairColumns: any[] = [
        {
            id: 'name',
            label: 'Name'
        },
        {
            id: 'type',
            label: 'Type',
        }
    ];

    const serverGroupColumns: any[] = [
        {
            id: 'name',
            label: 'Name'
        },
        {
            id: 'policy',
            label: 'Policy',
        }
    ];

    const networkColumns: any[] = [
        {
            id: 'name',
            label: 'Network'
        },
        {
            id: 'subnets_associated',
            label: 'Subnets Associated',
        },
        {
            id: 'shared',
            label: 'Shared',
        },
        {
            id: 'admin_state',
            label: 'Admin State',
        },
        {
            id: 'status',
            label: 'Status',
        }
    ];

    const networkPotalcolumns: any[] = [
        {
            id: 'name',
            label: 'Name'
        },
        {
            id: 'ip',
            label: 'IP',
        },
        {
            id: 'admin_state',
            label: 'Admin State',
        },
        {
            id: 'status',
            label: 'Status',
        }
    ];

    const securityGroupColumns: any[] = [
        {
            id: 'name',
            label: 'Name'
        },
        {
            id: 'description',
            label: 'Description',
        }
    ];

    useEffect(() => {
        if (props.isError) {
            if (dataContainer.current) dataContainer.current.style.height = "calc(100vh - 476px)";
        } else {
            if (dataContainer.current) dataContainer.current.style.height = "calc(100vh - 350px)";
        }
    }, [props.isError])

    const generatePayload = () => {
        // Generate default metadata based on instanceType and gpuRequired
        const instanceType = props.finalInfo.detailsInfo.type; // 'baremetal' or 'vm'
        const gpuRequired = props.finalInfo.detailsInfo.gpuRequired; // 'yes' or 'no'

        // Use a map to build metadata and avoid duplicates
        const metadataMap: { [key: string]: string } = {};

        // Add default metadata first
        if (instanceType === 'baremetal') {
            metadataMap['instance-type'] = 'baremetal';
            metadataMap['Resources-GPU'] = gpuRequired === 'yes' ? 'yes' : 'no';
        } else if (instanceType === 'vm' && gpuRequired === 'yes') {
            metadataMap['Resources-GPU'] = 'yes';
        }

        // Add user-provided metadata (user values override defaults)
        props.finalInfo.optionalInfo.metadata.forEach((metadata: any) => {
            metadataMap[metadata.key] = metadata.value;
        });

        // Final metadata object for payload
        const finalMetadata = metadataMap;

        const schedulerHints = props.finalInfo.optionalInfo.schedularHints.reduce((data: any, currentSchedularHints: any) => {
            data[currentSchedularHints.key] = currentSchedularHints.value;
            return data;
        }, {})

        const getSizeInGB = (size: any): number => {
            if (size === null || size === undefined || size === '') {
                return 0;
            }

            const value = parseFloat(String(size));

            if (Number.isNaN(value)) {
                return 0;
            }

            const unit = String(size).toUpperCase();

            let sizeInGB = value;

            if (unit.includes('MB')) {
                sizeInGB = value / 1024;
            } else if (unit.includes('TB')) {
                sizeInGB = value * 1024;
            }

            return Math.ceil(sizeInGB);
        };

        const payload: LaunchInstancePayload = {
            // instance_name: props.finalInfo.detailsInfo.type === 'baremetal'
            //     ? `${props.finalInfo.detailsInfo.instanceName.value}-Baremetal`
            //     : props.finalInfo.detailsInfo.instanceName.value,
            instance_name: props.finalInfo.detailsInfo.instanceName.value,
            description: props.finalInfo.detailsInfo.description.value,
            availability_zone: props.finalInfo.detailsInfo.availabilityZone.value,
            count: parseInt(props.finalInfo.detailsInfo.count.value),
            boot_source: props.finalInfo.resourcesInfo.source.bootSource,
            create_new_volume: props.finalInfo.resourcesInfo.source.isCreateNewVolume === 'yes',
            delete_volume_on_terminate: props.finalInfo.resourcesInfo.source.isDeleteVolumeOnInstanceDelete === 'yes',
            volume_type: props.finalInfo.resourcesInfo.source.volumeType,
            volume_size_gb: (props.finalInfo.resourcesInfo.source.bootSource === 'volume' || props.finalInfo.resourcesInfo.source.bootSource === 'volume_snapshot')
                ? getSizeInGB(props.finalInfo.resourcesInfo.source.allocated[0].size)
                : parseInt(props.finalInfo.resourcesInfo.source.volumeSize.split(' ')[0]), image_id: props.finalInfo.resourcesInfo.source.bootSource === 'image' ? props.finalInfo.resourcesInfo.source.allocated[0].id : null,
            snapshot_id: props.finalInfo.resourcesInfo.source.bootSource === 'instance_snapshot' ? props.finalInfo.resourcesInfo.source.allocated[0].id : null,
            volume_id: props.finalInfo.resourcesInfo.source.bootSource === 'volume' ? props.finalInfo.resourcesInfo.source.allocated[0].id : null,
            volume_snapshot_id: props.finalInfo.resourcesInfo.source.bootSource === 'volume_snapshot' ? props.finalInfo.resourcesInfo.source.allocated[0].id : null,
            flavor_id: props.finalInfo.resourcesInfo.flavor.allocated[0].id,
            keypair: props.finalInfo.resourcesInfo.keyPair.allocated.length === 1 ? props.finalInfo.resourcesInfo.keyPair.allocated[0].id : null,
            server_group: props.finalInfo.resourcesInfo.serverGroup.allocated.length === 1 ? props.finalInfo.resourcesInfo.serverGroup.allocated[0].id : null,
            networks: props.finalInfo.networkingInfo.networks.allocated.map((info: any) => info.id),
            ports: props.finalInfo.networkingInfo.networkPorts.allocated.length > 0 ? props.finalInfo.networkingInfo.networkPorts.allocated.map((info: any) => info.id) : [],
            security_groups: props.finalInfo.networkingInfo.securityGroups.allocated.length > 0 ? props.finalInfo.networkingInfo.securityGroups.allocated.map((info: any) => info.security_group_id) : [],
            disk_partition: props.finalInfo.optionalInfo.configration.diskPartition,
            config_drive: props.finalInfo.optionalInfo.configration.configDrive,
            user_data: props.finalInfo.optionalInfo.configration.userData,
            metadata: finalMetadata,
            scheduler_hints: schedulerHints,
            tags: props.finalInfo.detailsInfo.type === 'baremetal' ? ["baremetal"] : []
        };
        props.onSubmit(payload);
    }



    return (
        <>
            <ECPGrid container sx={{ padding: "16px" }}>
                <ECPGrid size={6}>
                    <ECPTypography sx={{ fontSize: "22px", fontWeight: "700", padding: "12px" }}>
                        {props.finalInfo.detailsInfo.type === 'baremetal' ? 'Bare Metal Summary' : 'Instance Summary'}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid size={6} textAlign={"end"} sx={{ display: "flex" }}>
                    <ECPBox sx={{ width: "100%", position: "relative", top: "12px" }}>
                        <ECPButton
                            label={"EDIT"}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Edit" />}
                            size="small"
                            sx={{ width:"auto",
                                  marginRight: "10px" 
                                }}
                            onClick={() => props.onEdit()}
                        />
                        <ECPButton
                            label={props.finalInfo.detailsInfo.type === 'baremetal' ? Utils.translate('compute.launchInstance.LaunchBaremetal') : Utils.translate('compute.launchInstance.launchInstanceCaps')}
                            //variant="outlined"
                            startIcon={<ECPMuiIcon iconName="CloudUpload" />}
                            size="small"
                            sx={{width:"auto",  }}
                            onClick={generatePayload}
                        />
                    </ECPBox>
                </ECPGrid>
            </ECPGrid>
            {props.isError &&
                <ECPAlert
                    severity={'error'}
                    title='Error'
                    message={props.errorMessage}
                    showCloseButton={false}
                    sx={{ width: "95%", marginLeft: "20px", marginBottom: "15px" }}
                />
            }
            <ECPBox ref={dataContainer} sx={{ margin: "0 20px 20px 20px", border: "1px solid #000", padding: "25px 20px", borderRadius: "10px", height: "calc(100vh - 350px)", overflow: "auto" }}>
                <ECPBox>
                    <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                        Details
                    </ECPTypography>
                    <ECPGrid container sx={{ padding: "8px 0", borderBottom: "2px solid #dcdcdc" }}>
                        <ECPGrid size={2}>
                            <ECPTypography sx={{ textAlign: "end", marginRight: "35px" }}>Name</ECPTypography>
                        </ECPGrid>
                        <ECPGrid size={8}>
                            <ECPTypography>
                                {props.finalInfo.detailsInfo.type === 'baremetal'
                                    ? props.finalInfo.detailsInfo.instanceName.value
                                    : props.finalInfo.detailsInfo.instanceName.value}
                            </ECPTypography>
                        </ECPGrid>
                    </ECPGrid>
                    <ECPGrid container sx={{ padding: "8px 0", borderBottom: "2px solid #dcdcdc" }}>
                        <ECPGrid size={2}>
                            <ECPTypography sx={{ textAlign: "end", marginRight: "35px" }}>Description</ECPTypography>
                        </ECPGrid>
                        <ECPGrid size={8}>
                            <ECPTypography>{props.finalInfo.detailsInfo.description.value}</ECPTypography>
                        </ECPGrid>
                    </ECPGrid>
                    <ECPGrid container sx={{ padding: "8px 0", borderBottom: "2px solid #dcdcdc" }}>
                        <ECPGrid size={2}>
                            <ECPTypography sx={{ textAlign: "end", marginRight: "35px" }}>Availability Zone</ECPTypography>
                        </ECPGrid>
                        <ECPGrid size={8}>
                            <ECPTypography>{props.finalInfo.detailsInfo.availabilityZone.value}</ECPTypography>
                        </ECPGrid>
                    </ECPGrid>
                    <ECPGrid container sx={{ padding: "8px 0", borderBottom: "2px solid #dcdcdc" }}>
                        <ECPGrid size={2}>
                            <ECPTypography sx={{ textAlign: "end", marginRight: "35px" }}>Count</ECPTypography>
                        </ECPGrid>
                        <ECPGrid size={8}>
                            <ECPTypography>{props.finalInfo.detailsInfo.count.value}</ECPTypography>
                        </ECPGrid>
                    </ECPGrid>
                </ECPBox>

                <ECPBox sx={{ marginTop: "15px" }}>
                    <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                        Source
                    </ECPTypography>
                    <Table sx={{ '& thead th:nth-child(1)': { width: '40%' } }}>
                        <thead>
                            <tr style={{ background: "#dcdcdc" }}>
                                {
                                    sourceColumns[props.finalInfo.resourcesInfo.source.bootSource].map((colunm: any) => {
                                        return <th style={{ width: "auto", padding: "10px 0" }}>{colunm.label}</th>
                                    })
                                }
                            </tr>
                        </thead>
                        <tbody>
                            {
                                props.finalInfo.resourcesInfo.source.allocated.map((row: any) => {
                                    return (
                                        <tr key={row.name} style={{ borderBottom: "2px solid #dcdcdc" }}>
                                            {
                                                sourceColumns[props.finalInfo.resourcesInfo.source.bootSource].map((colunm: any) => {
                                                    return (
                                                        <td style={{ padding: "10px 0", textAlign: "center" }}>{row[colunm.id]}</td>
                                                    )
                                                })
                                            }
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </Table>
                </ECPBox>

                <ECPBox sx={{ marginTop: "15px" }}>
                    <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                        Flavor
                    </ECPTypography>
                    <Table sx={{ '& thead th:nth-child(1)': { width: '40%' } }}>
                        <thead>
                            <tr style={{ background: "#dcdcdc" }}>
                                {
                                    flavorColumns.map((colunm: any) => {
                                        return <th style={{ width: "auto", padding: "10px 0" }}>{colunm.label}</th>
                                    })
                                }
                            </tr>
                        </thead>
                        <tbody>
                            {
                                props.finalInfo.resourcesInfo.flavor.allocated.map((row: any) => {
                                    return (
                                        <tr key={row.name} style={{ borderBottom: "2px solid #dcdcdc" }}>
                                            {
                                                flavorColumns.map((colunm: any) => {
                                                    return (
                                                        <td style={{ padding: "10px 0", textAlign: "center" }}>{row[colunm.id]}</td>
                                                    )
                                                })
                                            }
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </Table>
                </ECPBox>
                {
                    props.finalInfo.resourcesInfo.keyPair.allocated.length > 0 &&
                    <ECPBox sx={{ marginTop: "15px" }}>
                        <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                            Key Pair
                        </ECPTypography>
                        <Table sx={{ '& thead th:nth-child(1)': { width: '40%' } }}>
                            <thead>
                                <tr style={{ background: "#dcdcdc" }}>
                                    {
                                        keyPairColumns.map((colunm: any) => {
                                            return <th style={{ width: "auto", padding: "10px 0" }}>{colunm.label}</th>
                                        })
                                    }
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    props.finalInfo.resourcesInfo.keyPair.allocated.map((row: any) => {
                                        return (
                                            <tr key={row.name} style={{ borderBottom: "2px solid #dcdcdc" }}>
                                                {
                                                    keyPairColumns.map((colunm: any) => {
                                                        return (
                                                            <td style={{ padding: "10px 0", textAlign: "center" }}>{row[colunm.id]}</td>
                                                        )
                                                    })
                                                }
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                    </ECPBox>
                }

                {
                    props.finalInfo.resourcesInfo.serverGroup.allocated.length > 0 &&
                    <ECPBox sx={{ marginTop: "15px" }}>
                        <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                            Server Groups
                        </ECPTypography>
                        <Table sx={{ '& thead th:nth-child(1)': { width: '40%' } }}>
                            <thead>
                                <tr style={{ background: "#dcdcdc" }}>
                                    {
                                        serverGroupColumns.map((colunm: any) => {
                                            return <th style={{ width: "auto", padding: "10px 0" }}>{colunm.label}</th>
                                        })
                                    }
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    props.finalInfo.resourcesInfo.serverGroup.allocated.map((row: any) => {
                                        return (
                                            <tr key={row.name} style={{ borderBottom: "2px solid #dcdcdc" }}>
                                                {
                                                    serverGroupColumns.map((colunm: any) => {
                                                        return (
                                                            <td style={{ padding: "10px 0", textAlign: "center" }}>{row[colunm.id]}</td>
                                                        )
                                                    })
                                                }
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                    </ECPBox>
                }

                <ECPBox sx={{ marginTop: "15px" }}>
                    <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                        Network
                    </ECPTypography>
                    <Table sx={{ '& thead th:nth-child(1)': { width: '40%' } }}>
                        <thead>
                            <tr style={{ background: "#dcdcdc" }}>
                                {
                                    networkColumns.map((colunm: any) => {
                                        return <th style={{ width: "auto", padding: "10px 0" }}>{colunm.label}</th>
                                    })
                                }
                            </tr>
                        </thead>
                        <tbody>
                            {
                                props.finalInfo.networkingInfo.networks.allocated.map((row: any) => {
                                    return (
                                        <tr key={row.name} style={{ borderBottom: "2px solid #dcdcdc" }}>
                                            {
                                                networkColumns.map((colunm: any) => {
                                                    return (
                                                        <td style={{ padding: "10px 0", textAlign: "center" }}>{row[colunm.id]}</td>
                                                    )
                                                })
                                            }
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </Table>
                </ECPBox>

                {
                    props.finalInfo.networkingInfo.networkPorts.allocated.length > 0 &&
                    <ECPBox sx={{ marginTop: "15px" }}>
                        <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                            Network Port
                        </ECPTypography>
                        <Table sx={{ '& thead th:nth-child(1)': { width: '40%' } }}>
                            <thead>
                                <tr style={{ background: "#dcdcdc" }}>
                                    {
                                        networkPotalcolumns.map((colunm: any) => {
                                            return <th style={{ width: "auto", padding: "10px 0" }}>{colunm.label}</th>
                                        })
                                    }
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    props.finalInfo.networkingInfo.networkPorts.allocated.map((row: any) => {
                                        return (
                                            <tr key={row.name} style={{ borderBottom: "2px solid #dcdcdc" }}>
                                                {
                                                    networkPotalcolumns.map((colunm: any) => {
                                                        return (
                                                            <td style={{ padding: "10px 0", textAlign: "center" }}>{row[colunm.id]}</td>
                                                        )
                                                    })
                                                }
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                    </ECPBox>
                }

                {
                    props.finalInfo.networkingInfo.securityGroups.allocated.length > 0 &&
                    <ECPBox sx={{ marginTop: "15px" }}>
                        <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                            Security Groups
                        </ECPTypography>
                        <Table sx={{ '& thead th:nth-child(1)': { width: '40%' } }}>
                            <thead>
                                <tr style={{ background: "#dcdcdc" }}>
                                    {
                                        securityGroupColumns.map((colunm: any) => {
                                            return <th style={{ width: "auto", padding: "10px 0" }}>{colunm.label}</th>
                                        })
                                    }
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    props.finalInfo.networkingInfo.securityGroups.allocated.map((row: any) => {
                                        return (
                                            <tr key={row.name} style={{ borderBottom: "2px solid #dcdcdc" }}>
                                                {
                                                    securityGroupColumns.map((colunm: any) => {
                                                        return (
                                                            <td style={{ padding: "10px 0", textAlign: "center" }}>{row[colunm.id]}</td>
                                                        )
                                                    })
                                                }
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </Table>
                    </ECPBox>
                }

                {
                    (props.finalInfo.optionalInfo.metadata.length > 0 || props.finalInfo.detailsInfo.type === 'baremetal' || (props.finalInfo.detailsInfo.type === 'vm' && props.finalInfo.detailsInfo.gpuRequired === 'yes')) &&
                    <ECPBox sx={{ marginTop: "15px" }}>
                        <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                            Metadata
                        </ECPTypography>
                        <ECPBox sx={{ padding: "10px", background: "#dcdcdc" }}>
                            {
                                (() => {
                                    // Build the final metadata display (including defaults, avoiding duplicates)
                                    const instanceType = props.finalInfo.detailsInfo.type;
                                    const gpuRequired = props.finalInfo.detailsInfo.gpuRequired;
                                    const metadataMap: { [key: string]: string } = {};

                                    // Add default metadata first
                                    if (instanceType === 'baremetal') {
                                        metadataMap['instance-type'] = 'baremetal';
                                        metadataMap['Resources-GPU'] = gpuRequired === 'yes' ? 'yes' : 'no';
                                    } else if (instanceType === 'vm' && gpuRequired === 'yes') {
                                        metadataMap['Resources-GPU'] = 'yes';
                                    }

                                    // Add user-provided metadata (user values override defaults)
                                    props.finalInfo.optionalInfo.metadata.forEach((metadata: any) => {
                                        metadataMap[metadata.key] = metadata.value;
                                    });

                                    // Convert map back to array for display
                                    const displayMetadata = Object.entries(metadataMap).map(([key, value]) => ({
                                        key,
                                        value
                                    }));

                                    return <>
                                        {displayMetadata.map((metadata: any) => (
                                            <Chip key={`${metadata.key}-${metadata.value}`} label={`${metadata.key}=${metadata.value}`} color="primary" variant="outlined" sx={{ background: "#fff", margin: "10px" }} />
                                        ))}
                                    </>
                                })()
                            }
                        </ECPBox>
                    </ECPBox>
                }

                {
                    props.finalInfo.optionalInfo.schedularHints.length > 0 &&
                    <ECPBox sx={{ marginTop: "15px" }}>
                        <ECPTypography sx={{ color: "rgb(0, 129, 167)", fontSize: "20px", fontWeight: "500", marginBottom: "10px" }}>
                            Scheduler Hints
                        </ECPTypography>
                        <ECPBox sx={{ padding: "10px", background: "#dcdcdc" }}>
                            {
                                props.finalInfo.optionalInfo.schedularHints.map((schedularHint: any) => {
                                    return <Chip label={`${schedularHint.key}=${schedularHint.value}`} color="primary" variant="outlined" sx={{ background: "#fff", margin: "10px" }} />
                                })
                            }
                        </ECPBox>
                    </ECPBox>
                }
            </ECPBox>
        </>
    )
}

export default FinalViewInstance;