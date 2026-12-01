import { ECPAlert, ECPBox, ECPButton, ECPDialog, ECPGrid, ECPMuiIcon, ECPSelect, ECPTable, ECPTableSearch, ECPTypography } from 'ecp-design-system';
import './network-ports.scss';
import { useNavigate } from "react-router-dom";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from 'ecp-utils-lib';
import { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchLaunchInstanceNetworkPortList } from '../../../../../slices/launch-instance-silce';

interface NetworksPortProps {
    NetworksPortInfo: { allocated: Array<any> };
    setNetworkPortInfo: (property: { allocated: Array<any> }) => void;
}

const NetworkPorts = (props: NetworksPortProps) => {
    const nevigate = useNavigate();
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;

    const networkList = useSelector((state: RootState) => state.launchInstanceReducer.networkItems?.data);
    const networkPortList = useSelector((state: RootState) => state.launchInstanceReducer.networkPortList?.data);
    const networkPortListStatus = useSelector((state: RootState) => state.launchInstanceReducer.networkPortListStatus);

    const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: false,
            label: 'Name'
        },
        {
            id: 'ip',
            type: 'text',
            disablePadding: false,
            label: 'IP',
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

    const [allAvailableNetworkPortList, setAllAvailableNetworkPortList] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [openNetworkSelectPopup, updateOpenNetworkSelectPopup] = useState(false);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [availableNetworkPortList, setAvailableNetworkPortList] = useState([] as any[]);
    const [allocatedNetworkPortList, setAllocatedNetworkPortList] = useState(props.NetworksPortInfo.allocated);
    const [networkOptions, setNetworkOptions] = useState<Array<{ label: string; value: any }>>([
        { label: "Select Network", value: '' }
    ]);
    const [networkSelected, setNetworkSelected] = useState('');
    type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
    const [alert] = useState<{ message: string; type: AlertType }>({
        message: '',
        type: undefined,
    });

    const [payload, setPayload] = useState<{ allocated: Array<any> }>({ allocated: props.NetworksPortInfo.allocated });

    useEffect(() => {
        const networkOptions = networkList.map((network: any) => {
            return { label: network.name, value: network.id }
        })
        setNetworkOptions(networkOptions)
    }, [])

    useEffect(() => {
        if (networkPortListStatus === 'idle') {
            dispatch(fetchLaunchInstanceNetworkPortList({ refresh: false }));
        } else if (networkPortListStatus === "succeeded" && networkPortList) {
            // const formattedRows = networkPortList?.filter((port: any) => allocatedNetworkPortList.findIndex((itemInfo: any) => itemInfo.id === port.id) === -1).map((item: any) => item);
            // Only show ports with admin_state === 'Up'
            const filteredPorts = networkPortList?.filter((port: any) => port?.admin_state === 'Up');
            const formattedRows = filteredPorts?.filter((port: any) => allocatedNetworkPortList?.findIndex((itemInfo: any) => itemInfo.id === port.id) === -1).map((item: any) => item);
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage)

            setAllAvailableNetworkPortList(formattedRows)
            setAvailableNetworkPortList(formattedRows?.slice(start, end));
        }
    }, [networkPortListStatus, dispatch]);

    useEffect(() => {
        props.setNetworkPortInfo(payload);
    }, [payload]);

    useEffect(() => {
        const filtered = applyClientSideFilters(allAvailableNetworkPortList, activeFilters);
        setFilteredData(filtered);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAvailableNetworkPortList(paginated);
    }, [allAvailableNetworkPortList, activeFilters, pageNumber, rowsPerPage]);

    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            const sorted = sortTableData(allAvailableNetworkPortList, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAvailableNetworkPortList(paginated);
            return setAllAvailableNetworkPortList(sorted);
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

    const updateAllocatedNetworkList = (networkPort: any, action: string) => {
        if (action === 'add') {
            const tempAvailableNetworkPortList = availableNetworkPortList;
            tempAvailableNetworkPortList.splice(tempAvailableNetworkPortList.findIndex((networkItem: any) => networkItem.id === networkPort.id), 1);
            setAllocatedNetworkPortList([...allocatedNetworkPortList, ...[networkPort as never]]);
            setAvailableNetworkPortList([...tempAvailableNetworkPortList]);
            setAllAvailableNetworkPortList(allAvailableNetworkPortList.filter((row: any) => row?.id !== networkPort.id));
            setPayload({
                ...payload,
                allocated: [...payload.allocated, ...[networkPort as never]]
            })
        } else {
            const tempAllocatedNetworkPortList = allocatedNetworkPortList;
            const tempAvailableNetworkPortList = availableNetworkPortList;
            tempAllocatedNetworkPortList.splice(tempAllocatedNetworkPortList.findIndex((networkPortItem: any) => networkPortItem.id === networkPort.id), 1);
            setAllocatedNetworkPortList([...tempAllocatedNetworkPortList]);
            tempAvailableNetworkPortList.splice(networkPortList.findIndex((networkPortItem: any) => networkPortItem.id === networkPort.id), 0, networkPort);
            setAvailableNetworkPortList([...tempAvailableNetworkPortList]);
            const tempAllAvailableNetworkPortList = [...allAvailableNetworkPortList];
            tempAllAvailableNetworkPortList.splice(tempAllocatedNetworkPortList.findIndex((networkPortItem: any) => networkPortItem.id === networkPort.id), 0, networkPort);
            setAllAvailableNetworkPortList(tempAllAvailableNetworkPortList);
            setPayload({
                ...payload,
                allocated: [...tempAllocatedNetworkPortList]
            });
        }
    }

    const refreshAvailableList = () => {
        dispatch(fetchLaunchInstanceNetworkPortList({ refresh: true }));
    }

    const showCreatePortPopup = () => {
        return (
            <ECPDialog
                open={openNetworkSelectPopup}
                title='Select Network'
                body={
                    <ECPBox display="flex" flexDirection="column" gap={1.25}>
                        <ECPTypography sx={{ fontSize: "13px", color: "#787878" }}>
                            Select network to create a port within it.
                        </ECPTypography>
                        <ECPBox>
                            <ECPSelect
                                label={'Network*'}
                                options={networkOptions}
                                size='small'
                                value={networkSelected}
                                onChange={(event: any) => {
                                    setNetworkSelected(event.target.value)
                                }}
                            >
                            </ECPSelect>
                        </ECPBox>
                        <ECPBox textAlign={"end"} sx={{ marginTop: "14px" }}>
                            <ECPButton
                                label={'CANCEL'}
                                onClick={() => updateOpenNetworkSelectPopup(false)}
                                variant='outlined'
                                size='small'
                                sx={{ width:"auto",}} />
                            
                            <ECPButton
                                label={'PROCEED'}
                                size='small'
                                onClick={() => nevigate(`/network/networks/compute-ms/${networkSelected}`)}
                                disabled={!networkSelected}
                                sx={{ width:"auto", 
                                    marginLeft: "10px", 
                                     }} 
                                />
                        </ECPBox>
                    </ECPBox>
                }
            />
        )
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
                        {Utils.translate('compute.launchInstance.networkPortsPageInstruction')}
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

            <ECPGrid container sx={{ marginTop: "14px" }}>
                <ECPGrid container size={6} gap={2}>
                    <ECPGrid size={6}>
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.createNetworkPorts')}
                            //variant="outlined"
                            startIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                            size="small"
                            type="button"
                            sx={{ width:"auto",
                                // backgroundColor: "rgb(0, 129, 167)", 
                                // color: "#fff" 
                            }}
                            onClick={() => updateOpenNetworkSelectPopup(true)}
                        />
                    </ECPGrid>
                </ECPGrid>
                <ECPGrid size={6}></ECPGrid>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.allocated')}
                    <span className='badge-container'>{allocatedNetworkPortList.length}</span>
                </ECPTypography>
                <ECPTable
                    columns={columns}
                    rows={allocatedNetworkPortList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedNetworkList(info, 'remove') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={allocatedNetworkPortList?.length}
                    pageSize={Utils?.constants?.pageSize}
                // showExpandableRow={true}
                // expandableFields={expandableFields}
                // onRowExpand={handleRowExpand}
                >
                </ECPTable>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.available')}
                    <span className='badge-container'>{allAvailableNetworkPortList?.length}</span>
                </ECPTypography>
                <ECPGrid container>
                    <ECPGrid size={8}>
                        <ECPTableSearch
                            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                            data={availableNetworkPortList}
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
                                //  border: "1px solid rgb(0, 129, 167)"
                                 }}
                            type="button"
                            onClick={() => refreshAvailableList()}
                        />
                    </ECPGrid>
                </ECPGrid>

                <ECPTable
                    columns={columns}
                    rows={availableNetworkPortList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedNetworkList(info, 'add') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : availableNetworkPortList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleSortingAndPagination}
                // showExpandableRow={true}
                // expandableFields={expandableFields}
                // onRowExpand={handleRowExpand}
                >
                </ECPTable>
                {showCreatePortPopup()}
            </ECPGrid>
        </>
    )
}

export default memo(NetworkPorts);