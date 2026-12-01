// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams,useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import { 
  ECPBreadcrumb, 
  ECPTable, 
  ECPGrid,
  ECPBackdrop,
  ECPDivider,
  DetailTabPanel,
  ECPTableSearch,
  ECPMenu,
  ECPMenuItem,
  ECPListItemIcon,
  ECPListItemText,
  ECPBox,
  ECPDynamicTabs,
  ECPDynamicTab,
  ECPTypography
} from "ecp-design-system";
import { fetchListenerPools, fetchListenerListeners, fetchListenerL7Policies } from "../../../slices/loadbalancer-listener-details-slice";

function TabPanel(props: {
  children?: React.ReactNode;
  index: number;
  value: number;
}) {
  const { children, value, index, ...other } = props;
  return (
    <div
      style={{ height: '100%' }}
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index &&
        <ECPBox sx={{ height: '100%', overflowY: 'auto' }}>
          {children}
        </ECPBox>}
    </div>
  );
}

function primaryTabProps(index: number) {
  return {
    id: `tab-${index}`,
    "aria-controls": `tabpanel-${index}`,
  };
}

const LoadBalancerListenerDetails = React.memo(() => {
  const { loadbalancerId, listenerId } = useParams<{ 
    loadbalancerId: string; 
    listenerId: string 
  }>();
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [poolsRows, updatePoolsRows] = useState<any[]>([]);
  const [poolsAllTableData, setPoolsAllTableData] = useState<any[]>([]);
  const [poolsPageNumber, setPoolsPageNumber] = useState(1);
  const [poolsRowsPerPage, setPoolsRowsPerPage] = useState<any>(10);
  const [poolsActiveFilters, setPoolsActiveFilters] = useState<any[]>([]);
  const [poolsFilteredData, setPoolsFilteredData] = useState<any[]>([]);
  const [expandedPoolsRowId, setExpandedPoolsRowId] = useState<string | null>(null);
  
  const [l7PoliciesRows, updateL7PoliciesRows] = useState<any[]>([]);
  const [l7PoliciesAllTableData, setL7PoliciesAllTableData] = useState<any[]>([]);
  const [l7PoliciesPageNumber, setL7PoliciesPageNumber] = useState(1);
  const [l7PoliciesRowsPerPage, setL7PoliciesRowsPerPage] = useState<any>(10);
  const [l7PoliciesActiveFilters, setL7PoliciesActiveFilters] = useState<any[]>([]);
  const [l7PoliciesFilteredData, setL7PoliciesFilteredData] = useState<any[]>([]);
  const [expandedL7PoliciesRowId, setExpandedL7PoliciesRowId] = useState<string | null>(null);
  
  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  type RootState = ReturnType<typeof store.getState>;
  
  const poolResponse = useSelector((state: RootState) => state.listenerPoolsReducer || {});
  const listenersResponse = useSelector((state: RootState) => state.listenerPoolsReducer?.listenerListeners || {});
  const l7PoliciesResponse = useSelector((state: RootState) => state.listenerPoolsReducer?.listenerL7Policies || {});

  const poolStatus = poolResponse?.status || 'idle';
  const listenerStatus = listenersResponse?.status || 'idle';
  const l7PoliciesStatus = l7PoliciesResponse?.status || 'idle';

  const poolData = poolResponse?.items?.data || [];
  const listenerData = listenersResponse?.data || [];
  const l7PoliciesData = l7PoliciesResponse?.data || [];

  const formatPoolsData = useMemo(() => {
    if (!poolData || poolData.length === 0) return [];
    return poolData.map((pool: any) => ({
      id: pool.id || '-',
      name: pool.name || '-',
      description: pool.description || '-',
      protocol: pool.protocol || '-',
      algorithm: pool.lb_algorithm || '-',
      admin_state_up: pool.admin_state_up === true ? "Yes" : "No",
      provisioning_status: pool.provisioning_status || '-',
      operating_status: pool.operating_status || '-',
      health_monitor_id: pool.health_monitor_id || 'None',
      session_persistence: pool.session_persistence || 'None',
      project_id: pool.project_id || '-',
      created_at: pool.created_at || '-',
      updated_at: pool.updated_at || '-',
    }));
  }, [poolData]);

  const formatL7PoliciesData = useMemo(() => {
    if (!l7PoliciesData || l7PoliciesData.length === 0) return [];
    return l7PoliciesData.map((policy: any) => ({
      id: policy.id || '-',
      name: policy.name || '-',
      description: policy.description || '-',
      action: policy.action || '-',
      position: policy.position || '-',
      provisioning_status: policy.provisioning_status || '-',
      operating_status: policy.operating_status || '-',
      admin_state_up: policy.admin_state_up === true ? "Yes" : "No",
      project_id: policy.project_id || '-',
      created_at: policy.created_at || '-',
      updated_at: policy.updated_at || '-',
      listener_id: policy.listener_id || '-',
    }));
  }, [l7PoliciesData]);

  useEffect(() => {
    if (listenerId) {
      dispatch(fetchListenerListeners({ listenerId: loadbalancerId }));
      dispatch(fetchListenerPools({ listenerId: listenerId }));
      dispatch(fetchListenerL7Policies({ listenerId: listenerId }));
    }
  }, [dispatch, loadbalancerId, listenerId]);

  useEffect(() => {
    if (poolStatus === "succeeded" && formatPoolsData.length > 0) {
      const start = (poolsPageNumber - 1) * poolsRowsPerPage;
      const end = start + poolsRowsPerPage;
      setPoolsAllTableData(formatPoolsData);
      updatePoolsRows(formatPoolsData?.slice(start, end));
    }
  }, [poolStatus, formatPoolsData]);

  useEffect(() => {
    if (formatL7PoliciesData.length > 0) {
      const start = (l7PoliciesPageNumber - 1) * l7PoliciesRowsPerPage;
      const end = start + l7PoliciesRowsPerPage;
      setL7PoliciesAllTableData(formatL7PoliciesData);
      updateL7PoliciesRows(formatL7PoliciesData?.slice(start, end));
    }
  }, [l7PoliciesStatus, formatL7PoliciesData]);

  useEffect(() => {
    const start = (poolsPageNumber - 1) * poolsRowsPerPage;
    const end = start + poolsRowsPerPage;
    updatePoolsRows(poolsAllTableData?.slice(start, end));
  }, [poolsPageNumber, poolsRowsPerPage]);

  useEffect(() => {
    const start = (l7PoliciesPageNumber - 1) * l7PoliciesRowsPerPage;
    const end = start + l7PoliciesRowsPerPage;
    updateL7PoliciesRows(l7PoliciesAllTableData?.slice(start, end));
  }, [l7PoliciesPageNumber, l7PoliciesRowsPerPage]);

  useEffect(() => {
    const filtered = applyClientSideFilters(poolsAllTableData, poolsActiveFilters);
    setPoolsFilteredData(filtered);
    const paginated = applyPagination(filtered, poolsPageNumber, poolsRowsPerPage);
    updatePoolsRows(paginated);
  }, [poolsAllTableData, poolsActiveFilters, poolsPageNumber, poolsRowsPerPage]);

  useEffect(() => {
    const filtered = applyClientSideFilters(l7PoliciesAllTableData, l7PoliciesActiveFilters);
    setL7PoliciesFilteredData(filtered);
    const paginated = applyPagination(filtered, l7PoliciesPageNumber, l7PoliciesRowsPerPage);
    updateL7PoliciesRows(paginated);
  }, [l7PoliciesAllTableData, l7PoliciesActiveFilters, l7PoliciesPageNumber, l7PoliciesRowsPerPage]);

  const handlePoolsSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setPoolsRowsPerPage(Number(rowsPerPage));
    setPoolsPageNumber(Number(pageNumber));
    if (orderBy || poolsActiveFilters.length > 0) {
      const sorted = sortTableData(poolsAllTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      updatePoolsRows(paginated);
      return setPoolsAllTableData(sorted);
    }
  };

  const handleL7PoliciesSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setL7PoliciesRowsPerPage(Number(rowsPerPage));
    setL7PoliciesPageNumber(Number(pageNumber));
    if (orderBy || l7PoliciesActiveFilters.length > 0) {
      const sorted = sortTableData(l7PoliciesAllTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      updateL7PoliciesRows(paginated);
      return setL7PoliciesAllTableData(sorted);
    }
  };

  const getPoolsSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setPoolsActiveFilters([]);
      setPoolsPageNumber(1);
      return;
    }
    
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value
    }));
    
    setPoolsActiveFilters(newFilters);
    setPoolsPageNumber(1);
  };

  const getL7PoliciesSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setL7PoliciesActiveFilters([]);
      setL7PoliciesPageNumber(1);
      return;
    }
    
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value
    }));
    
    setL7PoliciesActiveFilters(newFilters);
    setL7PoliciesPageNumber(1);
  };

  const handlePoolsRowExpand = (rowId: string | number) => {
    const id = String(rowId);
    setExpandedPoolsRowId(id === expandedPoolsRowId ? null : id);
  };

  const handleL7PoliciesRowExpand = (rowId: string | number) => {
    const id = String(rowId);
    setExpandedL7PoliciesRowId(id === expandedL7PoliciesRowId ? null : id);
  };

  const getPoolsExpandedDetails = () => {
    if (expandedPoolsRowId) {
      const rowData = poolsAllTableData.find(row => row.id === expandedPoolsRowId);
      if (rowData) {
        const formatValue = (value: any): string => {
          if (value === "-") return "None";
          if (value === null || value === undefined) return "-";
          return String(value);
        };
        
        return {
          [expandedPoolsRowId]: {
            data: [{
              description: formatValue(rowData.description),
              health_monitor_id: formatValue(rowData.health_monitor_id),
              session_persistence: formatValue(rowData.session_persistence),
              project_id: formatValue(rowData.project_id),
              created_at: formatValue(rowData.created_at),
              updated_at: formatValue(rowData.updated_at)
            }]
          }
        };
      }
    }
    return {};
  };

  const getL7PoliciesExpandedDetails = () => {
    if (expandedL7PoliciesRowId) {
      const rowData = l7PoliciesAllTableData.find(row => row.id === expandedL7PoliciesRowId);
      if (rowData) {
        const formatValue = (value: any): string => {
          if (value === "-") return "None";
          if (value === null || value === undefined) return "-";
          return String(value);
        };
        
        return {
          [expandedL7PoliciesRowId]: {
            data: [{
              description: formatValue(rowData.description),
              listener_id: formatValue(rowData.listener_id),
              project_id: formatValue(rowData.project_id),
              created_at: formatValue(rowData.created_at),
              updated_at: formatValue(rowData.updated_at)
            }]
          }
        };
      }
    }
    return {};
  };

  const doPoolsRefresh = () => {
    setPoolsActiveFilters([]);
    setPoolsPageNumber(1);
    setExpandedPoolsRowId(null);
    if (listenerId) {
      dispatch(fetchListenerPools({ listenerId: listenerId }));
    }
  };

  const doL7PoliciesRefresh = () => {
    setL7PoliciesActiveFilters([]);
    setL7PoliciesPageNumber(1);
    setExpandedL7PoliciesRowId(null);
    if (listenerId) {
      dispatch(fetchListenerL7Policies({ listenerId: listenerId }));
    }
  };

  const doPoolsClickCellLink = (rowInfo: any, columnInfo: any) => {
    console.log("Pool cell link clicked:", rowInfo, columnInfo);
    
    if (columnInfo.id === 'name' && rowInfo.id && loadbalancerId) {
      navigate(`/network/load-balancers/${listenerId}/Pools/${rowInfo.id}`);
    }
  };

  const doL7PolicyClickCellLink = (rowInfo: any, columnInfo: any) => {
    console.log("L7 Policy cell link clicked:", rowInfo, columnInfo);
    
   if (columnInfo.id === 'name' && rowInfo.id && loadbalancerId) {
    navigate(`/network/load-balancers/${loadbalancerId}/l7policies/${rowInfo.id}`, {
      state: { 
        l7PolicyDetails: rowInfo, 
        previousPath: location.pathname 
      }
    });
  }

  };

  const doPoolsRowAction = (rowInfo: any, action: any) => {
    console.log("Pool row action:", rowInfo, action);
  };

  const doL7PoliciesRowAction = (rowInfo: any, action: any) => {
    console.log("L7 policy row action:", rowInfo, action);
  };

  const handleMainChange = (_event: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action: string) => {
    console.log("Selected:", action);
    handleClose();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleString();
    } catch {
      return dateString;
    }
  };

  const formatBoolean = (value: boolean) => {
    return value ? 'Yes' : 'No';
  };

  const formatConnectionLimit = (limit: number) => {
    return limit === -1 ? 'Unlimited' : limit?.toString();
  };

  const poolsColumns = useMemo(() => [
    {
      id: 'name',
      type: 'link',
      disablePadding: true,
      label: 'Name',
      isLink: true
    },
    {
      id: 'protocol',
      type: 'text',
      disablePadding: false,
      label: 'Protocol',
    },
    {
      id: 'algorithm',
      type: 'text',
      disablePadding: false,
      label: 'LB Algorithm',
    },
    {
      id: 'provisioning_status',
      type: 'text',
      disablePadding: false,
      label: 'Provisioning Status',
    },
    {
      id: 'operating_status',
      type: 'text',
      disablePadding: false,
      label: 'Operating Status',
    },
    {
      id: 'admin_state_up',
      type: 'text',
      disablePadding: false,
      label: 'Admin State UP',
    },
  ], []);

  const l7PoliciesColumns = useMemo(() => [
    {
      id: 'name',
      type: 'link',
      disablePadding: true,
      label: 'Name',
      isLink: true
    },
    {
      id: 'action',
      type: 'text',
      disablePadding: false,
      label: 'Action',
    },
    {
      id: 'position',
      type: 'text',
      disablePadding: false,
      label: 'Position',
    },
    {
      id: 'provisioning_status',
      type: 'text',
      disablePadding: false,
      label: 'Provisioning Status',
    },
    {
      id: 'operating_status',
      type: 'text',
      disablePadding: false,
      label: 'Operating Status',
    },
    {
      id: 'admin_state_up',
      type: 'text',
      disablePadding: false,
      label: 'Admin State UP',
    },
  ], []);

  const poolsExpandableFields = useMemo(() => [
    { label: 'Description', value: 'description' },
    { label: 'Health Monitor ID', value: 'health_monitor_id' },
    { label: 'Session Persistence', value: 'session_persistence' },
    { label: 'Project ID', value: 'project_id' },
    { label: 'Created At', value: 'created_at' },
    { label: 'Updated At', value: 'updated_at' }
  ], []);

  const l7PoliciesExpandableFields = useMemo(() => [
    { label: 'Description', value: 'description' },
    { label: 'Listener ID', value: 'listener_id' },
    { label: 'Project ID', value: 'project_id' },
    { label: 'Created At', value: 'created_at' },
    { label: 'Updated At', value: 'updated_at' }
  ], []);

  const mainTabs = [
    Utils.translate('OVERVIEW'),
    Utils.translate('L7 POLICIES')
  ];

  const subTabConfig = [
    {
      label: "DETAILS",
      render: () => (
        <DetailTabPanel
          rows={[
            ['ID', listenerData[0]?.id || listenerId || 'N/A'],
            ['Name', listenerData[0]?.name || 'N/A'],
            ['Description', listenerData[0]?.description || 'None'],
            ['Project ID', listenerData[0]?.project_id || 'N/A'],
            ['Created At', formatDate(listenerData[0]?.created_at)],
            ['Updated At', formatDate(listenerData[0]?.updated_at)],
            [
              'Connection Limit',
              formatConnectionLimit(listenerData[0]?.connection_limit),
            ],
            [
              'Insert Headers',
              listenerData[0]?.insert_headers &&
              Object.keys(listenerData[0].insert_headers).length > 0
                ? JSON.stringify(listenerData[0].insert_headers)
                : '{}',
            ],
            [
              'Client Data Timeout',
              listenerData[0]?.client_data_timeout ?? 'N/A',
            ],
            [
              'Member Timeout',
              listenerData[0]?.member_connect_timeout ?? 'N/A',
            ],
            [
              'Member Data Timeout',
              listenerData[0]?.member_data_timeout ?? 'N/A',
            ],
            [
              'Default Pool Id',
              listenerData[0]?.default_pool ?? 'N/A',
            ],
          ]}
          columns={8}
        />
      )
    },
  ];

  const open = Boolean(anchorEl);
  
  const poolsTotalItems = poolsFilteredData?.length > 0 ? poolsFilteredData?.length : poolsAllTableData?.length;
  const l7PoliciesTotalItems = l7PoliciesFilteredData?.length > 0 ? l7PoliciesFilteredData?.length : l7PoliciesAllTableData?.length;

  if (listenerStatus === 'failed' || poolStatus === 'failed' || l7PoliciesStatus === 'failed') {
    return (
      <ECPGrid size={12}>
        <ECPTypography color="error">
          Failed to load data
        </ECPTypography>
      </ECPGrid>
    );
  }

  return (
    <>
      <ECPBackdrop
        statusText="Loading..."
        open={listenerStatus === 'loading' || poolStatus === 'loading' || l7PoliciesStatus === 'loading'}
      />

      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10}
            sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={`network/load-balancers/${loadbalancerId}/${listenerData[0]?.id }`}
              onNavigate={(path: any) => navigate(path)} />
          </ECPGrid>

          <ECPGrid container size={2} columns={2}
            sx={{
              justifyContent: "flex-end",
              alignItems: "center"
            }}>
            <div className="action-btn-wrapper">
              <ECPMenu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "right",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
              >
                <ECPMenuItem onClick={() => handleAction("edit")}>
                  <ECPListItemIcon>&uarr;</ECPListItemIcon>
                  <ECPListItemText>{Utils.translate('loadbalancer.overview.selectEdit')}</ECPListItemText>
                </ECPMenuItem>
                <ECPMenuItem onClick={() => handleAction("create_pool")}>
                  <ECPListItemIcon>&uarr;</ECPListItemIcon>
                  <ECPListItemText>{Utils.translate('loadbalancer.overview.createPool')}</ECPListItemText>
                </ECPMenuItem>
              </ECPMenu>
            </div>
          </ECPGrid>

          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      <ECPGrid size={12} sx={{
        alignItems: "stretch", 
        backgroundColor: "#f5f5f5",
        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
        marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
        height: "calc(100vh - 205px)",
        overflow: "hidden",
        fontFamily: "poppins"
      }}>
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
            }}>
            <ECPDynamicTabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" 
              sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <ECPDynamicTab key={index} label={label} {...primaryTabProps(index)} sx={{
                  justifyContent: "flex-start",
                  alignItems: "stretch",
                  marginBottom: "4px",
                  borderRadius: "4px 0 0 4px",
                  textTransform: "none",
                  textAlign: "left",
                }} />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>

          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
            <TabPanel value={mainTab} index={0}>
              {listenerData.length > 0 ? (
                <ECPGrid container columns={10} sx={{
                  alignItems: "stretch", 
                  height: "100%", 
                  font: "poppins"
                }}>
                  <ECPGrid size={2} sx={{
                    borderRight: 1, 
                    height: "100%",
                    borderColor: "divider", 
                    paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                  }}>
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
                        <ECPDynamicTab key={index} label={tab.label}
                          sx={{
                            alignItems: "stretch",
                            justifyContent: "flex-start",
                            marginBottom: "4px",
                            borderRadius: "4px 0 0 4px",
                            textTransform: "none",
                            textAlign: "left"
                          }}
                        />
                      ))}
                    </ECPDynamicTabs>
                  </ECPGrid>

                  <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                    {subTabConfig.map((tab: any, index) => (
                      <TabPanel value={subTab} index={index} key={index}>
                        {tab.render()}
                      </TabPanel>
                    ))}
                  </ECPGrid>
                </ECPGrid>
              ) : (
                <ECPBox sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <ECPTypography>No listener data available</ECPTypography>
                </ECPBox>
              )}
            </TabPanel>

            <TabPanel value={mainTab} index={1}>
              <ECPGrid container columns={12} sx={{
                alignItems: "stretch", 
                height: "100%", 
                font: "poppins"
              }}>
                <ECPGrid size={12} sx={{ mt: 1, p: 2 }}>
                  <ECPGrid size={12} sx={{ mb: 2 }}>
                    <ECPTableSearch
                      columns={l7PoliciesColumns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                      data={l7PoliciesRows}
                      label='Columns'
                      allowEmpty={false}
                      onFilter={getL7PoliciesSearchDetail}
                    />
                  </ECPGrid>
                  
                  <ECPGrid size={12}>
                    <ECPBackdrop open={l7PoliciesStatus === 'loading'} />
                    <ECPTable
                      columns={l7PoliciesColumns}
                      rows={l7PoliciesRows}
                      expandableFields={l7PoliciesExpandableFields}
                      expandedDetails={getL7PoliciesExpandedDetails()}
                      onRowExpand={handleL7PoliciesRowExpand}
                      showRefreshButton={true}
                      showMoreActionButton={false}
                      doRefresh={doL7PoliciesRefresh}
                      doRowAction={doL7PoliciesRowAction}
                      doClickCellLink={doL7PolicyClickCellLink}
                      showCheckBox={false}
                      doPaginationAndSorting={handleL7PoliciesSortingAndPagination}
                      pageNumber={l7PoliciesPageNumber}
                      perPage={l7PoliciesRowsPerPage}
                      totalItem={l7PoliciesTotalItems}
                      pageSize={Utils?.constants?.pageSize}
                    />
                  </ECPGrid>
                </ECPGrid>
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>
    </>
  );
});

export default LoadBalancerListenerDetails;