import { ECPAlert, ECPButton, ECPGrid, ECPMuiIcon, ECPTable, ECPTableSearch, ECPTypography } from 'ecp-design-system';
import './networks.scss'
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from 'ecp-utils-lib';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchLaunchInstanceNetworkList, fetchLaunchInstanceNetworkDetails } from '../../../../../slices/launch-instance-silce';

interface NetworksProps {
    NetworksInfo: { allocated: Array<any> };
    setNetworkInfo: (property: { allocated: Array<any> }) => void;
}

const Networks = (props: NetworksProps) => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;

    const networkList = useSelector((state: RootState) => state.launchInstanceReducer.networkItems?.data);
    const networkListStatus = useSelector((state: RootState) => state.launchInstanceReducer.networkItemsStatus);

    const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: false,
            label: 'Network'
        },
        {
            id: 'subnets_associated',
            type: 'text',
            disablePadding: false,
            label: 'Subnets Associated',
        },
        {
            id: 'shared',
            type: 'text',
            disablePadding: false,
            label: 'Shared',
        },
        {
            id: 'admin_state',
            type: 'text',
            disablePadding: false,
            label: 'Admin State',
        },
        {
            id: 'status',
            type: 'text',
            disablePadding: false,
            label: 'Status',
        },
        {
            label: '',
            id: 'action',
            type: 'action',
            disablePadding: false
        }
    ];
    const expandableFields: { label: string; value: string }[] = [
        { label: 'Network', value: 'name' },
        { label: 'Subnets Associated', value: 'subnets_associated' },
        { label: 'Shared', value: 'shared' },
        { label: 'Admin State', value: 'admin_state' },
        { label: 'Status', value: 'status' }
    ];

    const [allAvailableNetworkList, setAllAvailableNetworkList] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [availableNetworkList, setAvailableNetworkList] = useState([] as any[]);
    const [allocatedNetworkList, setAllocatedNetworkList] = useState(props.NetworksInfo.allocated);
    type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
    const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
        message: '',
        type: undefined,
    });

    const [payload, setPayload] = useState<{ allocated: Array<any> }>({ allocated: props.NetworksInfo.allocated });

    useEffect(() => {
        if (networkListStatus === 'idle') {
            dispatch(fetchLaunchInstanceNetworkList({ refresh: false }));
        } else if (networkListStatus === "succeeded" && networkList) {
            //  const formattedRows = networkList?.filter((port: any) => allocatedNetworkList.findIndex((itemInfo: any) => itemInfo.id === port.id) === -1).map((item: any) => item);
            // Only include networks with subnets_associated != '-' and not (shared === false && external === true)
            const filteredNetworks = networkList?.filter((net: any) => {
                const hasSubnet = net?.subnets_associated !== '-';
                const notSharedExternal = !(net.shared === 'No' && net.external === 'Yes');
                return hasSubnet && notSharedExternal;
            });
            const formattedRows = filteredNetworks.filter((port: any) => allocatedNetworkList.findIndex((itemInfo: any) => itemInfo.id === port.id) === -1).map((item: any) => item);
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage)

            setAllAvailableNetworkList(formattedRows)
            setAvailableNetworkList(formattedRows?.slice(start, end));
        }
    }, [networkListStatus, dispatch]);

    useEffect(() => {
        const filtered = applyClientSideFilters(allAvailableNetworkList, activeFilters);
        setFilteredData(filtered);
        // setPageNumber(pageNumber);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAvailableNetworkList(paginated);
    }, [allAvailableNetworkList, activeFilters, pageNumber, rowsPerPage]);

    useEffect(() => {
        props.setNetworkInfo(payload);
    }, [payload]);

    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            const sorted = sortTableData(allAvailableNetworkList, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAvailableNetworkList(paginated);
            return setAllAvailableNetworkList(sorted);
        }
    }

    //Client search
    const getSearchDetail = (data: any) => {
        if (!data || data.length === 0) {
            // Clear all filters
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

    const handleRowExpand = async (rowId: string | number) => {
        const id = String(rowId);
        try {
            const resultAction = await dispatch(fetchLaunchInstanceNetworkDetails(id));
            if (fetchLaunchInstanceNetworkDetails.fulfilled.match(resultAction)) {
                return;
            } else {
                showAlert("Failed to load network details.", "error");
            }
        } catch (err) {
            showAlert("Unexpected error loading details.", "error");
        }
    };

    const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
        setAlert({ message, type });
        setTimeout(() => {
            setAlert({ message: '', type: undefined });
        }, 60000);
    }

    const updateAllocatedNetworkList = (network: any, action: string) => {
        if (action === 'add') {
            const tempAvailableNetworkList = availableNetworkList;
            tempAvailableNetworkList.splice(tempAvailableNetworkList.findIndex((networkItem: any) => networkItem.id === network.id), 1);
            setAllocatedNetworkList([...allocatedNetworkList, ...[network as never]]);
            setAvailableNetworkList([...tempAvailableNetworkList]);
            setAllAvailableNetworkList(allAvailableNetworkList.filter((row: any) => row?.id !== network.id));
            setPayload({
                ...payload,
                allocated: [...payload.allocated, ...[network as never]]
            })
        } else {
            const tempAllocatedNetworkList = allocatedNetworkList;
            const tempAvailableNetworkList = availableNetworkList;
            tempAllocatedNetworkList.splice(tempAllocatedNetworkList.findIndex((networkItem: any) => networkItem.id === network.id), 1);
            setAllocatedNetworkList([...tempAllocatedNetworkList]);
            tempAvailableNetworkList.splice(networkList.findIndex((networkItem: any) => networkItem.id === network.id), 0, network);
            setAvailableNetworkList([...tempAvailableNetworkList]);
            const tempAllAvailableNetworkList = [...allAvailableNetworkList];
            tempAllAvailableNetworkList.splice(tempAllocatedNetworkList.findIndex((networkItem: any) => networkItem.id === network.id), 0, network);
            setAllAvailableNetworkList(tempAllAvailableNetworkList);
            setPayload({
                ...payload,
                allocated: [...tempAllocatedNetworkList]
            });
        }
    }

    const refreshAvailableList = () => {
        dispatch(fetchLaunchInstanceNetworkList({ refresh: true }));
    }

    return (
        <>
            {/* Alert */}
            {alert.message && (
                <ECPGrid size={5} className="alert-grid">
                    <ECPAlert severity={alert.type || "info"} message={alert.message} showCloseButton={false} />
                </ECPGrid>
            )}
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.networksPageInstruction')}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid container size={3}>
                    <ECPGrid size={8}></ECPGrid>
                     <div style={{display:"none"}}>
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

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.allocated')}
                    <span className='badge-container'>{allocatedNetworkList.length}</span>
                </ECPTypography>
                <ECPTable
                    columns={columns}
                    rows={allocatedNetworkList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedNetworkList(info, 'remove') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={allocatedNetworkList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    showExpandableRow={true}
                    expandableFields={expandableFields}
                    onRowExpand={handleRowExpand}
                >
                </ECPTable>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.available')}
                    <span className='badge-container'>{allAvailableNetworkList?.length}</span>
                </ECPTypography>
                <ECPGrid container>
                    <ECPGrid size={8}>
                        <ECPTableSearch
                            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                            data={availableNetworkList}
                            label='Columns'
                            allowEmpty={false}
                            onFilter={getSearchDetail}
                            isAPISearch={false}
                            className='available-table-search-box'
                        />
                    </ECPGrid>
                    <ECPGrid size={4} textAlign={'end'}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.refreshCaps')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="Autorenew" />}
                            size="small"
                            sx={{ width:"auto",
                                // color: "rgb(0, 129, 167)", 
                                // border: "1px solid rgb(0, 129, 167)" 
                            }}
                            type="button"
                            onClick={() => refreshAvailableList()}
                        />
                    </ECPGrid>
                </ECPGrid>

                <ECPTable
                    columns={columns}
                    rows={availableNetworkList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedNetworkList(info, 'add') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : availableNetworkList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleSortingAndPagination}
                    showExpandableRow={true}
                    expandableFields={expandableFields}
                    onRowExpand={handleRowExpand}
                >
                </ECPTable>
            </ECPGrid>
        </>
    )
}

export default Networks;
