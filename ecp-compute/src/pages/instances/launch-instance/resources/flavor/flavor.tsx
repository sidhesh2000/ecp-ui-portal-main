import { ECPButton, ECPDonutChart, ECPGrid, ECPMuiIcon, ECPTable, ECPTableSearch, ECPTypography, ECPTooltip } from 'ecp-design-system';
import './flavor.scss'
import { Utils, sortTableData, applyClientSideFilters, applyPagination, convertSizeToBytes } from 'ecp-utils-lib';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchFlavorList } from '../../../../../slices/flavor-slice';
import { fetchFlaverQuotaInfo } from '../../../../../slices/launch-instance-silce';

interface FlavorProps {
    SupportingParamInfo: any;
    FlavorInfo: { allocated: Array<any> };
    setFlavorInfo: (property: { allocated: Array<any> }) => void;
}

const Flavor = (props: FlavorProps) => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;
    const instanceType = useSelector((state: RootState) => state.launchInstanceReducer.instanceType);
    const gpuRequired = useSelector((state: RootState) => state.launchInstanceReducer.gpuRequired);
    const flavorList = useSelector((state: RootState) => state.flavorReducer.items?.data);
    const flavorListStatus = useSelector((state: RootState) => state.flavorReducer.status);
    const flavorQuotaInfo = useSelector((state: RootState) => state.launchInstanceReducer.flaverQuotaInfo?.data);
    // const flaverQuotaInfoStatus = useSelector((state: RootState) => state.launchInstanceReducer.flaverQuotaInfoStatus);
    const quotaGraphInfoConst = [
        {
            heading: `Total Instances (${'00'} Max)`,
            color: '#B7EAF4',
            currentUsege: '0',
            added: '0',
            remaining: '0'
        },
        {
            heading: `Total VCPUs (${'00'} Max)`,
            color: '#FFD1C1',
            currentUsege: '0',
            added: '0',
            remaining: '0'
        },
        {
            heading: `Total RAM (${'00'} Max)`,
            color: '#D5F0C1',
            currentUsege: '0',
            added: '0',
            remaining: '0'
        },
        {
            heading: `Total Volumes (${'00'} Max)`,
            color: '#E1C9F7',
            currentUsege: '0',
            added: '0',
            remaining: '0'
        },
        {
            heading: `Total Volume Storage (${'00'} Max)`,
            color: '#F9C6D1',
            currentUsege: '0',
            added: '0',
            remaining: '0'
        }
    ];
    const isInitialMount = useRef(true);
    const [quotaGraphInfo, setQuotaGraphInfo] = useState(quotaGraphInfoConst);
    const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: false,
            label: 'Name'
        },
        {
            id: 'vcpus',
            type: 'text',
            disablePadding: false,
            label: 'VCPUs',
        },
        {
            id: 'ram',
            type: 'text',
            disablePadding: false,
            label: 'RAM',
        },
        {
            id: 'disk',
            type: 'text',
            disablePadding: false,
            label: 'Total Disk',
        },
        {
            id: 'ephemeral',
            type: 'text',
            disablePadding: false,
            label: 'Ephemeral Disk',
        },
        {
            id: 'public',
            type: 'text',
            disablePadding: false,
            label: 'Public',
        },
        {
            label: '',
            id: 'action',
            type: 'text',
            disablePadding: false
        }
    ];
    const columns1: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: false,
            label: 'Name'
        },
        {
            id: 'vcpus',
            type: 'text',
            disablePadding: false,
            label: 'VCPUs',
        },
        {
            id: 'ram',
            type: 'text',
            disablePadding: false,
            label: 'RAM',
        },
        {
            id: 'disk',
            type: 'text',
            disablePadding: false,
            label: 'Total Disk',
        },
        {
            id: 'ephemeral',
            type: 'text',
            disablePadding: false,
            label: 'Ephemeral Disk',
        },
        {
            id: 'public',
            type: 'text',
            disablePadding: false,
            label: 'Public',
        },
        {
            label: '',
            id: 'action',
            type: 'action',
            disablePadding: false
        }
    ];
    const [allAvailableFlavorList, setAllAvailableFlavorList] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [availableFlavorList, setAvailableFlavorList] = useState([] as any);
    const [allocatedFlavorList, setAllocatedFlavorList] = useState(props.FlavorInfo?.allocated || []);

    const [payload, setPayload] = useState<{ allocated: Array<any> }>({ allocated: props.FlavorInfo?.allocated || [] });
    useEffect(() => {
        if (flavorListStatus === 'idle') {
            dispatch(fetchFlavorList({ refresh: false }));
        } else if (flavorListStatus === "succeeded" && flavorList) {
            let formattedRows = flavorList?.filter((flavor: any) => allocatedFlavorList.findIndex((itemInfo: any) => itemInfo.id === flavor.id) === -1).map((item: any) => item);

            // Apply instanceType and GPU filtering early
            formattedRows = formattedRows.filter((flavor: any) => {
                const name = flavor.name?.toLowerCase() || '';

                if (instanceType === 'baremetal') {
                    // For baremetal instances
                    if (gpuRequired === 'yes') {
                        // Baremetal with GPU - only metal.gpu, exclude plain metal
                        return name.includes('metal.gpu');
                    } else {
                        // Baremetal without GPU - metal but NOT metal.gpu
                        return name.includes('metal') && !name.includes('metal.gpu');
                    }
                } else {
                    // For non-baremetal (VM) instances
                    if (gpuRequired === 'yes') {
                        // VM with GPU - include gpu but exclude metal
                        return name.includes('gpu') && !name.includes('metal');
                    } else {
                        // VM without GPU - no filter needed
                        // return true;
                        return !name.includes('gpu') && !name.includes('metal');
                    }
                }
            });

            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage);
            let flavorQuotaPayload = {}
            if (formattedRows.length > 0) {
                // Only set default allocation if no flavors are currently allocated
                if (allocatedFlavorList?.length === 0) {
                    setPayload({
                        ...payload,
                        allocated: [...[formattedRows[0] as never]]
                    });
                    const currentAllocated = allocatedFlavorList.length > 0 ? allocatedFlavorList[0] : [];
                    setAllocatedFlavorList(currentAllocated);
                }

                // Use actual props values for quota calculation
                const count = props?.SupportingParamInfo?.count || 0;
                const volumesAdded = props?.SupportingParamInfo?.volumes_added || 0;
                const volumeGibAdded = props?.SupportingParamInfo?.volume_gib_added || 0;
                flavorQuotaPayload = {
                    "flavor_id": allocatedFlavorList?.length ? allocatedFlavorList[0]?.id : formattedRows[0]?.id,
                    "count": allocatedFlavorList?.length ? count : 0,
                    "volumes_added": volumesAdded,
                    "volume_gib_added": volumeGibAdded
                };
                dispatch(fetchFlaverQuotaInfo(flavorQuotaPayload));
            }
            setAllAvailableFlavorList(formattedRows);
            setAvailableFlavorList(formattedRows?.slice(start, end));
        }
    }, [flavorListStatus, dispatch]);

    useEffect(() => {
        if (flavorQuotaInfo) {
            const tempQuotaGraphInfo = flavorQuotaInfo.map((quotaInfo: any) => {
                let flavorQuota = quotaGraphInfo.find((fqInfo: any) => fqInfo?.heading.toLowerCase().indexOf(quotaInfo.title.toLowerCase()) !== -1);
                if (flavorQuota) {
                    flavorQuota.heading = `${quotaInfo.title} (${quotaInfo.max} Max)`;
                    flavorQuota.currentUsege = quotaInfo.current;
                    flavorQuota.added = quotaInfo.added;
                    flavorQuota.remaining = quotaInfo.remaining;
                }
                return flavorQuota;
            });
            setQuotaGraphInfo([...tempQuotaGraphInfo]);
        }
    }, [flavorQuotaInfo])

    useEffect(() => {
        const filtered = applyClientSideFilters(allAvailableFlavorList, activeFilters);
        setFilteredData(filtered);
        // setPageNumber(pageNumber);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAvailableFlavorList(paginated);
    }, [allAvailableFlavorList, activeFilters, pageNumber, rowsPerPage]);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return
        }
        props.setFlavorInfo(payload);
    }, [payload]);

    // Sync allocatedFlavorList with payload to ensure proper state management
    useEffect(() => {
        if (allocatedFlavorList.length > 0) {
            setPayload({
                ...payload,
                allocated: [...allocatedFlavorList]
            });
        } else {
            setPayload({
                ...payload,
                allocated: []
            });
        }
    }, [allocatedFlavorList]);

    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            // Custom sorting for ram, disk, and ephemeral fields
            let sorted = allAvailableFlavorList;
            if (orderBy === 'ram' || orderBy === 'disk' || orderBy === 'ephemeral' || orderBy === "vcpus") {
                sorted = [...allAvailableFlavorList].sort((a, b) => {
                    const aBytes = convertSizeToBytes(a[orderBy]?.toString() || '0');
                    const bBytes = convertSizeToBytes(b[orderBy]?.toString() || '0');
                    return order === 'asc' ? aBytes - bBytes : bBytes - aBytes;
                });
            } else {
                sorted = sortTableData(allAvailableFlavorList, order, orderBy);
            }
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAvailableFlavorList(paginated);
            return setAllAvailableFlavorList(sorted);
        }
    }

    //Client search
    const getSearchDetail = (data: any) => {
        if (!data || data.length === 0) {
            setActiveFilters([]);
            setPageNumber(1);
            return;
        }
        // Convert search data to filter format
        const newFilters = data.map((item: any) => ({
            id: Date.now() + Math.random(), // Unique ID
            column: item.column,
            value: item.value
        }));
        // **KEY CHANGE**: Set new filters (this will trigger useEffect to apply filtering)
        setActiveFilters(newFilters);
        setPageNumber(1);
    }

    const updateAllocatedFlavorList = (flavor: any, action: string) => {
        let flavorQuotaPayload = {};
        if (action === 'add') {
            const tempAvailableFlavorList = availableFlavorList;
            tempAvailableFlavorList.splice(tempAvailableFlavorList.findIndex((flavorItem: any) => flavorItem.id === flavor.id), 1);
            setAvailableFlavorList([...tempAvailableFlavorList, ...allocatedFlavorList]);
            setAllAvailableFlavorList([...allAvailableFlavorList, ...allocatedFlavorList].filter((row: any) => row?.id !== flavor.id));
            setAllocatedFlavorList([...[flavor as never]]);
            setPayload({
                ...payload,
                allocated: [...[flavor as never]]
            });

            // Use actual props values for quota calculation
            const count = props?.SupportingParamInfo?.count || 0;
            const volumesAdded = props?.SupportingParamInfo?.volumes_added || 0;
            const volumeGibAdded = props?.SupportingParamInfo?.volume_gib_added || 0;

            flavorQuotaPayload = {
                "flavor_id": flavor.id,
                "count": count,
                "volumes_added": volumesAdded,
                "volume_gib_added": volumeGibAdded
            };
            dispatch(fetchFlaverQuotaInfo(flavorQuotaPayload));

        } else {
            // const tempAllocatedFlavorList = allocatedFlavorList;
            // const tempAvailableFlavorList = availableFlavorList;
            // tempAllocatedFlavorList.splice(tempAllocatedFlavorList.findIndex((flavorItem: any) => flavorItem.id === flavor.id), 1);
            // setAllocatedFlavorList([...tempAllocatedFlavorList]);
            // tempAvailableFlavorList.splice(flavorList.findIndex((flavorItem: any) => flavorItem.id === flavor.id), 0, flavor);
            // setAvailableFlavorList([...tempAvailableFlavorList]);
            // const tempAllAvailableFlavorList = [...allAvailableFlavorList];
            // tempAllAvailableFlavorList.splice(tempAllocatedFlavorList.findIndex((flavorItem: any) => flavorItem.id === flavor.id), 0, flavor);
            // setAllAvailableFlavorList(tempAllAvailableFlavorList);

            // Remove from allocated list
            const tempAllocatedFlavorList = [...allocatedFlavorList];
            tempAllocatedFlavorList.splice(tempAllocatedFlavorList.findIndex((flavorItem: any) => flavorItem?.id === flavor?.id), 1);
            setAllocatedFlavorList([...tempAllocatedFlavorList]);

            // Add back to all available list
            const tempAllAvailableFlavorList = [...allAvailableFlavorList, flavor];
            setAllAvailableFlavorList(tempAllAvailableFlavorList);

            // // Update the filtered data and paginated available list
            const filtered = applyClientSideFilters(tempAllAvailableFlavorList, activeFilters);
            setFilteredData(filtered);
            const start = (pageNumber - 1) * rowsPerPage;
            const end = start + rowsPerPage;
            const paginated = filtered?.slice(start, end);
            setAvailableFlavorList(paginated);

            setPayload({
                ...payload,
                allocated: [...tempAllocatedFlavorList]
            });
            // setQuotaGraphInfo(quotaGraphInfoConst);
            const count = 0;
            const volumesAdded = props?.SupportingParamInfo?.volumes_added || 0;
            const volumeGibAdded = props?.SupportingParamInfo?.volume_gib_added || 0;

            flavorQuotaPayload = {
                "flavor_id": flavor.id,
                "count": count,
                "volumes_added": volumesAdded,
                "volume_gib_added": volumeGibAdded
            };
            dispatch(fetchFlaverQuotaInfo(flavorQuotaPayload));
        }
    }

    const refreshAvailableList = () => {
        dispatch(fetchFlavorList({ refresh: true }));
    }

    // Helper function to format RAM from MB to GB
    // const formatRamToGB = (ramInMB: number) => {
    //     if (!ramInMB) return '0 MB';
    //     const gbValue = ramInMB / 1024;
    //     if (gbValue >= 1) {
    //         return `${Math.round(gbValue)} GB`;
    //     }
    //     return `${ramInMB} MB`;
    // }

    // Helper function to convert RAM to MB for consistent comparison
    const normalizeRamToMB = (ramValue: any) => {
        if (!ramValue) return 0;
        const numValue = parseInt(ramValue.toString());

        // If value is less than 1000, assume it's in GB and convert to MB
        if (numValue < 1000) {
            return numValue * 1024; // Convert GB to MB
        }

        // Otherwise assume it's already in MB
        return numValue;
    }

    // Helper function to check if a flavor exceeds quota limits
    const checkFlavorQuotaExceeded = (flavor: any) => {
        const instanceCount = props?.SupportingParamInfo?.count || 1;
        const requiredVCPUs = (flavor.vcpus || 0) * instanceCount;

        // Normalize flavor RAM to MB for consistent comparison
        const flavorRamMB = normalizeRamToMB(flavor.ram);
        const requiredRAM = flavorRamMB * instanceCount;

        // Find Total VCPUs and Total RAM quota info
        const vcpuQuota = quotaGraphInfo.find((quota: any) =>
            quota.heading?.toLowerCase().includes('total vcpus') ||
            quota.heading?.toLowerCase().includes('vcpus')
        );
        const ramQuota = quotaGraphInfo.find((quota: any) =>
            quota.heading?.toLowerCase().includes('total ram') ||
            quota.heading?.toLowerCase().includes('ram')
        );

        const vcpuRemaining = parseInt(vcpuQuota?.remaining || '0');
        // Normalize quota remaining RAM to MB for comparison
        const ramRemainingMB = normalizeRamToMB(ramQuota?.remaining || '0');

        const exceedsVCPU = requiredVCPUs > vcpuRemaining;
        const exceedsRAM = requiredRAM > ramRemainingMB;

        return {
            exceeded: exceedsVCPU || exceedsRAM,
            exceedsVCPU,
            exceedsRAM,
            requiredVCPUs,
            requiredRAM,
            vcpuRemaining,
            ramRemaining: ramRemainingMB
        };
    }

    // Helper function to get quota details for popover
    const getQuotaPopoverContent = (flavor: any) => {
        const quotaCheck = checkFlavorQuotaExceeded(flavor);
        if (!quotaCheck.exceeded) return null;

        return (
            <ECPGrid container sx={{
                minWidth: '250px',
                padding: '8px',
                border: 'none',
                boxShadow: 'none',
                margin: 0
            }}>
                <ECPGrid size={12}>
                    <ECPTypography variant="caption" sx={{ fontWeight: 'bold', color: 'white' }}>
                        QUOTA EXCEEDED
                    </ECPTypography>
                </ECPGrid>
                {quotaCheck.exceedsVCPU && (
                    <ECPGrid size={12}>
                        <ECPTypography variant="caption" sx={{ color: 'white' }}>
                            VCPUs: requires {quotaCheck.requiredVCPUs}, but only {quotaCheck.vcpuRemaining} remaining
                        </ECPTypography>
                    </ECPGrid>
                )}
                {quotaCheck.exceedsRAM && (
                    <ECPGrid size={12}>
                        <ECPTypography variant="caption" sx={{ color: 'white' }}>
                            RAM: requires {quotaCheck.requiredRAM} MB, but only {quotaCheck.ramRemaining} MB remaining
                        </ECPTypography>
                    </ECPGrid>
                )}
                <ECPGrid size={12} sx={{ marginTop: '8px' }}>
                    <ECPTypography variant="caption" sx={{ color: 'white' }}>
                        Please select a smaller flavor or decrease the instance count.
                    </ECPTypography>
                </ECPGrid>
            </ECPGrid>
        );
    }

    return (
        <>
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.flavorPageInstruction')}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid container size={3}>
                    <ECPGrid size={8}></ECPGrid>
                    <div style={{ display: "none" }}>
                        <ECPGrid size={4} textAlign={'end'}>
                            <ECPButton
                                label={Utils.translate('compute.launchInstance.helpCaps')}
                                variant="outlined"
                                startIcon={<ECPMuiIcon iconName="HelpOutline" />}
                                size="small"
                                color="primary"
                                type="button"
                            />
                        </ECPGrid>
                    </div>
                </ECPGrid>
            </ECPGrid>

            <ECPGrid container className='chart-container'>
                <ECPGrid size={2}>
                    <ECPTypography sx={{ fontSize: "22px" }}>
                        Impact on your quota
                    </ECPTypography>
                </ECPGrid>
                {
                    quotaGraphInfo.map((quota: any) => {
                        return (
                            <ECPGrid size={2}>
                                <ECPDonutChart
                                    chartHeading={quota.heading}
                                    outerWidth={'100px'}
                                    innerWidth={'80px'}
                                    displayDescription='bottom'
                                    chartHeadingFontSize={'18px'}
                                    centerPercentFontSize={'25px'}
                                    descriptionFontSize={'12px'}
                                    descriptionColorBoxSize={'18px'}
                                    dataArray={[
                                        { value: parseInt(quota.currentUsege), name: 'Current Usage', color: quota.color },
                                        { value: parseInt(quota.added), name: 'Added', color: '#F7B5B5' },
                                        { value: parseInt(quota.remaining), name: 'Remaining', color: '#D9D9D9' }
                                    ]}
                                />
                            </ECPGrid>
                        )
                    })
                }
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.allocated')}
                    <span className='badge-container'>{allocatedFlavorList.length}</span>
                </ECPTypography>

                <ECPTable
                    columns={columns1}
                    // rows={allocatedFlavorList?.length ? allocatedFlavorList : []}
                    rows={allocatedFlavorList}
                    //        rows={allocatedFlavorList?.map((flavor: any) => ({
                    //     ...flavor,
                    //     ram: formatRamToGB(normalizeRamToMB(flavor.ram))
                    // }))}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedFlavorList(info, 'remove') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={allocatedFlavorList?.length}
                    pageSize={Utils?.constants?.pageSize}
                >
                </ECPTable>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.available')}
                    <span className='badge-container'>{allAvailableFlavorList?.length}</span>
                </ECPTypography>
                <ECPGrid container>
                    <ECPGrid size={8}>
                        <ECPTableSearch
                            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                            data={availableFlavorList}
                            label='Columns'
                            allowEmpty={false}
                            onFilter={getSearchDetail}
                        />
                    </ECPGrid>
                    <ECPGrid size={4} textAlign={"end"}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.refreshCaps')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Autorenew" />}
                            size="small"
                            sx={{width:"auto",heigh:"auto", 
                                // color: "rgb(0, 129, 167)", 
                                // border: "1px solid rgb(0, 129, 167)"
                             }}
                            onClick={() => refreshAvailableList()}
                        />
                    </ECPGrid>
                </ECPGrid>

                <ECPTable
                    columns={columns}
                    rows={availableFlavorList?.map((flavor: any) => {
                        const quotaCheck = checkFlavorQuotaExceeded(flavor);
                        const popoverContent = getQuotaPopoverContent(flavor);

                        let actionElement;
                        if (quotaCheck.exceeded) {
                            actionElement = (
                                <ECPTooltip
                                    title={popoverContent}
                                    placement="left"
                                    arrow={true}
                                    className='launch-instance-resources-flavor-popup-wrap'
                                >
                                    <span>
                                        <ECPMuiIcon
                                            iconName="WarningAmber"
                                            className='resource-flavor-btn-warning'
                                        />
                                    </span>
                                </ECPTooltip>
                            );
                        } else {
                            actionElement = (
                                <ECPMuiIcon
                                    iconName="AddCircleOutline"
                                    sx={{
                                        color: 'white',
                                        backgroundColor: 'rgb(0, 129, 167)',
                                        borderRadius: '4px',
                                        padding: '4px 8px',
                                        cursor: 'pointer',
                                        fontSize: '16px',
                                        minWidth: '24px',
                                        minHeight: '24px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        '&:hover': {
                                            background: '#006b8b'
                                        }
                                    }}
                                    onClick={() => updateAllocatedFlavorList(flavor, 'add')}
                                />
                            );
                        }

                        return {
                            ...flavor,
                            ram: flavor.ram,
                            // ram: formatRamToGB(normalizeRamToMB(flavor.ram)),
                            action: actionElement
                        };
                    })}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : availableFlavorList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleSortingAndPagination}
                >
                </ECPTable>
            </ECPGrid>
        </>
    )
}

export default Flavor;