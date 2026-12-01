import { useEffect, useState } from 'react';
import './port-allowed-address.scss';
import { ECPTable, ECPGrid, ECPTableSearch, ECPMuiIcon, ECPBackdrop, ECPAlert, ECPDialog, ECPButton, ECPTypography, ECPTextField, ECPAccordian as ECPAccordion, ECPBox } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import {
    createAllowedAddressPair,
    deleteAllowedAddressPair,
    deleteAllowedAddressPairBulk,
    resetCreateStatus,
    resetDeleteStatus
} from '../../../../slices/port-allowed-slice';
import { fetchPortDetails } from '../../../../slices/network-port-details-slice';

interface AllowedAddressPair {
    ip_address_or_cidr: string;
    mac_address: string;
}

interface PortAllowedAddressProps {
    allowedAddressPairs?: AllowedAddressPair[];
    portId?: string;
}

const PortAllowedAddress = ({ allowedAddressPairs = [], portId }: PortAllowedAddressProps) => {
    const dispatch = useDispatch();
    type RootState = ReturnType<typeof store.getState>;
    const portAllowedState = useSelector((state: RootState) => state.networkPortAllowedReducer);    // State management
    const [allTableData, setAllTableData] = useState<any>([]);
    const [addressList, setAddressList] = useState<any[]>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [selectedItem, setSelectedItem] = useState<any>(null); //row Clicked
    const [selectedAddresses, setSelectedAddresses] = useState<Array<{ ip_address: string; mac_address: string }>>([]); // For checkbox selection
    const [openDeleteConfirmation, setOpenDeleteConfirmation] = useState(false);
    const [openFinalDeleteConfirmation, setOpenFinalDeleteConfirmation] = useState(false);
    const [openBulkDeleteConfirmation, setOpenBulkDeleteConfirmation] = useState(false);
    const [openFinalBulkDeleteConfirmation, setOpenFinalBulkDeleteConfirmation] = useState(false);
    const [loadingOperation, setLoadingOperation] = useState('');
    const [value, setValue] = useState("");
    const [addressData, setAddressData] = useState({
        ip_address_or_cidr: "",
        mac_address: ""
    });

    const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
    const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
    const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;

    const isDeleteAllowedAddress = permissionList?.allowed_rules?.includes("delete_address_scope");

    type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;
    const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
        message: '',
        type: undefined,
    });


    const columns: any[] = [
        {
            id: 'ip_address_or_cidr',
            type: 'text',
            disablePadding: true,
            label: 'IP Address/CIDR',
        },
        {
            id: 'mac_address',
            type: 'text',
            disablePadding: false,
            label: 'MAC Address',
        },
        ...(isDeleteAllowedAddress ? [{
            id: 'action',
            label: 'Action',
            type: 'action',
            isLink: false,
            disablePadding: true,
            textalign: 'center',
            isDeleteButton: true
        }] : [])
    ];

    useEffect(() => {
        const dataList = allowedAddressPairs?.map((pair: AllowedAddressPair, index: number) => {
            return {
                id: index + 1,
                ip_address_or_cidr: pair?.ip_address_or_cidr || "-",
                mac_address: pair?.mac_address || "-",
            };
        }) || [];

        setAllTableData(dataList);
        const start = (pageNumber - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        setAddressList(dataList.slice(start, end));
    }, [allowedAddressPairs, pageNumber, rowsPerPage]);

    useEffect(() => {
        const start = (pageNumber - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        setAddressList(allTableData.slice(start, end));
    }, [pageNumber, rowsPerPage, allTableData]);

    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            const sorted = sortTableData(allTableData, order, orderBy);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            setAddressList(paginated);
            return setAllTableData(sorted);
        }
    };
    const getSearchDetail = (data: any) => {
        if (!data || data.length === 0) {
            setActiveFilters([]);
            setPageNumber(1);
            return;
        }
        const newFilters = data.map((item: any) => ({
            id: Date.now() + Math.random(), // Unique ID
            column: item.column,
            value: item.value
        }));
        setActiveFilters(newFilters);
        setPageNumber(1);
    };
    useEffect(() => {
        const filtered = applyClientSideFilters(allTableData, activeFilters);
        setFilteredData(filtered);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        setAddressList(paginated);
    }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

    const doRefresh = () => {
        setLoadingOperation('Loading...');
        if (portId) dispatch(fetchPortDetails({ PortId: portId }));
        setLoadingOperation('');
    };
    const doRowAction = (selectedItem: any) => {
        setSelectedItem(selectedItem);
        setTimeout(() => {
            setOpenDeleteConfirmation(true);
        }, 100);
    };

    const showAlert = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
        setAlert({ message, type });
        const timer = type === 'success' ? 5000 : type === 'error' ? 60000 : 60000;
        setTimeout(() => {
            setAlert({ message: '', type: undefined });
        }, timer);
    };


    useEffect(() => {
        try {
            if (portAllowedState?.createStatus === 'succeeded') {
                showAlert(portAllowedState?.createdItems?.status?.message || 'Allowed address pair added successfully', 'success');
                setTimeout(() => {
                    if (portId) dispatch(fetchPortDetails({ PortId: portId }));
                }, 1000);

                handleCancel();
                dispatch(resetCreateStatus());
                setLoadingOperation('');
            } else if (portAllowedState?.createStatus === 'failed' || portAllowedState?.createError?.status?.code === 400) {
                showAlert(portAllowedState?.createError?.error?.details || 'Error creating allowed address pair', 'error');
                setLoadingOperation('');
                setTimeout(() => {
                    dispatch(resetCreateStatus());
                }, 2000);

            }
        } catch (error) {
            showAlert('An unexpected error occurred while processing the request', 'error');
            setLoadingOperation('');
            dispatch(resetCreateStatus());
        }
    }, [portAllowedState?.createStatus, portId, dispatch]);

    useEffect(() => {
        try {
            if (portAllowedState?.deleteStatus === 'succeeded') {
                showAlert(portAllowedState?.deletedItems?.status?.message || 'Address pair deleted successfully', 'success');
                setLoadingOperation('');
                setOpenFinalDeleteConfirmation(false);
                setSelectedItem(null);
                if (portId) {
                    setTimeout(() => {
                        dispatch(fetchPortDetails({ PortId: portId }));
                    }, 2000);
                }
                dispatch(resetDeleteStatus());
            } else if (portAllowedState?.deleteStatus === 'failed') {
                showAlert(portAllowedState?.deleteError || 'Error deleting address pair', 'error');
                setLoadingOperation('');
                dispatch(resetDeleteStatus());
            } else if (portAllowedState?.deleteStatus === 'loading') {
                setLoadingOperation('Working...');
            }
        } catch (error) {
            showAlert('An unexpected error occurred during delete operation', 'error');
            setLoadingOperation('');
            dispatch(resetDeleteStatus());
        }
    }, [portAllowedState?.deleteStatus, portAllowedState?.deleteError, dispatch, portId]);


    const handleCreate = () => {
        const obj = {
            ip_address: addressData?.ip_address_or_cidr,
            mac_address: addressData?.mac_address,
            port_id: portId,
        };
        dispatch(createAllowedAddressPair(obj as any));
    };

    const handleCancel = () => {
        setAddressData({
            ip_address_or_cidr: "",
            mac_address: ""
        });
    };;

    const handleDeleteConfirmation = () => {
        setOpenDeleteConfirmation(false);
        setOpenFinalDeleteConfirmation(true);
        setValue('');
    };

    const handleFinalDelete = () => {
        const deleteObj = {
            port_id: portId,
            ip_address: selectedItem?.ip_address_or_cidr,
            mac_address: selectedItem?.mac_address
        };
        dispatch(deleteAllowedAddressPair(deleteObj));
    };

    const closeDeleteDialogs = () => {
        setOpenDeleteConfirmation(false);
        setOpenFinalDeleteConfirmation(false);
        setSelectedItem(null);
        setValue('');
    };

    const handleSelectionChange = (selectedIds: readonly number[]) => {
        const selectedAddressObjects = selectedIds.map(id => {
            const address = addressList.find(p => p.id === id);
            return address ? {
                ip_address: address.ip_address_or_cidr,
                mac_address: address.mac_address
            } : null;
        }).filter(Boolean);

        setSelectedAddresses(selectedAddressObjects as any);
    };

    const handleBulkDelete = (selectedIds: readonly number[]) => {
        const selectedAddressObjects = selectedIds.map(id => {
            const address = addressList.find(p => p.id === id);
            return address ? {
                ip_address: address.ip_address_or_cidr,
                mac_address: address.mac_address
            } : null;
        }).filter(Boolean);

        setSelectedAddresses(selectedAddressObjects as any);

        if (!selectedIds || selectedIds.length === 0) {
            showAlert('Please select at least one address pair to delete', 'warning');
            return;
        }
        setOpenBulkDeleteConfirmation(true);
    };

    const handleBulkDeleteConfirmation = () => {
        setOpenBulkDeleteConfirmation(false);
        setOpenFinalBulkDeleteConfirmation(true);
    };

    // useEffect to monitor bulk delete operation status
    useEffect(() => {
        if (portAllowedState?.deleteStatusBulk === 'succeeded') {
            showAlert(portAllowedState?.deletedItemsBulk?.status?.message || `${selectedAddresses?.length} address pair(s) deleted successfully`, 'success');
            setLoadingOperation('');
            setOpenFinalBulkDeleteConfirmation(false);
            setValue('');
            setSelectedAddresses([]);
            if (portId) {
                setTimeout(() => {
                    dispatch(fetchPortDetails({ PortId: portId }));
                }, 2000);
            }
            dispatch(resetDeleteStatus());
        } else if (portAllowedState?.deleteStatusBulk === 'failed') {
            showAlert(portAllowedState?.deleteErrorBulk || 'Error deleting address pairs', 'error');
            setLoadingOperation('');
            dispatch(resetDeleteStatus());
        } else if (portAllowedState?.deleteStatusBulk === 'loading') {
            setLoadingOperation('Working...');
        }
    }, [portAllowedState?.deleteStatusBulk, portAllowedState?.deleteErrorBulk, selectedAddresses.length, dispatch, portId]);

    const handleFinalBulkDelete = () => {
        const bulkDeleteObj = {
            port_id: portId,
            pairs: selectedAddresses
        };
        dispatch(deleteAllowedAddressPairBulk(bulkDeleteObj));
    };

    const closeBulkDeleteDialogs = () => {
        setOpenBulkDeleteConfirmation(false);
        setOpenFinalBulkDeleteConfirmation(false);
        setValue('');
    };

    return (
        <div
            role="tabpanel"
            className="table-scroll-handling"
        >
            <ECPGrid size={12}>
                <ECPBox className='portlist-container'>
                    {alert.message && (
                        <ECPGrid size={5}>
                            <ECPAlert severity={alert.type || "info"} message={alert?.message} showCloseButton={false} />
                        </ECPGrid>
                    )}

                    {/* Create Address Form */}
                    <CreateAllowedAddressForm
                        addressData={{
                            ...addressData,
                            existingAddresses: allTableData
                        }}
                        setAddressData={setAddressData}
                        onCreate={handleCreate}
                        onCancel={handleCancel}
                    // onHelp={handleHelp}
                    />

                    <ECPGrid size={12}>
                        <ECPTableSearch
                            columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                            data={addressList}
                            label='Columns'
                            allowEmpty={false}
                            onFilter={(item: any) => getSearchDetail(item)}
                        />
                    </ECPGrid>

                    <ECPGrid size={12}>
                        <ECPBackdrop
                            statusText={loadingOperation || 'Loading...'}
                            open={loadingOperation !== ''}
                        />
                        <ECPTable
                            columns={columns}
                            rows={addressList}
                            showCheckBox={true}
                            showRefreshButton={true}
                            showDeleteButton={isDeleteAllowedAddress}
                            deleteButtonDisabled={selectedAddresses.length === 0}
                            onSelectionChange={handleSelectionChange}
                            showRowDeleteButton={true}
                            actionType="delete"
                            rowBtnLabel="DELETE"
                            deleteButtonLabel="DELETE"
                            doPaginationAndSorting={handleSortingAndPagination}
                            doRefresh={doRefresh}
                            doDelete={handleBulkDelete}
                            doRowAction={doRowAction}
                            pageNumber={pageNumber}
                            perPage={rowsPerPage}
                            totalItem={filteredData?.length > 0 ? filteredData?.length : allTableData?.length}
                            pageSize={Utils?.constants?.pageSize}
                        />
                    </ECPGrid>

                    {/* Delete Confirmation Dialog */}
                    <ECPDialog
                        open={openDeleteConfirmation}
                        title='Delete Address Confirmation'
                        className='ECP-dialog'
                        sx={{
                            m: 0,
                            '& .MuiPaper-root': {
                                width: '31vw',
                            },
                            '& .MuiInputBase-root': { width: '100%' },
                        }}
                        body={
                            <>
                                <div className="delete-dialog-content">
                                    <ECPTypography className="delete-dialog-text">
                                        You are about to delete  “<strong> {selectedItem?.ip_address_or_cidr}</strong>”.
                                    </ECPTypography>

                                    <ECPTypography className="delete-dialog-text">
                                        This action is permanent and cannot be undone.
                                    </ECPTypography>

                                    <ECPTypography className="delete-dialog-text">
                                        To confirm deletion, type <strong className="danger-text">DELETE</strong> (case-sensitive) in the text box below.
                                    </ECPTypography>
                                </div>
                                <div className="delete-dialog-input">
                                    <ECPTextField
                                        ishelpertext={false}
                                        sx={{
                                            width: '100% !important',
                                            margin: "0",
                                            "& .MuiInputBase-root": {
                                                width: "100%",
                                            },
                                        }} variant='outlined' value={value} onChange={(e: any) => setValue(e.target.value)} placeholder='DELETE' />
                                </div>
                            </>
                        }
                        actions={
                            <>
                                <ECPButton 
                                onClick={closeDeleteDialogs} 
                                className='cancel-button' 
                                label='CANCEL' 
                                variant='outlined' 
                                sx={{width:"auto"}} />

                                <ECPButton label='CONTINUE'
                               // className={`continue-button ${value !== "DELETE" ? 'disabled' : 'enabled'}`} 
                                disabled={value !== "DELETE"}
                                sx={{width:"auto"}}
                                onClick={handleDeleteConfirmation} />
                            </>
                        }
                    />

                    <ECPDialog
                        open={openFinalDeleteConfirmation}
                        className='Delete-dialog'
                        title='Final Delete Confirmation'
                        sx={{
                            m: 0,
                            '& .MuiPaper-root': {
                                width: '30.08vw',
                            },
                        }}
                        body={
                            <>
                                <div className="final-delete-dialog-content">
                                    <ECPTypography className="delete-dialog-text">
                                        Are you sure you want to permanently delete this address pair ?
                                    </ECPTypography>

                                    <ECPTypography className="delete-dialog-text">
                                        This action cannot be undone later.
                                    </ECPTypography>
                                </div>
                            </>
                        }
                        actions={
                            <>
                                <ECPButton onClick={closeDeleteDialogs}
                                 className='final-cancel-button'
                                 label='CANCEL'
                                 variant='outlined'
                                 sx={{width:"auto"}}
                                  />
                                  
                                <ECPButton label='DELETE'
                                    onClick={handleFinalDelete}
                                    className='delete-button'
                                    sx={{width:"auto"}} />
                            </>
                        }
                    />

                    {/* Bulk Delete Confirmation Dialogs */}
                    <ECPDialog
                        open={openBulkDeleteConfirmation}
                        title='Bulk Delete Confirmation'
                        className='ECP-dialog'
                        sx={{
                            m: 0,
                            '& .MuiPaper-root': {
                                width: '31vw',
                            },
                            '& .MuiInputBase-root': { width: '100%' },
                        }}
                        body={
                            <>
                                <div className="bulk-delete-dialog-content">
                                    <ECPTypography className="delete-dialog-text">
                                        You are about to delete <strong> {selectedAddresses?.length} </strong> address pairs.
                                    </ECPTypography>
                                    <ECPTypography className="delete-dialog-text">
                                        This action is permanent and cannot be undone.
                                    </ECPTypography>
                                    <ECPTypography className="delete-dialog-text">
                                        To confirm deletion, type <strong className="danger-text">DELETE</strong> (case-sensitive) in the text box below.
                                    </ECPTypography>
                                </div>
                                <div className="bulk-delete-dialog-input">
                                    <ECPTextField sx={{ width: '100%' }} variant='outlined' value={value} onChange={(e: any) => setValue(e.target.value)} placeholder='DELETE' />
                                </div>
                            </>
                        }
                        actions={
                            <>
                                <ECPButton onClick={closeBulkDeleteDialogs} 
                                className='cancel-button'
                                 label='CANCEL' variant='outlined' />


                                <ECPButton label='CONTINUE' 
                                className={`continue-button ${value !== "DELETE" ? 'disabled' : 'enabled'}`}
                                disabled={value !== "DELETE"}
                                onClick={handleBulkDeleteConfirmation} />
                            </>
                        }
                    />

                    <ECPDialog
                        open={openFinalBulkDeleteConfirmation}
                        className='Delete-dialog'
                        title='Final Bulk Delete Confirmation'
                        sx={{
                            m: 0,
                            '& .MuiPaper-root': {
                                width: '30.08vw',
                            },
                        }}
                        body={
                            <>
                                <div className="final-delete-dialog-content">
                                    <ECPTypography className="delete-dialog-text">
                                        Are you sure you want to permanently delete <strong>{selectedAddresses.length}</strong> selected address pair(s)?
                                    </ECPTypography>
                                    <ECPTypography className="delete-dialog-text">
                                        This action cannot be undone later.
                                    </ECPTypography>
                                </div>
                            </>
                        }
                        actions={
                            <>
                                <ECPButton onClick={closeBulkDeleteDialogs} 
                                className='final-cancel-button' 
                                label='CANCEL' 
                                variant='outlined' />
                                <ECPButton label='DELETE'
                                 color="error"
                                    onClick={handleFinalBulkDelete}
                                    className='delete-button' />
                            </>
                        }
                    />
                </ECPBox>
            </ECPGrid>
        </div>
    );
};

