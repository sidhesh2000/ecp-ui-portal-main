import { ECPButton, ECPGrid, ECPMuiIcon, ECPTable, ECPTableSearch, ECPTypography } from 'ecp-design-system';
import './security-groups.scss'
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from 'ecp-utils-lib';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchLaunchInstanceSecurityGroupsList } from '../../../../../slices/launch-instance-silce';

interface SecurityGroupsProps {
    SecurityGroupsInfo: { allocated: Array<any> };
    setSecurityGroupsInfo: (property: { allocated: Array<any> }) => void;
}

const SecurityGroups = (props: SecurityGroupsProps) => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;

    const securityGroupList = useSelector((state: RootState) => state.launchInstanceReducer.securityGroupList?.data);
    const securityGroupListStatus = useSelector((state: RootState) => state.launchInstanceReducer.securityGroupListStatus);

    const [payload, setPayload] = useState<{ allocated: Array<any> }>({ allocated: props.SecurityGroupsInfo.allocated });
    const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: false,
            label: 'Name'
        },
        {
            id: 'description',
            type: 'text',
            disablePadding: false,
            label: 'Description',
        },
        {
            label: '',
            id: 'action',
            type: 'action',
            disablePadding: false
        }
    ];

    const [allAvailableSecurityGroupList, setAllAvailableSecurityGroupList] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [availableSecurityGroupList, setAvailableSecurityGroupList] = useState([] as any[]);
    const [allocatedSecurityGroupList, setAllocatedSecurityGroupList] = useState(props.SecurityGroupsInfo.allocated);

    useEffect(() => {
        if (securityGroupListStatus === 'idle') {
            dispatch(fetchLaunchInstanceSecurityGroupsList({ refresh: false }));
        } else if (securityGroupListStatus === "succeeded" && securityGroupList) {
            const defauleSecurityGroup = securityGroupList?.find((securityGroup: any) => securityGroup.name === 'default');
            const formattedRows = securityGroupList?.filter((sucGrp: any) => defauleSecurityGroup.security_group_id !== sucGrp.security_group_id).filter((port: any) => allocatedSecurityGroupList.findIndex((itemInfo: any) => itemInfo.id === port.id) === -1).map((item: any) => item);
            
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage)

            setAllAvailableSecurityGroupList(formattedRows);
            setAvailableSecurityGroupList(formattedRows?.slice(start, end));
            setAllocatedSecurityGroupList([defauleSecurityGroup]);
        }
    }, [securityGroupListStatus, dispatch]);

    useEffect(() => {
        const filtered = applyClientSideFilters(allAvailableSecurityGroupList, activeFilters);
        setFilteredData(filtered);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAvailableSecurityGroupList(paginated);
    }, [allAvailableSecurityGroupList, activeFilters, pageNumber, rowsPerPage]);

    useEffect(() => {
        props.setSecurityGroupsInfo(payload);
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
            const sorted = sortTableData(allAvailableSecurityGroupList, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAvailableSecurityGroupList(paginated);
            return setAllAvailableSecurityGroupList(sorted);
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

  const updateAllocatedSecurityGroupList = (securityGroup: any, action: string) => {
    if (action === 'add') {
        const tempAvailableSecurityGroupList = [...availableSecurityGroupList];
        tempAvailableSecurityGroupList.splice(tempAvailableSecurityGroupList.findIndex((item: any) => item.security_group_id === securityGroup.security_group_id), 1);
        setAllocatedSecurityGroupList([...allocatedSecurityGroupList, ...[securityGroup as never]]);
        setAvailableSecurityGroupList([...tempAvailableSecurityGroupList]);
        setAllAvailableSecurityGroupList(allAvailableSecurityGroupList.filter((row: any) => row?.security_group_id !== securityGroup.security_group_id));
        setPayload({
            ...payload,
            allocated: [...payload.allocated, ...[securityGroup as never]]
        })
    } else {
        const tempAllocatedSecurityGroupList = allocatedSecurityGroupList;
        const tempAvailableSecurityGroupList = availableSecurityGroupList;
        tempAllocatedSecurityGroupList.splice(tempAllocatedSecurityGroupList.findIndex((securityGroupItem: any) => securityGroupItem.security_group_id === securityGroup.security_group_id), 1);
        setAllocatedSecurityGroupList([...tempAllocatedSecurityGroupList]);
        tempAvailableSecurityGroupList.splice(securityGroupList.findIndex((securityGroupItem: any) => securityGroupItem.security_group_id === securityGroup.security_group_id), 0, securityGroup);
        setAvailableSecurityGroupList([...tempAvailableSecurityGroupList]);
        const tempAllAvailableSecurityGroupList = [...allAvailableSecurityGroupList];
        tempAllAvailableSecurityGroupList.splice(tempAllocatedSecurityGroupList.findIndex((securityGroupItem: any) => securityGroupItem.security_group_id === securityGroup.security_group_id), 0, securityGroup);
        setAllAvailableSecurityGroupList(tempAllAvailableSecurityGroupList);
        setPayload({
            ...payload,
            allocated: [...tempAllocatedSecurityGroupList]
        });
    }
}

    const refreshAvailableList = () => {
        dispatch(fetchLaunchInstanceSecurityGroupsList({ refresh: true }));
    }

    return (
        <>
            <ECPGrid container>
                <ECPGrid size={9}>
                    <ECPTypography fontSize={'small'}>
                        {Utils.translate('compute.launchInstance.securityGroupPageIstruction')}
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
                    <span className='badge-container'>{allocatedSecurityGroupList.length}</span>
                </ECPTypography>
                <ECPTable
                    columns={columns}
                    rows={allocatedSecurityGroupList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedSecurityGroupList(info, 'remove') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={allocatedSecurityGroupList?.length}
                    pageSize={Utils?.constants?.pageSize}
                >
                </ECPTable>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.available')}
                    <span className='badge-container'>{allAvailableSecurityGroupList?.length}</span>
                </ECPTypography>
                <ECPGrid container>
                    <ECPGrid size={8}>
                        <ECPTableSearch
                            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                            data={availableSecurityGroupList}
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
                    rows={availableSecurityGroupList}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedSecurityGroupList(info, 'add') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : availableSecurityGroupList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleSortingAndPagination}
                >
                </ECPTable>
            </ECPGrid>
        </>
    )
}

export default SecurityGroups;