// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from 'ecp-store/store';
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
  ECPBox,
  ECPDynamicTabs,
  ECPDynamicTab,
  ECPTypography
} from "ecp-design-system";
import {
  fetchListenerPools,
  fetchPoolHealthMonitor,
  fetchPoolMembers,
  resetListenerPools,
  resetPoolHealthMonitor,
  resetPoolMembers,
} from "../../../slices/loadbalancer-listener-details-slice";
import { fetchPoolsList } from "../../../slices/pools-list-slice";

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

const PoolDetails = React.memo(() => {
  const { poolId, listenerId, loadbalancerId, id } = useParams<{ poolId: string, loadbalancerId: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [memberRows, updateMemberRows] = useState<any[]>([]);
  const [memberAllTableData, setMemberAllTableData] = useState<any[]>([]);
  const [memberPageNumber, setMemberPageNumber] = useState(1);
  const [memberRowsPerPage, setMemberRowsPerPage] = useState<any>(10);
  const [memberActiveFilters, setMemberActiveFilters] = useState<any[]>([]);
  const [memberFilteredData, setMemberFilteredData] = useState<any[]>([]);
  const [expandedMemberRowId, setExpandedMemberRowId] = useState<string | null>(null);
  
  const [healthMonitorRows, updateHealthMonitorRows] = useState<any[]>([]);
  const [healthMonitorAllTableData, setHealthMonitorAllTableData] = useState<any[]>([]);
  const [healthMonitorPageNumber, setHealthMonitorPageNumber] = useState(1);
  const [healthMonitorRowsPerPage, setHealthMonitorRowsPerPage] = useState<any>(10);
  const [healthMonitorActiveFilters, setHealthMonitorActiveFilters] = useState<any[]>([]);
  const [healthMonitorFilteredData, setHealthMonitorFilteredData] = useState<any[]>([]);
  const [expandedHealthMonitorRowId, setExpandedHealthMonitorRowId] = useState<string | null>(null);
  
  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  type RootState = ReturnType<typeof store.getState>;
  
  const poolDetailsFromState = location.state?.poolDetails;
  const listenerPoolsState = useSelector((state: RootState) => state.listenerPoolsReducer);
  const { items: poolOverviewData, status: poolOverviewStatus, error: poolOverviewError } = listenerPoolsState;
  const { poolHealthMonitor, poolHealthMonitorStatus, poolHealthMonitorError } = listenerPoolsState;
  const { poolMembers, poolMembersStatus, poolMembersError } = listenerPoolsState;
  const poolsList = useSelector((state: RootState) => state.networkLoadbalancersPoolsListReducer.items?.data);
  const poolsListstatus = useSelector((state: RootState) => state.networkLoadbalancersPoolsListReducer.status);
  
  const poolDetails =useMemo(()=>loadbalancerId ? (poolOverviewData?.data?.[0]) : poolsList?.find(el=>el.id===poolId)
  ,[loadbalancerId,poolOverviewData,poolsList,poolOverviewStatus,poolsListstatus])
  
  const formatMemberData = useMemo(() => {
    if (!poolMembers?.data || poolMembers?.data.length === 0) return [];
    return poolMembers?.data?.map((item: any) => ({
      id: item?.id,
      name: item?.name || '-',
      address: item?.address || '-',
      protocol_port: item?.protocol_port || '-',
      weight: item?.weight || '-',
      backup: item?.backup || '-',
      operating_status: item?.operating_status || '-',
      provisioning_status: item?.provisioning_status || '-',
      admin_state_up: item?.admin_state_up === "Up" ? "Yes" : "No",
      subnet_id: item?.subnet_id || '-',
      project_id: item?.project_id || '-',
      created_at: item?.created_at || '-',
      updated_at: item?.updated_at || '-'
    }));
  }, [poolMembers?.data]);

  const formatHealthMonitorData = useMemo(() => {
    if (!poolHealthMonitor?.data || poolHealthMonitor?.data.length === 0) return [];
    return poolHealthMonitor?.data?.map((item: any) => ({
      id: item?.id,
      name: item?.name || '-',
      type: item?.type || '-',
      delay: item?.delay || '-',
      timeout: item?.timeout || '-',
      operating_status: item?.operating_status || '-',
      provisioning_status: item?.provisioning_status || '-',
      max_retries: item?.max_retries || '-',
      max_retries_down: item?.max_retries_down || '-',
      admin_state_up: item?.admin_state_up === "Up" ? "Yes" : "No",
      http_method: item?.http_method || '-',
      url_path: item?.url_path || '-',
      expected_codes: item?.expected_codes || '-',
      project_id: item?.project_id || '-',
      created_at: item?.created_at || '-',
      updated_at: item?.updated_at || '-'
    }));
  }, [poolHealthMonitor?.data]);

  useEffect(() => {
    return () => {
      dispatch(resetListenerPools());
      dispatch(resetPoolHealthMonitor());
      dispatch(resetPoolMembers());
    };
  }, []);

  useEffect(() => {
    if(loadbalancerId){
dispatch(fetchListenerPools({ 
      listenerId: loadbalancerId,
    }));
    }
    else if(!loadbalancerId){
      dispatch(fetchPoolsList({
            loadbalancersId: id,
        }));
    }
    
    dispatch(fetchPoolHealthMonitor({ poolId }));
    dispatch(fetchPoolMembers({ poolId }));
  }, [poolId, dispatch, poolDetailsFromState, loadbalancerId]);

  useEffect(() => {
    if (poolMembersStatus === "succeeded") {
      const start = (memberPageNumber - 1) * memberRowsPerPage;
      const end = start + memberRowsPerPage;
      setMemberAllTableData(formatMemberData);
      updateMemberRows(formatMemberData?.slice(start, end));
    }
  }, [poolMembersStatus, formatMemberData]);

  useEffect(() => {
    if (poolHealthMonitorStatus === "succeeded") {
      const start = (healthMonitorPageNumber - 1) * healthMonitorRowsPerPage;
      const end = start + healthMonitorRowsPerPage;
      setHealthMonitorAllTableData(formatHealthMonitorData);
      updateHealthMonitorRows(formatHealthMonitorData?.slice(start, end));
    }
  }, [poolHealthMonitorStatus, formatHealthMonitorData]);

  useEffect(() => {
    const start = (memberPageNumber - 1) * memberRowsPerPage;
    const end = start + memberRowsPerPage;
    updateMemberRows(memberAllTableData?.slice(start, end));
  }, [memberPageNumber, memberRowsPerPage]);

  useEffect(() => {
    const start = (healthMonitorPageNumber - 1) * healthMonitorRowsPerPage;
    const end = start + healthMonitorRowsPerPage;
    updateHealthMonitorRows(healthMonitorAllTableData?.slice(start, end));
  }, [healthMonitorPageNumber, healthMonitorRowsPerPage]);

  useEffect(() => {
    const filtered = applyClientSideFilters(memberAllTableData, memberActiveFilters);
    setMemberFilteredData(filtered);
    const paginated = applyPagination(filtered, memberPageNumber, memberRowsPerPage);
    updateMemberRows(paginated);
  }, [memberAllTableData, memberActiveFilters, memberPageNumber, memberRowsPerPage]);

  useEffect(() => {
    const filtered = applyClientSideFilters(healthMonitorAllTableData, healthMonitorActiveFilters);
    setHealthMonitorFilteredData(filtered);
    const paginated = applyPagination(filtered, healthMonitorPageNumber, healthMonitorRowsPerPage);
    updateHealthMonitorRows(paginated);
  }, [healthMonitorAllTableData, healthMonitorActiveFilters, healthMonitorPageNumber, healthMonitorRowsPerPage]);

  const handleMemberSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setMemberRowsPerPage(Number(rowsPerPage));
    setMemberPageNumber(Number(pageNumber));
    if (orderBy || memberActiveFilters.length > 0) {
      const sorted = sortTableData(memberAllTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      updateMemberRows(paginated);
      return setMemberAllTableData(sorted);
    }
  };

  const handleHealthMonitorSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setHealthMonitorRowsPerPage(Number(rowsPerPage));
    setHealthMonitorPageNumber(Number(pageNumber));
    if (orderBy || healthMonitorActiveFilters.length > 0) {
      const sorted = sortTableData(healthMonitorAllTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      updateHealthMonitorRows(paginated);
      return setHealthMonitorAllTableData(sorted);
    }
  };

  const getMemberSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setMemberActiveFilters([]);
      setMemberPageNumber(1);
      return;
    }
    
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value
    }));
    
    setMemberActiveFilters(newFilters);
    setMemberPageNumber(1);
  };

  const getHealthMonitorSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setHealthMonitorActiveFilters([]);
      setHealthMonitorPageNumber(1);
      return;
    }
    
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value
    }));
    
    setHealthMonitorActiveFilters(newFilters);
    setHealthMonitorPageNumber(1);
  };

  const handleMemberRowExpand = (rowId: string | number) => {
    const id = String(rowId);
    setExpandedMemberRowId(id === expandedMemberRowId ? null : id);
  };

  const handleHealthMonitorRowExpand = (rowId: string | number) => {
    const id = String(rowId);
    setExpandedHealthMonitorRowId(id === expandedHealthMonitorRowId ? null : id);
  };

  const doMemberClickCellLink = (rowInfo: any, columnInfo: any) => {
    console.log("Clicked on member:", rowInfo, columnInfo);
  };

  const doHealthMonitorClickCellLink = (rowInfo: any, columnInfo: any) => {
    console.log("Clicked on health monitor:", rowInfo, columnInfo);
  };

  const doMemberRowAction = (rowInfo: any, action: any) => {
    console.log("Member row action:", rowInfo, action);
  };

  const doHealthMonitorRowAction = (rowInfo: any, action: any) => {
    console.log("Health monitor row action:", rowInfo, action);
  };

  const doMemberRefresh = () => {
    setMemberActiveFilters([]);
    setMemberPageNumber(1);
    if (poolId) {
      dispatch(fetchPoolMembers({ poolId }));
    }
  };

  const doHealthMonitorRefresh = () => {
    setHealthMonitorActiveFilters([]);
    setHealthMonitorPageNumber(1);
    if (poolId) {
      dispatch(fetchPoolHealthMonitor({ poolId }));
    }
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

  const membersColumns = useMemo(() => [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: 'Name',
    },
    {
      id: 'address',
      type: 'text',
      disablePadding: false,
      label: 'Address',
    },
    {
      id: 'protocol_port',
      type: 'text',
      disablePadding: false,
      label: 'Protocol Port',
    },
    {
      id: 'weight',
      type: 'text',
      disablePadding: false,
      label: 'Weight',
    },
    {
      id: 'operating_status',
      type: 'text',
      disablePadding: false,
      label: 'Operating Status',
    },
    {
      id: 'provisioning_status',
      type: 'text',
      disablePadding: false,
      label: 'Provisioning Status',
    },
    {
      id: 'backup',
      type: 'text',
      disablePadding: false,
      label: 'Backup',
    },
    {
      id: 'admin_state_up',
      type: 'text',
      disablePadding: false,
      label: 'Admin State Up',
    },
  ], []);

  const healthMonitorColumns = useMemo(() => [
    {
      id: 'name',
      type: 'text',
      disablePadding: true,
      label: 'Name',
    },
    {
      id: 'type',
      type: 'text',
      disablePadding: false,
      label: 'Type',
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
      label: 'Admin State Up',
    },
  ], []);

  const memberExpandableFields = useMemo(() => [
    { label: 'ID', value: 'id' },
    { label: 'Project ID', value: 'project_id' },
    { label: 'Created At', value: 'created_at' },
    { label: 'Updated At', value: 'updated_at' },
    { label: 'Subnet ID', value: 'subnet_id' },
    { label: 'Monitor Address', value: 'monitor_address' },
    { label: 'Monitor Port', value: 'monitor_port' }
  ], []);

  const healthMonitorExpandableFields = useMemo(() => [
    { label: 'ID', value: 'id' },
    { label: 'Project ID', value: 'project_id' },
    { label: 'Created At', value: 'created_at' },
    { label: 'Updated At', value: 'updated_at' },
    { label: 'Delay', value: 'delay' },
    { label: 'Timeout', value: 'timeout' },
    { label: 'Max Retries', value: 'max_retries' },
    { label: 'Max Retries Down', value: 'max_retries_down' },
    { label: 'HTTP Method', value: 'http_method' },
    { label: 'URL Path', value: 'url_path' },
    { label: 'Expected Codes', value: 'expected_codes' }
  ], []);

  const getMemberExpandedDetails = () => {
    if (expandedMemberRowId) {
      const rowData = memberAllTableData.find(row => row.id === expandedMemberRowId);
      if (rowData) {
        const formatValue = (value: any): string => {
          if (value === "-") return "-"; 
          if (value === null || value === undefined) return "-";
          return String(value);
        };
        
        return {
          [expandedMemberRowId]: {
            data: [{
              id: formatValue(rowData.id),
              project_id: formatValue(rowData.project_id),
              created_at: formatValue(rowData.created_at),
              updated_at: formatValue(rowData.updated_at),
              subnet_id: formatValue(rowData.subnet_id),
              monitor_address: formatValue(rowData.monitor_address),
              monitor_port: formatValue(rowData.monitor_port)
            }]
          }
        };
      }
    }
    
    return {};
  };

  const getHealthMonitorExpandedDetails = () => {
    if (expandedHealthMonitorRowId) {
      const rowData = healthMonitorAllTableData.find(row => row.id === expandedHealthMonitorRowId);
      
      if (rowData) {
        const formatValue = (value: any): string => {
          if (value === "-" || value === "" || value === null || value === undefined) return "-";
          return String(value);
        };

        return {
          [expandedHealthMonitorRowId]: {
            data: [{
              id: formatValue(rowData.id),
              project_id: formatValue(rowData.project_id),
              created_at: formatValue(rowData.created_at),
              updated_at: formatValue(rowData.updated_at),
              delay: formatValue(rowData.delay),
              timeout: formatValue(rowData.timeout),
              max_retries: formatValue(rowData.max_retries),
              max_retries_down: formatValue(rowData.max_retries_down),
              http_method: formatValue(rowData.http_method),
              url_path: formatValue(rowData.url_path),
              expected_codes: formatValue(rowData.expected_codes)
            }]
          }
        };
      }
    }

    return {};
  };

  const mainTabs = [
    Utils.translate('OVERVIEW'),
    Utils.translate('HEALTH MONITORS'),
    Utils.translate('MEMBERS')
  ];

  const subTabConfig = [
    {
      label: 'DETAILS',
      render: () => (
        <DetailTabPanel
          rows={[
            ['ID', poolDetails?.id || poolId || 'N/A'],
            ['Name', poolDetails?.name || 'N/A'],
            ['Description', poolDetails?.description || 'None'],
            ['Project ID', poolDetails?.project_id || 'N/A'],
            ['Created At', formatDate(poolDetails?.created_at)],
            ['Updated At', formatDate(poolDetails?.updated_at)],
            [
              'Session Persistence',
              poolDetails?.session_persistence
                ? JSON.stringify(poolDetails.session_persistence)
                : 'None',
            ],
            [
              'Health Monitor ID',
              poolDetails?.health_monitor_id || 'None',
            ],
          ]}
          columns={8}
        />
      ),
    }
  ];

  const open = Boolean(anchorEl);
  
  const memberTotalItems = memberFilteredData?.length > 0 ? memberFilteredData?.length : memberAllTableData?.length;
  const healthMonitorTotalItems = healthMonitorFilteredData?.length > 0 ? healthMonitorFilteredData?.length : healthMonitorAllTableData?.length;

  if (poolOverviewStatus === 'failed' || poolHealthMonitorStatus === 'failed' || poolMembersStatus === 'failed') {
    return (
      <ECPGrid size={12}>
        <ECPTypography color="error">
          {poolOverviewError?.message || poolHealthMonitorError?.message || poolMembersError?.message || 'Failed to load data'}
        </ECPTypography>
      </ECPGrid>
    );
  }

  return (
    <>
      <ECPBackdrop
        statusText="Loading..."
        open={poolOverviewStatus === 'loading' || poolHealthMonitorStatus === 'loading' || poolMembersStatus === 'loading'}
      />

      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10}
            sx={{ justifyContent: "flex-start" }}>
            <ECPBreadcrumb
              pathname={loadbalancerId?`network/load-balancers/${id}/${loadbalancerId}`:`network/load-balancers/${id}/${poolDetails?.name||''}`}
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
                  <span style={{ marginLeft: '8px' }}>
                    {Utils.translate('loadbalancer.overview.selectEdit')}
                  </span>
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
              {poolDetails ? (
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
                  <ECPTypography>No pool data available</ECPTypography>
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
                      columns={healthMonitorColumns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                      data={healthMonitorRows}
                      label='Columns'
                      allowEmpty={false}
                      onFilter={getHealthMonitorSearchDetail}
                    />
                  </ECPGrid>
                  
                  <ECPGrid size={12}>
                    <ECPBackdrop open={poolHealthMonitorStatus === 'loading'} />
                    <ECPTable
                      columns={healthMonitorColumns}
                      rows={healthMonitorRows}
                      expandableFields={healthMonitorExpandableFields}
                      expandedDetails={getHealthMonitorExpandedDetails()}
                      onRowExpand={handleHealthMonitorRowExpand}
                      showRefreshButton={true}
                      showMoreActionButton={false}
                      showExpandableRow={true}
                      doRefresh={doHealthMonitorRefresh}
                      doClickCellLink={doHealthMonitorClickCellLink}
                      showCheckBox={false}
                      doPaginationAndSorting={handleHealthMonitorSortingAndPagination}
                      pageNumber={healthMonitorPageNumber}
                      perPage={healthMonitorRowsPerPage}
                      totalItem={healthMonitorTotalItems}
                      pageSize={Utils?.constants?.pageSize}
                    />
                  </ECPGrid>
                </ECPGrid>
              </ECPGrid>
            </TabPanel>

            <TabPanel value={mainTab} index={2}>
              <ECPGrid container columns={12} sx={{
                alignItems: "stretch", 
                height: "100%", 
                font: "poppins"
              }}>
                <ECPGrid size={12} sx={{ mt: 1, p: 2 }}>
                  <ECPGrid size={12} sx={{ mb: 2 }}>
                    <ECPTableSearch
                      columns={membersColumns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                      data={memberRows}
                      label='Columns'
                      allowEmpty={false}
                      onFilter={getMemberSearchDetail}
                    />
                  </ECPGrid>
                  
                  <ECPGrid size={12}>
                    <ECPBackdrop open={poolMembersStatus === 'loading'} />
                    <ECPTable
                      columns={membersColumns}
                      rows={memberRows}
                      expandableFields={memberExpandableFields}
                      expandedDetails={getMemberExpandedDetails()}
                      onRowExpand={handleMemberRowExpand}
                      showRefreshButton={true}
                      showMoreActionButton={false}
                      showExpandableRow={true}
                      doRefresh={doMemberRefresh}
                      doClickCellLink={doMemberClickCellLink}
                      showCheckBox={false}
                      doPaginationAndSorting={handleMemberSortingAndPagination}
                      pageNumber={memberPageNumber}
                      perPage={memberRowsPerPage}
                      totalItem={memberTotalItems}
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

export default PoolDetails;