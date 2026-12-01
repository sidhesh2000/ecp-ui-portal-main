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
  ECPListItemText,
  ECPBox,
  ECPDynamicTabs,
  ECPDynamicTab,
  ECPTypography
} from "ecp-design-system";
import {
  fetchListenerL7Policies,
  fetchL7PolicyRules,
  resetListenerL7Policies,
  resetL7PolicyRules,
} from "../../../slices/loadbalancer-listener-details-slice";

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

const L7PolicyDetails = React.memo(() => {
  const { policyId } = useParams<{ policyId: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [rows, updateRows] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  
  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [expandedL7RulesRowId, setExpandedL7RulesRowId] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  type RootState = ReturnType<typeof store.getState>;
  
  const l7PolicyDetailsFromState = location.state?.l7PolicyDetails;
  const listenerPoolsState = useSelector((state: RootState) => state.listenerPoolsReducer);
  const { listenerL7Policies, listenerL7PoliciesStatus, listenerL7PoliciesError } = listenerPoolsState;
  const { l7PolicyRules, l7PolicyRulesStatus, l7PolicyRulesError } = listenerPoolsState;

  const l7PolicyDetails = l7PolicyDetailsFromState || (listenerL7Policies?.data?.[0] || null);
  const l7RulesData = l7PolicyRules?.data || [];

  const formatL7RulesData = useMemo(() => {
    if (!l7RulesData || l7RulesData.length === 0) return [];
    return l7RulesData.map((rule: any) => ({
      id: rule.id,
      type: rule.type || '-',
      compare_type: rule.compare_type || '-',
      key: rule.key || '-',
      value: rule.value || '-',
      invert: rule.invert || false,
      admin_state_up: rule.admin_state_up || '-',
      provisioning_status: rule.provisioning_status || '-',
      operating_status: rule.operating_status || '-',
      project_id: rule.project_id || '-',
      created_at: rule.created_at || '-',
      updated_at: rule.updated_at || '-'
    }));
  }, [l7RulesData]);

  useEffect(() => {
    return () => {
      dispatch(resetListenerL7Policies());
      dispatch(resetL7PolicyRules());
    };
  }, []);

  useEffect(() => {
    if (policyId) {
      if (!l7PolicyDetailsFromState) {
        dispatch(fetchListenerL7Policies({ 
          listenerId: policyId,
          dataItemType: { per_page: 1 }
        }));
      }
      dispatch(fetchL7PolicyRules({ policyId }));
    } else {
      const testPolicyId = "15bafa27-c330-40e9-9dd6-0fe3821ee28f";
      dispatch(fetchListenerL7Policies({ 
        listenerId: testPolicyId,
        dataItemType: { per_page: 1 }
      }));
      dispatch(fetchL7PolicyRules({ policyId: testPolicyId }));
    }
  }, [policyId, dispatch, l7PolicyDetailsFromState]);

  useEffect(() => {
    if (l7PolicyRulesStatus === 'succeeded' && formatL7RulesData.length > 0) {
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(formatL7RulesData);
      updateRows(formatL7RulesData?.slice(start, end));
    }
  }, [l7PolicyRulesStatus, formatL7RulesData]);

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    updateRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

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
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value
    }));
    
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  const handleL7RulesRowExpand = (rowId: string | number) => {
    const id = String(rowId);
    setExpandedL7RulesRowId(id === expandedL7RulesRowId ? null : id);
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    console.log("Clicked on L7 rule:", rowInfo, columnInfo);
  };

  const doRowAction = (rowInfo: any, action: any) => {
    console.log("L7 rule row action:", rowInfo, action);
  };

  const doRefresh = () => {
    setActiveFilters([]);
    setPageNumber(1);
    if (policyId) {
      dispatch(fetchL7PolicyRules({ policyId }));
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

  const l7RulesColumns = useMemo(() => [
    {
      id: 'type',
      type: 'text',
      disablePadding: false,
      label: 'Type',
    },
    {
      id: 'compare_type',
      type: 'text',
      disablePadding: false,
      label: 'Compare Type',
    },
    {
      id: 'key',
      type: 'text',
      disablePadding: false,
      label: 'Key',
    },
    {
      id: 'value',
      type: 'text',
      disablePadding: false,
      label: 'Value',
    },
    {
      id: 'invert',
      type: 'boolean',
      disablePadding: false,
      label: 'Invert',
    },
    {
      id: 'admin_state_up',
      type: 'text',
      disablePadding: false,
      label: 'Admin State UP',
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
  ], []);

  const l7RulesExpandableFields = useMemo(() => [
    {
      label: 'ID',
      value: 'id'
    }, {
      label: 'Project ID',
      value: 'project_id'
    },
    {
      label: 'Created At',
      value: 'created_at'
    },
    {
      label: 'Updated At',
      value: 'updated_at'
    },
  ], []);

  const getL7RulesExpandedDetails = () => {
    if (expandedL7RulesRowId) {
      const rowData = allTableData.find(row => row.id === expandedL7RulesRowId);
      if (rowData) {
        const formatValue = (value: any): string => {
          if (value === "-") return "None";
          if (value === null || value === undefined) return "-";
          return String(value);
        };
        
        return {
          [expandedL7RulesRowId]: {
            data: [{
              id: formatValue(rowData.id),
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

  const mainTabs = [
    'OVERVIEW',
   'L7 RULES'
  ];

  const subTabConfig = [
    {
      label: 'DETAILS',
      render: () => (
        <DetailTabPanel
          rows={[
            ['ID', l7PolicyDetails?.id || policyId || 'N/A'],
            ['Name', l7PolicyDetails?.name || 'N/A'],
            ['Description', l7PolicyDetails?.description || 'None'],
            ['Project ID', l7PolicyDetails?.project_id || 'N/A'],
            ['Created At', formatDate(l7PolicyDetails?.created_at)],
            ['Updated At', formatDate(l7PolicyDetails?.updated_at)],
            [
              'Redirect Pool ID',
              l7PolicyDetails?.redirect_pool_id || '-',
            ],
            [
              'Redirect URL',
              l7PolicyDetails?.redirect_url || '-',
            ],
            [
              'Position',
              l7PolicyDetails?.position ?? 'N/A',
            ],
            [
              'Listener ID',
              l7PolicyDetails?.listener_id || 'N/A',
            ],
          ]}
          columns={8}
        />
      ),
    }
  ];

  const open = Boolean(anchorEl);
  const totalItems = filteredData?.length > 0 ? filteredData?.length : allTableData?.length;

  if (listenerL7PoliciesStatus === 'failed' || l7PolicyRulesStatus === 'failed') {
    return (
      <ECPGrid size={12}>
        <ECPTypography color="error">
          {listenerL7PoliciesError?.message || l7PolicyRulesError?.message || 'Failed to load data'}
        </ECPTypography>
      </ECPGrid>
    );
  }
const locationState = location.state as { 
  l7PolicyDetails?: any;
  previousPath?: string;
};

const previousPath = locationState?.previousPath


  
  return (
    <>
      <ECPBackdrop
        statusText="Loading..."
        open={listenerL7PoliciesStatus === 'loading' || l7PolicyRulesStatus === 'loading'}
      />

      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10}
            sx={{ justifyContent: "flex-start" }}>
           <ECPBreadcrumb
  pathname={`/${previousPath}/${l7PolicyDetails?.name || policyId || 'L7 Policy'}`}
  onNavigate={(path: any) => {
    if (path) {
      navigate(path); 
    }
  }}
/>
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
                <ECPMenuItem onClick={() => handleAction("details")}>
                  <ECPListItemIcon>&uarr;</ECPListItemIcon>
                  <ECPListItemText>{Utils.translate('loadbalancer.overview.details')}</ECPListItemText>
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
                <ECPDynamicTab 
                  key={index} 
                  label={label} 
                  {...primaryTabProps(index)} 
                  sx={{
                    justifyContent: "flex-start",
                    alignItems: "stretch",
                    marginBottom: "4px",
                    borderRadius: "4px 0 0 4px",
                    textTransform: "none",
                    textAlign: "left",
                  }} 
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>

          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff" }}>
            <TabPanel value={mainTab} index={0}>
              {listenerL7PoliciesStatus === 'succeeded' && l7PolicyDetails ? (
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
                        <ECPDynamicTab 
                          key={index} 
                          label={tab.label}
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
                  <ECPTypography>No policy data available</ECPTypography>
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
                      columns={l7RulesColumns.filter(col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action')}
                      data={rows}
                      label='Columns'
                      allowEmpty={false}
                      onFilter={getSearchDetail}
                    />
                  </ECPGrid>
                  
                  <ECPGrid size={12}>
                    <ECPBackdrop open={l7PolicyRulesStatus === 'loading'} />
                    <ECPTable
                      columns={l7RulesColumns}
                      rows={rows}
                      expandableFields={l7RulesExpandableFields}
                      expandedDetails={getL7RulesExpandedDetails()}
                      onRowExpand={handleL7RulesRowExpand}
                      showRefreshButton={true}
                      showMoreActionButton={false}
                      showExpandableRow={true}
                      doRefresh={doRefresh}
                      doClickCellLink={doClickCellLink}
                      showCheckBox={false}
                      doPaginationAndSorting={handleSortingAndPagination}
                      pageNumber={pageNumber}
                      perPage={rowsPerPage}
                      totalItem={totalItems}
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

export default L7PolicyDetails;