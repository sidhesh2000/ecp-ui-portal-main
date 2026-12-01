import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from 'ecp-store/store';
import { ECPTable, ECPTableSearch, ECPBackdrop, ECPBreadcrumb, ECPGrid, ECPDivider, ECPMiniDashboard, ECPAlert, ECPTypography } from "ecp-design-system";
import type { DashboardItem } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { fetchNetworkList, resetNetworkList } from '../../../slices/network-list-slice';
import { resetSubnetsList } from '../../../slices/subnets-list-slice';
import { resetPortsList } from '../../../slices/ports-list-slice';
import { Utils, sortTableData, applyClientSideFilters, applyPagination, formatSubnets } from "ecp-utils-lib";
import { resetOverviewDetail } from '../../../slices/overview-details-slice';
import './network-list.scss'

const NetworkList = React.memo(() => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [rows, updateRows] = useState<any[]>([]);


    const [allTableData, setAllTableData] = useState<any>([]);
    const [pageNumber, setPageNumber] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState<any>(10);
    const [activeFilters, setActiveFilters] = useState([]); // Store active search filters
    const [filteredData, setFilteredData] = useState<any[]>([]); // Store filtered data
    const [loadingOperation, setLoadingOperation] = useState('');


    type RootState = ReturnType<typeof store.getState>;
    const networkList = useSelector((state: RootState) => state?.networkListReducer?.items);
    const status = useSelector((state: RootState) => state?.networkListReducer?.status);
    const error = useSelector((state: RootState) => state?.networkListReducer?.error);



    //permission-checklist
    const neutronPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.neutronPermissionList);
    const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'neutron');
    const permissionList = neutronPermissionList ? neutronPermissionList : userPermissionData;

    const isNetworkList = permissionList?.allowed_rules?.includes("get_network");

    const columns: any[] = [

        {
            id: 'name',
            type: 'text',
            disablePadding: true,
            label: Utils.translate('network.networkList.name'),
            isLink: true,
            link: '/network/networks'
        },
        {
            id: 'subnets_associated',
            type: 'text',
            disablePadding: false,
            label: Utils.translate('network.networkList.subnetAssociated'),
        },
        {
            id: 'shared',
            type: 'text',
            disablePadding: false,
            label: Utils.translate('network.networkList.shared'),
        },
        {
            id: 'external',
            type: 'text',
            disablePadding: false,
            label: Utils.translate('network.networkList.external'),
        },
        {
            id: 'status',
            type: 'text',
            disablePadding: true,
            label: Utils.translate('network.networkList.status'),
            isLink: false,
        },
        {
            id: 'admin_state',
            type: 'text',
            disablePadding: false,
            label: Utils.translate('network.networkList.adminStateUp'),
        },

    ];

    type AlertType = 'success' | 'error' | 'info' | 'warning' | null;
    const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
        message: '',
        type: null,
    });

    const showAlert = useCallback(
        (message: string | any, type: any) => {
            // Ensure message is always a string
            const safeMessage = typeof message === 'string' ? message :
                message?.details || message?.message ||
                message?.error || JSON.stringify(message) || "An error occurred";
            setAlert({ message: safeMessage, type });

            // Reset instance action state after showing alert
            // dispatch(resetInstanceAction());
        },
        [dispatch] // Add dispatch to dependency array
    );

    useEffect(() => {
        return (
            () => {
                // dispatch(resetNetworkList());
                dispatch(resetSubnetsList());
                dispatch(resetPortsList());
                dispatch(resetOverviewDetail())
            }
        )
    }, []);


    const requestParam = {
        refresh: false
    }

    useEffect(() => {
        if (status === 'idle' && isNetworkList) {
            setLoadingOperation('Loading...');
            dispatch(fetchNetworkList(requestParam));
        }
        else if (status === 'succeeded') {
            setLoadingOperation(''); // Clear loading operation when succeeded
            const networkData = networkList?.data?.length > 0 ? networkList?.data?.map((list: any) => {
                const subnets = formatSubnets(list?.subnets_associated);

                const subnetSearchText = subnets
                    .map((item: any) => {
                        if (item.subnetValue === "-") {
                            return "-";
                        }

                        return [
                            item.networkName,
                            item.subnetValue,
                        ]
                            .filter(Boolean)
                            .join(" ");
                    })
                    .join(" ");

                return {
                    id: list?.id,
                    name: list?.name,
                    subnets_associated: (
                        <>
                            {subnets.map((item, index) => {
                                if (item.subnetValue === "-") {
                                    return (
                                        <ECPTypography key={index} variant="body2" component="div">
                                            -
                                        </ECPTypography>
                                    );
                                }

                                return (
                                    <ECPTypography key={index} variant="body2" component="div">
                                        {item.networkName && (
                                            <ECPTypography component="span" fontWeight={600} display="inline">
                                                {item.networkName}
                                            </ECPTypography>
                                        )}
                                        {/* add the space only when subnetValue is non-empty */}
                                        {item.subnetValue ? (item.networkName ? ` ${item.subnetValue}` : item.subnetValue) : null}
                                    </ECPTypography>
                                );
                            })}
                        </>
                    ),
                    subnets_associated_search: subnetSearchText,
                    shared: list?.shared,
                    external: list?.external,
                    status: list?.status,
                    admin_state: list?.admin_state,
                }
            }) : [];
            const start = (pageNumber - 1) * rowsPerPage;
            const end = start + rowsPerPage;
            setAllTableData(networkData)
            updateRows(networkData?.slice(start, end));
        }
        else if (status === "failed") {
            setLoadingOperation("");
            const errMsg = typeof error === 'string'
                ? error
                : error?.details || error?.message || error?.error ||
                (typeof error?.data === 'string' ? error.data : 'Something went wrong');
            showAlert(errMsg, "error");
            // dispatch(resetNetworkList());
        }
    }, [status]);

    const doRefresh = () => {
        // showAlert("", null);       
        setLoadingOperation('Loading...');
        dispatch(resetNetworkList());
        dispatch(fetchNetworkList({ refresh: true }));
    }

    const doRowAction = (rowInfo: any, action: any) => {
        console.log(rowInfo, "action", action);
    }

    const doClickCellLink = (rowInfo: any, columnInfo: any) => {
        console.log("rowInfo", rowInfo, "columnInfo", columnInfo, "doCellLink");
        navigate(`${columnInfo.link}/${rowInfo?.id}`, { state: { name: rowInfo?.name } });

    }

    // Dashboard configuration
    const dashboardItems: DashboardItem[] = [
        {
            label: Utils.translate('network.networkList.totalNetworks'),
            value: networkList?.meta?.total || 0,
            className: "dashboard-font-value"
        },
        {
            label: Utils.translate('network.networkList.active'),
            value: networkList?.meta?.active || 0,
            className: "dashboard-font-value",
            showDivider: true,
            dividerClassName: "dashboard-divider"
        },
        {
            label: Utils.translate('network.networkList.down'),
            value: networkList?.meta?.down || 0,
            className: "dashboard-font-value",
            showDivider: true,
            dividerClassName: "dashboard-divider1"
        },
        {
            label: Utils.translate('network.networkList.error'),
            value: networkList?.meta?.error || 0,
            className: "dashboard-font-value",
            showDivider: true,
            dividerClassName: "dashboard-divider2"
        },
        ...(networkList?.meta?.others != null && networkList?.meta?.others > 0 ? [{
            label: Utils.translate("common.others"),
            value: networkList?.meta?.others,
            className: "dashboard-font-value",
            showDivider: true,
            dividerClassName: "dashboard-divider3"
        }] : [])
    ];

    // // Calculate dashboard size based on actual items
    const calculateDashboardSize = () => {
        const titleColumns = 1; // For "Network Summary" title
        const itemColumns = dashboardItems.length * 2; // Each item takes 2 columns (value + label)
        return titleColumns + itemColumns;
    };

    useEffect(() => {
        const start = (pageNumber - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        updateRows(allTableData?.slice(start, end));
    }, [pageNumber, rowsPerPage]);

    //Searching  Sorting and Pagination
    const handleSortingAndPagination = (
        orderBy: string,
        order: string,
        pageNumber: number,
        rowsPerPage: string
    ) => {
        setRowsPerPage(Number(rowsPerPage));
        setPageNumber(Number(pageNumber));
        if (orderBy || activeFilters.length > 0) {
            const sortColumn = orderBy === "subnets_associated" ? "subnets_associated_search" : orderBy;
            const sorted = sortTableData(allTableData, order, sortColumn);
            const start = (pageNumber - 1) * Number(rowsPerPage);
            const end = start + Number(rowsPerPage);
            const paginated = sorted.slice(start, end);
            updateRows(paginated);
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
            column: item.column === "subnets_associated" ?
                "subnets_associated_search" : item.column,
            value: item.value
        }));
        setActiveFilters(newFilters);
        setPageNumber(1);
    }

    useEffect(() => {
        const filtered = applyClientSideFilters(allTableData, activeFilters);
        setFilteredData(filtered);
        const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
        updateRows(paginated);
    }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

    return (
        <>
            <ECPGrid size={12}>
                <ECPBreadcrumb
                    pathname='/network/networks'
                    onNavigate={(path: any) => navigate(path)} />
                <ECPDivider variant="fullWidth" />
            </ECPGrid>
            {!status && alert.message && (
                <ECPGrid size={5} >
                    <ECPAlert severity={alert.type || "info"} message={alert.message} />
                </ECPGrid>
            )}

            <ECPGrid size={12}>

                <ECPMiniDashboard
                    titleTranslationKey="network.networkList.networkSummary"
                    items={dashboardItems}
                    dashboardSize={calculateDashboardSize()} // ✅ Dynamic size based on items
                // actions={dashboardActions}
                />

            </ECPGrid>

            <ECPGrid size={12} >
                <ECPTableSearch
                    columns={columns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                    data={rows}
                    label='Columns'
                    allowEmpty={false}
                    onFilter={getSearchDetail}
                // isAPISearch={true}
                />
            </ECPGrid>

            <ECPGrid size={12}>
                <ECPBackdrop
                    statusText={loadingOperation || 'Loading...'}
                    open={status === 'loading' || loadingOperation !== '' ? true : false}
                />
                <ECPTable
                    columns={columns || []}
                    rows={rows || []}
                    showRefreshButton={true}
                    doRefresh={() => {
                        showAlert("", null);
                        doRefresh();
                    }}
                    doRowAction={doRowAction}
                    doClickCellLink={doClickCellLink}
                    doPaginationAndSorting={handleSortingAndPagination}
                    pageNumber={networkList?.meta?.page || 1}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : networkList?.data?.length}
                    pageSize={Utils?.constants?.pageSize || [10, 25, 50, 100]}

                />
            </ECPGrid>
        </>

    )
})

export default NetworkList;