const CreateAllowedAddressForm = ({
    addressData,
    setAddressData,
    onCreate,
    onCancel,
    //onHelp
}: any) => {
    // Get existing addresses from parent component via props
    const existingAddresses = (addressData?.existingAddresses || []).map((addr: any) =>
        addr?.ip_address_or_cidr || addr?.ip_address_or_cidr
    ).filter((addr: string) => addr && addr !== "-"); // Filter out empty and placeholder values

    type RootState = ReturnType<typeof store.getState>;

    //permission-checklist
    const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
    const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
    const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;

    const isCreatePortAddressAllowed = permissionList?.allowed_rules?.includes("create_port:allowed_address_pairs");
    const isIpAddressAllowed = permissionList?.allowed_rules?.includes("create_port:allowed_address_pairs:ip_address"); //
    const isMACOptionAllowed = permissionList?.allowed_rules?.includes("create_port:allowed_address_pairs:mac_address"); //

    // Check if IP/CIDR already exists
    const isDuplicateIpAddress = (ip: string): boolean => {
        if (!ip || ip.trim() === '') return false;
        const trimmedIp = ip.trim();
        return existingAddresses.some((existing: string) =>
            existing && existing.toLowerCase() === trimmedIp.toLowerCase()
        );
    };


    // IP address validation function
    const validateIpAddress = (ip: string): string | null => {
        if (!ip || ip.trim() === '') {
            return 'IP address or CIDR is required';
        }
        const trimmedIp = ip.trim();

        // Check for duplicates first
        if (isDuplicateIpAddress(trimmedIp)) {
            return `This IP address or CIDR already exists.`;
        }

        // IPv4 address pattern (e.g., 192.168.1.1)
        const ipv4Pattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        // CIDR pattern (e.g., 192.168.1.0/24)
        const cidrPattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/([0-9]|[12][0-9]|3[0-2])$/;
        // Check if it's a valid IPv4 or CIDR
        if (!ipv4Pattern.test(trimmedIp) && !cidrPattern.test(trimmedIp)) {
            return 'Invalid IP address or CIDR format. Use valid IPv4 (e.g., 192.168.1.1) or CIDR (e.g., 192.168.1.0/24)';
        }
        return null;
    };

    // MAC address validation function
    const validateMacAddress = (mac: string): string | null => {
        if (!mac || mac.trim() === '') {
            return null; // MAC address is optional
        }
        // MAC address regex patterns
        const macPatterns = [
            /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/, // xx:xx:xx:xx:xx:xx or xx-xx-xx-xx-xx-xx
            /^[0-9A-Fa-f]{12}$/, // xxxxxxxxxxxx (12 hex digits)
            /^([0-9A-Fa-f]{4}\\.){2}([0-9A-Fa-f]{4})$/ // xxxx.xxxx.xxxx (Cisco format)
        ];
        const isValidFormat = macPatterns.some(pattern => pattern.test(mac.trim()));
        if (!isValidFormat) {
            return 'Invalid MAC address format. Use: 12:34:56:78:90:ab, 12-34-56-78-90-ab, or 123456789abc';
        }
        return null;
    };

    // Form validation
    const isFormValid = () => {
        const ipError = validateIpAddress(addressData?.ip_address_or_cidr);
        const macError = addressData?.mac_address ? validateMacAddress(addressData?.mac_address) : null;
        return !ipError && !macError;
    };
    const [errors, setErrors] = useState<any>({});

    const isAllowedAddressPair = permissionList?.allowed_rules_grouped?.create_port?.includes("allowed_address_pairs");

    return (
    isAllowedAddressPair && <ECPGrid size={12} className="create-port-accordion-container">
        {isCreatePortAddressAllowed &&
            <ECPAccordion title="Add Allowed Address Pair"
                leftIcon={'add'}>
                <ECPGrid container spacing={2} className="form-section">
                    <ECPGrid size={12} sx={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* Inputs first */}
                        <div className="form-input-container">
                            {isIpAddressAllowed &&
                                <ECPTextField
                                    className="create-port-text-field"
                                    variant='outlined'
                                    label='IP Address or CIDR*'
                                    value={addressData?.ip_address_or_cidr || ''}
                                    size='small'
                                    onChange={(e) => {
                                        const newValue = e.target.value;
                                        setAddressData((prev: any) => ({ ...prev, ip_address_or_cidr: newValue }));
                                        // Real-time validation
                                        const ipError = validateIpAddress(newValue);
                                        setErrors((prev: any) => ({ ...prev, ip_address_or_cidr: ipError }));
                                    }}
                                    error={!!errors.ip_address_or_cidr}
                                    helperText={errors.ip_address_or_cidr}
                                />
                            }
                            {isMACOptionAllowed &&
                                <ECPTextField
                                    className="create-port-text-field"
                                    variant='outlined'
                                    label='MAC Address'
                                    value={addressData?.mac_address || ''}
                                    size='small'
                                    onChange={(e) => {
                                        const newValue = e.target.value;
                                        setAddressData((prev: any) => ({ ...prev, mac_address: newValue }));

                                        // Real-time validation only if value is provided
                                        if (newValue.trim()) {
                                            const macError = validateMacAddress(newValue);
                                            setErrors((prev: any) => ({ ...prev, mac_address: macError }));
                                        } else {
                                            setErrors((prev: any) => ({ ...prev, mac_address: null }));
                                        }
                                    }}
                                    error={!!errors.mac_address}
                                    helperText={errors.mac_address}
                                />
                            }
                        </div>

                        {/* Buttons at the bottom */}
                        <ECPBox
                            className="form-buttons"
                            sx={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
                        >
                            <ECPButton
                                onClick={onCreate}
                                disabled={!isFormValid()}
                                variant="contained"
                                label="CREATE"
                                className="submit-btn"
                                sx={{
                                    backgroundColor: !isFormValid() ? '#cccccc' : '#0081A7',
                                    color: '#FFFFFF',
                                    '&:hover': {
                                        backgroundColor: !isFormValid() ? '#cccccc' : '#006B91'
                                    },
                                    cursor: !isFormValid() ? 'not-allowed' : 'pointer'
                                }}
                            />
                            <ECPButton
                                onClick={onCancel}
                                variant="outlined"
                                label="CANCEL"
                                className="cancel-btn"
                                sx={{
                                    color: '#003560',
                                    borderColor: '#003560'
                                }}
                            />
                            <div style={{ display: "none" }}>
                                <ECPButton
                                    // onClick={onHelp}
                                    variant="outlined"
                                    label="HELP"
                                    className="help-btn"
                                    startIcon={<ECPMuiIcon iconName='HelpOutline' />}
                                />
                            </div>
                        </ECPBox>

                    </ECPGrid>
                </ECPGrid>
            </ECPAccordion>
        }
    </ECPGrid>
);
};

export default PortAllowedAddress;