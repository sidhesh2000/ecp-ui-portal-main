import { ECPButton, ECPGrid, ECPMuiIcon, ECPTable, ECPTableSearch, ECPTypography } from 'ecp-design-system';
import './server-groups.scss'
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from 'ecp-utils-lib';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchServerGroupList } from "../../../../../slices/server-group-list-slice";

interface ServerGroupsProps {
    ServerGroupsInfo: { allocated: Array<any> };
    setServerGroupInfo: (property: { allocated: Array<any> }) => void;
}

const ServerGroups = (props: ServerGroupsProps) => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;

    const servergroupList = useSelector((state: RootState) => state.computeServerGroupListReducer?.items);
    const listStatus = useSelector((state: RootState) => state.computeServerGroupListReducer?.listStatus);
    const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: false,
            label: 'Name'
        },
        {
            id: 'policy',
            type: 'text',
            disablePadding: false,
            label: 'Policy',
        },
        {
            label: '',
            id: 'action',
            type: 'action',
            disablePadding: false
        }
    ];
    const isFirstRender = useRef(true);
    const [allAvailableServiceGroupList, setAllAvailableServiceGroupList] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [availableServiceGroupList, setAvailableServiceGroupList] = useState([] as any[]);
    const [allocatedServiceGroupList, setAllocatedServiceGroupList] = useState(props.ServerGroupsInfo.allocated);

    const [payload, setPayload] = useState<{ allocated: Array<any> }>({ allocated: [] });

    useEffect(() => {
        if (listStatus === 'idle') {
            dispatch(fetchServerGroupList({ refresh: false }));
        } else if (listStatus === "succeeded" && servergroupList) {
            const formattedRows = servergroupList?.filter((image: any) => allocatedServiceGroupList.findIndex((itemInfo: any) => itemInfo.id === image.id) === -1).map((item: any) => item);
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage)
            setAllAvailableServiceGroupList(formattedRows)
            setAvailableServiceGroupList(formattedRows?.slice(start, end));
        }
    }, [listStatus, dispatch]);

    useEffect(() => {
        const filtered = applyClientSideFilters(allAvailableServiceGroupList, activeFilters);
        setFilteredData(filtered);
        // setPageNumber(pageNumber);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAvailableServiceGroupList(paginated);
    }, [allAvailableServiceGroupList, activeFilters, pageNumber, rowsPerPage]);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return
        } 
        props.setServerGroupInfo(payload);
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
            const sorted = sortTableData(allAvailableServiceGroupList, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAvailableServiceGroupList(paginated);
            return setAllAvailableServiceGroupList(sorted);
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

    const updateAllocatedServiceGroupList = (serviceGroup: any, action: string) => {
        if (action === 'add') {
            const tempAvailableServiceGroupList = availableServiceGroupList;
            tempAvailableServiceGroupList.splice(tempAvailableServiceGroupList.findIndex((serviceGroupItem: any) => serviceGroupItem.id === serviceGroup.id), 1);
            setAvailableServiceGroupList([...tempAvailableServiceGroupList, ...allocatedServiceGroupList]);
            setAllAvailableServiceGroupList([...allAvailableServiceGroupList, ...allocatedServiceGroupList].filter((row: any) => row?.id !== serviceGroup.id));
            setAllocatedServiceGroupList([...[serviceGroup as never]]);
            setPayload({
                ...payload,
                allocated: [...[serviceGroup as never]]
            });
        } else {
            const tempAllocatedServiceGroupList = allocatedServiceGroupList;
            const tempAvailableServiceGroupList = availableServiceGroupList;
            tempAllocatedServiceGroupList.splice(tempAllocatedServiceGroupList.findIndex((serviceGroupItem: any) => serviceGroupItem.id === serviceGroup.id), 1);
            setAllocatedServiceGroupList([...tempAllocatedServiceGroupList]);
            tempAvailableServiceGroupList.splice(servergroupList.findIndex((serviceGroupItem: any) => serviceGroupItem.id === serviceGroup.id), 0, serviceGroup);
            setAvailableServiceGroupList([...tempAvailableServiceGroupList]);
            const tempAllAvailableFlavorList = [...allAvailableServiceGroupList];
            tempAllAvailableFlavorList.splice(tempAllocatedServiceGroupList.findIndex((serviceGroupItem: any) => serviceGroupItem.id === serviceGroup.id), 0, serviceGroup);
            setAllAvailableServiceGroupList(tempAllAvailableFlavorList);
            setPayload({
                ...payload,
                allocated: [...tempAllocatedServiceGroupList]
            });
        }
    }

    const refreshAvailableList = () => {
            dispatch(fetchServerGroupList({ refresh: true }));
        }

    return (
        <>
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.serverGroupPageInstruction')}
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
                    <span className='badge-container'>{allocatedServiceGroupList.length}</span>
                </ECPTypography>
                <ECPTable
                    columns={columns}
                    rows={allocatedServiceGroupList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedServiceGroupList(info, 'remove') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={allocatedServiceGroupList?.length}
                    pageSize={Utils?.constants?.pageSize}
                >
                </ECPTable>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.available')}
                    <span className='badge-container'>{allAvailableServiceGroupList?.length}</span>
                </ECPTypography>
                <ECPGrid container>
                    <ECPGrid size={8}>
                        <ECPTableSearch
                            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                            data={availableServiceGroupList}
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
                    rows={availableServiceGroupList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedServiceGroupList(info, 'add') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : availableServiceGroupList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleSortingAndPagination}
                >
                </ECPTable>
            </ECPGrid>
        </>
    )
}

export default ServerGroups;