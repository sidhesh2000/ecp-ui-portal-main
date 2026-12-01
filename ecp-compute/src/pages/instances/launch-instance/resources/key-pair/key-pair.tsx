import { ECPAlert, ECPButton, ECPGrid, ECPMuiIcon, ECPTable, ECPTableSearch, ECPTypography } from 'ecp-design-system';
import './key-pair.scss'
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from 'ecp-utils-lib';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import { fetchKeyPairList, detailsKeyPairList } from '../../../../../slices/key-pair-list-slice';

interface KeyPairProps {
    KeyPairInfo: { allocated: Array<any> };
    setKeyPairInfo: (property: { allocated: Array<any> }) => void;
}

const KeyPair = (props: KeyPairProps) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;

    const keyPairList = useSelector((state: RootState) => state.keyPairListReducer.items?.data);
    const keyPairListStatus = useSelector((state: RootState) => state.keyPairListReducer.status);

    const columns: any[] = [
        {
            id: 'name',
            type: 'text',
            disablePadding: false,
            label: 'Name'
        },
        {
            id: 'type',
            type: 'text',
            disablePadding: false,
            label: 'Type',
        },
        {
            label: '',
            id: 'action',
            type: 'action',
            disablePadding: false
        }
    ];
    const expandableFields: { label: string; value: string }[] = [
        { label: 'Key Id', value: 'id' },
        { label: 'Public Key', value: 'public_key' },
        { label: 'User', value: 'name' },
        { label: 'User Id', value: 'user_id' },
        { label: 'Fingerprint', value: 'fingerprint' },
        { label: 'Created', value: 'created' },
    ];
    const isFirstRender = useRef(true);
    const [allAvailableKeyPairList, setAllAvailableKeyPairList] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [availableKeyPairList, setAvailableKeyPairList] = useState([] as any[]);
    const [allocatedKeyPairList, setAllocatedKeyPairList] = useState(props.KeyPairInfo.allocated);

    const [payload, setPayload] = useState<{ allocated: Array<any> }>({ allocated: props.KeyPairInfo.allocated });

    type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
    const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
        message: '',
        type: undefined,
    });

    useEffect(() => {
        if (keyPairListStatus === 'idle') {
            dispatch(fetchKeyPairList({ refresh: false }));
        } else if (keyPairListStatus === "succeeded" && keyPairList) {
            const formattedRows = keyPairList?.filter((image: any) => allocatedKeyPairList.findIndex((itemInfo: any) => itemInfo.id === image.id) === -1).map((item: any) => {
                return {
                    ...item,
                    id: item?.name
                }
            });
            //setKeyRows(formattedRows);
            const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
            const end = Number(start) + Number(rowsPerPage)

            setAllAvailableKeyPairList(formattedRows)
            setAvailableKeyPairList(formattedRows?.slice(start, end));
        }
    }, [keyPairListStatus, dispatch]);

    useEffect(() => {
        const filtered = applyClientSideFilters(allAvailableKeyPairList, activeFilters);
        setFilteredData(filtered);
        // setPageNumber(pageNumber);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAvailableKeyPairList(paginated);
    }, [allAvailableKeyPairList, activeFilters, pageNumber, rowsPerPage]);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return
        } 
        props.setKeyPairInfo(payload);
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
            const sorted = sortTableData(allAvailableKeyPairList, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAvailableKeyPairList(paginated);
            return setAllAvailableKeyPairList(sorted);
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
            const resultAction = await dispatch(detailsKeyPairList(id));

            if (detailsKeyPairList.fulfilled.match(resultAction)) {
                return;
            } else {
                showAlert("Failed to load key pair details.", "error");
                console.error(resultAction);
            }
        } catch (err) {
            console.error("Error fetching details:", err);
            showAlert("Unexpected error loading details.", "error");
        }
    };

    const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
        setAlert({ message, type });
        setTimeout(() => {
            setAlert({ message: '', type: undefined });
        }, 60000);
    }

    const updateAllocatedKeyPairList = (keyPair: any, action: string) => {
        if (action === 'add') {
            const tempAvailableKeyPairList = availableKeyPairList;
            tempAvailableKeyPairList.splice(tempAvailableKeyPairList.findIndex((keyPairItem: any) => keyPairItem.id === keyPair.id), 1);
            setAvailableKeyPairList([...tempAvailableKeyPairList, ...allocatedKeyPairList]);
            setAllAvailableKeyPairList([...allAvailableKeyPairList, ...allocatedKeyPairList].filter((row: any) => row?.id !== keyPair.id));
            setAllocatedKeyPairList([...[keyPair as never]]);
            setPayload({
                ...payload,
                allocated: [...[keyPair as never]]
            })
        } else {
            const tempAllocatedKeyPairList = allocatedKeyPairList;
            const tempAvailableKeyPairList = availableKeyPairList;
            tempAllocatedKeyPairList.splice(tempAllocatedKeyPairList.findIndex((flavorItem: any) => flavorItem.id === keyPair.id), 1);
            setAllocatedKeyPairList([...tempAllocatedKeyPairList]);
            tempAvailableKeyPairList.splice(keyPairList.findIndex((flavorItem: any) => flavorItem.id === keyPair.id), 0, keyPair);
            setAvailableKeyPairList([...tempAvailableKeyPairList]);
            const tempAllAvailableKeyPairList = [...allAvailableKeyPairList];
            tempAllAvailableKeyPairList.splice(tempAllocatedKeyPairList.findIndex((flavorItem: any) => flavorItem.id === keyPair.id), 0, keyPair);
            setAllAvailableKeyPairList(tempAllAvailableKeyPairList);
            setPayload({
                ...payload,
                allocated: [...tempAllocatedKeyPairList]
            });
        }
    }

    const refreshAvailableList = () => {
        dispatch(fetchKeyPairList({ refresh: true }));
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
                        {Utils.translate('compute.launchInstance.keyPairPageInstruction')}
                    </ECPTypography>
                </ECPGrid>
                <ECPGrid container size={3}>
                    <ECPGrid size={8} textAlign={'end'}></ECPGrid>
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
                    {/* <ECPGrid size={4}> */}
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.createKeyPair')}
                            //variant="outlined"
                            startIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                            size="small"
                            type="button"
                            sx={{ backgroundColor: "rgb(0, 129, 167)", color: "#fff" }}
                            onClick={() => {
                                navigate('/compute/key-pair/create')
                            }}
                        />
                    {/* </ECPGrid> */}
                    {/* <ECPGrid size={4}> */}
                        <ECPButton
                            label={Utils.translate('compute.launchInstance.importKeyPair')}
                            variant="outlined"
                            startIcon={<ECPMuiIcon iconName="FileUpload" />}
                            size="small"
                            type="button"
                            onClick={() => {
                                navigate('/compute/key-pair/import')
                            }}
                        />
                    {/* </ECPGrid> */}
                </ECPGrid>
                <ECPGrid size={6}></ECPGrid>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.allocated')}
                    <span className='badge-container'>{allocatedKeyPairList.length}</span>
                </ECPTypography>
                <ECPTable
                    columns={columns}
                    rows={allocatedKeyPairList}
                    showExpandableRow={true}
                    expandableFields={expandableFields}
                    onRowExpand={handleRowExpand}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedKeyPairList(info, 'remove') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={allocatedKeyPairList?.length}
                    pageSize={Utils?.constants?.pageSize}
                >
                </ECPTable>
            </ECPGrid>

            <ECPGrid sx={{ marginTop: "20px" }}>
                <ECPTypography marginBottom={'5px'}>
                    {Utils.translate('compute.launchInstance.available')}
                    <span className='badge-container'>{allAvailableKeyPairList?.length}</span>
                </ECPTypography>
                <ECPGrid container>
                    <ECPGrid size={8}>
                        <ECPTableSearch
                            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                            data={availableKeyPairList}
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
                    rows={availableKeyPairList}
                    showExpandableRow={true}
                    expandableFields={expandableFields}
                    onRowExpand={handleRowExpand}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG='rgb(0, 129, 167)'
                    actionButtonStartIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                    doRowAction={(info) => { updateAllocatedKeyPairList(info, 'add') }}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : availableKeyPairList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleSortingAndPagination}
                >
                </ECPTable>
            </ECPGrid>
        </>
    )
}

export default KeyPair;