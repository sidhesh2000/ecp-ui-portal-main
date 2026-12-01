// @ts-nocheck
import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {
  ECPAlert,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPButton,
  ECPDialog,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  ECPMuiIcon,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
  DetailTabPanel,
  ECPBox,
  ECPSplitButtonV2,
} from 'ecp-design-system';
import { Utils, sortTableData, applyClientSideFilters, applyPagination } from 'ecp-utils-lib';
import {
  fetchDbConfigGroupDetail,
  fetchDbConfigGroupValues,
  fetchDbConfigGroupInstances,
  fetchDbConfigGroupAvailableParams,
  updateDbConfigGroupValues,
  addConfigGroupParameter,
  applyConfigGroupChanges,
  discardConfigGroupChanges,
  deleteConfigGroupParameter,
  detachConfigGroupFromInstance,
  resetState,
} from '../../../slices/dbConfigGroupDetailSlice';

type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;

type ParamMeta = {
  type: string;
  min: number | null;
  max: number | null;
  restart_required?: boolean;
};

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
      {value === index && (
        <ECPBox
          sx={{
            height: '100%',
            overflowY: 'auto',
          }}
        >
          {children}
        </ECPBox>
      )}
    </div>
  );
}

function primaryTabProps(index: number) {
  return {
    id: `tab-${index}`,
    'aria-controls': `tabpanel-${index}`,
  };
}

// Assigned Parameters table: Name / Type / Value / Action. Value is
// meaningful here since these parameters have actually been given a value.
const assignedColumns: any[] = [
  {
    id: 'name',
    type: 'text',
    disablePadding: false,
    label: 'Name',
  },
  {
    id: 'type',
    type: 'text',
    disablePadding: false,
    label: 'Type',
  },
  {
    id: 'value',
    type: 'text',
    disablePadding: false,
    label: 'Value',
  },
  {
    label: '',
    id: 'action',
    type: 'action',
    disablePadding: false,
  },
];

// Available Parameters table: Name / Type / Action only - no Value column,
// since these parameters haven't been assigned a value yet.
const availableColumns: any[] = [
  {
    id: 'name',
    type: 'text',
    disablePadding: false,
    label: 'Name',
  },
  {
    id: 'type',
    type: 'text',
    disablePadding: false,
    label: 'Type',
  },
  {
    id: 'restart_required',
    type: 'text',
    disablePadding: false,
    label: 'Restart Required',
  },
  {
    label: '',
    id: 'action',
    type: 'action',
    disablePadding: false,
  },
];

const searchColumns = availableColumns.filter(
  col => col.id !== 'action' && col.id !== 'select' && col.type !== 'action'
);

// "action" column swapped for "actionButton" so the Instances table renders
// the ECPSplitButtonV2 (same pattern as ComputeList's instance actions)
// instead of the generic single-button "action" column.
const instancesColumns = [
  { id: 'id', type: 'text', label: 'Instance ID' },
  { id: 'name', type: 'text', label: 'Name' },
  { id: 'actionButton', label: 'Action', type: 'actionButton', isLink: false, disablePadding: false, textalign: 'center' },
];

const EMPTY_ARRAY: any[] = [];

// Validates a candidate value against a parameter's declared datatype
// (and min/max, when the API provides them). Returns '' when valid,
// otherwise a human-readable error message to show under the input.
const validateParamValue = (value: string, meta?: ParamMeta): string => {
  if (!meta || !meta.type) return '';

  const trimmed = (value ?? '').trim();
  if (trimmed === '') return '';

  switch (meta.type) {
    case 'boolean': {
      if (!['true', 'false'].includes(trimmed.toLowerCase())) {
        return 'Value must be "true" or "false".';
      }
      return '';
    }
    case 'integer': {
      if (!/^-?\d+$/.test(trimmed)) {
        return 'Value must be a whole number.';
      }
      const num = Number(trimmed);
      if (meta.min !== null && meta.min !== undefined && num < meta.min) {
        return `Value must be ${meta.min} or greater.`;
      }
      if (meta.max !== null && meta.max !== undefined && num > meta.max) {
        return `Value must be ${meta.max} or less.`;
      }
      return '';
    }
    case 'float': {
      if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
        return 'Value must be a number.';
      }
      const num = Number(trimmed);
      if (meta.min !== null && meta.min !== undefined && num < meta.min) {
        return `Value must be ${meta.min} or greater.`;
      }
      if (meta.max !== null && meta.max !== undefined && num > meta.max) {
        return `Value must be ${meta.max} or less.`;
      }
      return '';
    }
    case 'string':
    default:
      return '';
  }
};

// Converts a validated string from the Value field into the JS type the API
// expects for that parameter (boolean -> boolean, integer/float -> number,
// string -> string as-is). Only called after validateParamValue has already
// confirmed the string is well-formed for the given type.
const coerceParamValue = (value: string, meta?: ParamMeta): any => {
  if (!meta || !meta.type) return value;

  const trimmed = value.trim();

  switch (meta.type) {
    case 'boolean':
      return trimmed.toLowerCase() === 'true';
    case 'integer':
      return parseInt(trimmed, 10);
    case 'float':
      return parseFloat(trimmed);
    case 'string':
    default:
      return value;
  }
};

const ConfigurationGroupOverview = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;
  const dbConfigGroup = useSelector((state: RootState) => state.dbConfigGroupDetail || state.dbConfigGroupDetailReducer || {});

  const {
    configGroup: detail,
    detailStatus,
    parameters,
    valuesStatus,
    instances,
    instancesStatus,
    availableParams,
    availableParamsStatus,
    updateStatus,
    actionStatus,
  } = dbConfigGroup;

  const [mainTab, setMainTab] = useState(0);
  const [subTab, setSubTab] = useState(0);
  const [loadingOperation, setLoadingOperation] = useState('');
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: undefined,
  });

  // Parameter state
  const [assignedParams, setAssignedParams] = useState<{ name: string; value: string }[]>([]);
  const [availableParamList, setAvailableParamList] = useState<string[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  // Lookup of parameter name -> datatype metadata (type/min/max/restart_required),
  // built from the available-params payload. Used to render the Type column for
  // BOTH tables (available params come with metadata directly; assigned params
  // are looked up by name against this same map) and to drive Value validation
  // in the Add Parameter dialog.
  const [paramMetaMap, setParamMetaMap] = useState<Record<string, ParamMeta>>({});

  // Pagination / sorting / search for available table
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [orderBy, setOrderBy] = useState('');
  const [order, setOrder] = useState('asc');
  const [activeFilters, setActiveFilters] = useState([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [displayedAvailable, setDisplayedAvailable] = useState<any[]>([]);

  // Pagination / sorting for assigned params table
  const [assignedPageNumber, setAssignedPageNumber] = useState(1);
  const [assignedRowsPerPage, setAssignedRowsPerPage] = useState<any>(10);
  const [assignedOrderBy, setAssignedOrderBy] = useState('');
  const [assignedOrder, setAssignedOrder] = useState('asc');
  const [displayedAssigned, setDisplayedAssigned] = useState<any[]>([]);

  // Dialog state
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newParamName, setNewParamName] = useState('');
  const [newParamValue, setNewParamValue] = useState('');
  const [paramValueError, setParamValueError] = useState('');

  // Detach confirmation modal state (single generic dialog, reused per row)
  const [detachModalOpen, setDetachModalOpen] = useState(false);
  const [detachTarget, setDetachTarget] = useState<any>(null);

  // Single derived loading flag - mirrors ComputeList's `loadingStatus`,
  // combining the manual `loadingOperation` string with every async status
  // this page tracks, used to gate the backdrop AND the alert visibility.
  const loadingStatus =
    loadingOperation !== '' ||
    detailStatus === 'loading' ||
    valuesStatus === 'loading' ||
    instancesStatus === 'loading' ||
    availableParamsStatus === 'loading' ||
    updateStatus === 'loading' ||
    actionStatus === 'loading';

  // Fetch data
  useEffect(() => {
    if (id) {
      setLoadingOperation('Loading...');
      dispatch(fetchDbConfigGroupDetail(id));
      dispatch(fetchDbConfigGroupValues(id));
      dispatch(fetchDbConfigGroupInstances(id));
      dispatch(fetchDbConfigGroupAvailableParams(id));
    }
    return () => {
      dispatch(resetState());
    };
  }, [id, dispatch]);

  // Sync assigned parameters from the slice's `parameters` (values)
  useEffect(() => {
    if (parameters && parameters.length) {
      setAssignedParams(parameters.map((p: any) => ({ name: p.name, value: p.value })));
    } else {
      setAssignedParams([]);
    }
  }, [parameters]);

  // availableParams can arrive either as a flat array of parameter entries
  // (objects like { name, type, min, max, restart_required }, or plain name
  // strings) or wrapped in the raw API envelope ({ data, meta, status, error }).
  // Normalize to a flat array here so downstream logic doesn't depend on
  // which shape the slice happens to store.
  const availableParamsArray: any[] = useMemo(() => {
    if (!availableParams) return [];
    if (Array.isArray(availableParams)) return availableParams;
    if (Array.isArray(availableParams.data)) return availableParams.data;
    return [];
  }, [availableParams]);

  // A parameter entry may be a plain string (just the name) or an object
  // carrying datatype metadata - support both.
  const getParamName = (p: any): string | undefined =>
    typeof p === 'string' ? p : p?.name;

  // Build the name -> datatype metadata lookup from the available-params
  // payload (each entry looks like { name, type, min, max, restart_required }).
  // Entries that are plain strings simply contribute no metadata.
  useEffect(() => {
    if (availableParamsArray.length) {
      const map: Record<string, ParamMeta> = {};
      availableParamsArray.forEach((p: any) => {
        const name = getParamName(p);
        if (name && p && typeof p === 'object' && p.type) {
          map[name] = { type: p.type, min: p.min ?? null, max: p.max ?? null, restart_required: p.restart_required };
        }
      });
      setParamMetaMap(map);
    } else {
      setParamMetaMap({});
    }
  }, [availableParamsArray]);

  // Build available list (names) from availableParams minus assigned ones
  useEffect(() => {
    if (availableParamsArray.length) {
      const assignedNames = assignedParams.map(p => p.name);
      const avail = availableParamsArray
        .map((p: any) => getParamName(p))
        .filter((name: string | undefined): name is string => !!name && !assignedNames.includes(name));
      setAvailableParamList(avail);
    } else {
      setAvailableParamList([]);
    }
  }, [availableParamsArray, assignedParams]);

  // Derived visible rows for available params table (type mapped in via
  // paramMetaMap). No 'value' field - available params aren't assigned yet,
  // and the table doesn't render a Value column.
 useEffect(() => {
  const data = availableParamList.map(name => ({
    name,
    type: paramMetaMap[name]?.type || '-',
    restart_required: paramMetaMap[name]?.restart_required ? 'Yes' : 'No',
  }));
  const filtered = applyClientSideFilters(data, activeFilters);
  setFilteredData(filtered);
  const sorted = orderBy ? sortTableData(filtered, order, orderBy) : filtered;
  const paginated = applyPagination(sorted, pageNumber, rowsPerPage);
  setDisplayedAvailable(paginated);
}, [availableParamList, paramMetaMap, activeFilters, pageNumber, rowsPerPage, orderBy, order]);
  // Derived visible rows for assigned params table (type mapped in via paramMetaMap)
  useEffect(() => {
    const sorted = assignedOrderBy
      ? sortTableData(assignedParams, assignedOrder, assignedOrderBy)
      : assignedParams;
    const paginated = applyPagination(sorted, assignedPageNumber, assignedRowsPerPage);
    const withType = paginated.map((p: any) => ({
      ...p,
      type: paramMetaMap[p.name]?.type || '-',
    }));
    setDisplayedAssigned(withType);
  }, [assignedParams, assignedPageNumber, assignedRowsPerPage, assignedOrderBy, assignedOrder, paramMetaMap]);

  // Clear loading
  useEffect(() => {
    if (detailStatus === 'succeeded' && valuesStatus === 'succeeded' && instancesStatus === 'succeeded') {
      setLoadingOperation('');
    }
  }, [detailStatus, valuesStatus, instancesStatus]);

  // Alert auto-dismiss - mirrors ComputeList: success clears after 5s, error
  // after 60s, and only starts the timer once loading has finished.
// Alert auto-dismiss logic
useEffect(() => {
  if (loadingStatus || !alert.message) return;

  const duration = alert.type === 'success' ? 5000 : alert.type === 'error' ? 8000 : 0;
  
  if (duration > 0) {
    const timer = setTimeout(() => {
      setAlert({ message: '', type: undefined });
    }, duration);

    return () => clearTimeout(timer);
  }
}, [loadingStatus, alert.message, alert.type]);
  const showAlert = (message: string, type: AlertType) => {
    setAlert({ message, type });
  };

  const availableSearchData = useMemo(
  () => availableParamList.map(name => ({
    name,
    type: paramMetaMap[name]?.type || '-',
    restart_required: paramMetaMap[name]?.restart_required ? 'Yes' : 'No',
  })),
  [availableParamList, paramMetaMap]
);

  // Tabs
  const handleMainChange = (_: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
    setSubTab(0);
  };
  const handleSubChange = (_: React.SyntheticEvent, newValue: number) => setSubTab(newValue);

  // Assigned table actions (Remove)
  const handleRemoveParam = async (param: any) => {
    if (!id || !param?.name) return;
    try {
      const res: any = await dispatch(deleteConfigGroupParameter({ configGroupId: id, parameterName: param.name }));
      if (res?.error) {
        const updated = assignedParams.filter(p => p.name !== param.name);
        setAssignedParams(updated);
        setIsDirty(true);
      } else {
        showAlert(`Parameter ${param.name} deleted successfully.`, 'success');
        dispatch(fetchDbConfigGroupValues(id));
      }
    } catch {
      const updated = assignedParams.filter(p => p.name !== param.name);
      setAssignedParams(updated);
      setIsDirty(true);
    }
  };

  // Available table actions (Add) – opens dialog
  const handleAddParam = (param: any) => {
    setNewParamName(param.name);
    setNewParamValue('');
    setParamValueError('');
    setAddDialogOpen(true);
  };

  // Value field change handler for the Add Parameter dialog - validates the
  // entered value against the target parameter's datatype (and min/max, when
  // provided) as the user types.
  const handleNewParamValueChange = (value: string) => {
    setNewParamValue(value);
    setParamValueError(validateParamValue(value, paramMetaMap[newParamName]));
  };

  // Whether the Add button in the dialog should be enabled: requires a
  // non-empty value that passes datatype validation for the selected parameter.
  const isAddSubmitDisabled = !newParamValue.trim() || !!paramValueError;

  // Add from dialog
  const handleAddParameter = async () => {
    if (newParamName && newParamValue) {
      const validationError = validateParamValue(newParamValue, paramMetaMap[newParamName]);
      if (validationError) {
        setParamValueError(validationError);
        return;
      }
      if (assignedParams.some(p => p.name === newParamName)) {
        showAlert('Parameter already assigned.', 'error');
        return;
      }
      try {
        // Send the value as the datatype the API expects (boolean/number/
        // string), not always as a raw string - this is what the
        // "not of type boolean" 422 was coming from.
        const payloadValue = coerceParamValue(newParamValue, paramMetaMap[newParamName]);
        const res: any = await dispatch(addConfigGroupParameter({ configGroupId: id!, name: newParamName, value: payloadValue }));
        if (!res?.error) {
          showAlert(`Parameter ${newParamName} added successfully.`, 'success');
          dispatch(fetchDbConfigGroupValues(id!));
        } else {
          setAssignedParams([...assignedParams, { name: newParamName, value: newParamValue }]);
          setIsDirty(true);
        }
      } catch {
        setAssignedParams([...assignedParams, { name: newParamName, value: newParamValue }]);
        setIsDirty(true);
      }
      setNewParamName('');
      setNewParamValue('');
      setParamValueError('');
      setAddDialogOpen(false);
    } else {
      showAlert('Please enter a value.', 'error');
    }
  };

  // Apply / Discard
  const handleApplyChanges = async () => {
    try {
      const valuesMap = assignedParams.reduce((acc: any, curr: any) => {
        acc[curr.name] = curr.value;
        return acc;
      }, {});
      const result = await dispatch(applyConfigGroupChanges({ configGroupId: id!, values: valuesMap }));
      if (applyConfigGroupChanges.fulfilled.match(result) && !result.payload?.error) {
        showAlert('Parameters applied successfully.', 'success');
        setIsDirty(false);
        dispatch(fetchDbConfigGroupValues(id!));
      } else {
        const fallbackResult = await dispatch(updateDbConfigGroupValues({ configGroupId: id!, values: { parameters: assignedParams } }));
        if (updateDbConfigGroupValues.fulfilled.match(fallbackResult)) {
          showAlert('Parameters updated successfully.', 'success');
          setIsDirty(false);
          dispatch(fetchDbConfigGroupValues(id!));
        } else {
          showAlert('Failed to apply parameter changes.', 'error');
        }
      }
    } catch {
      showAlert('Unexpected error applying changes.', 'error');
    }
  };

  const handleDiscardChanges = async () => {
    try {
      await dispatch(discardConfigGroupChanges(id!));
      showAlert('Changes discarded.', 'info');
    } catch {
      // Ignored
    }
    if (parameters && parameters.length) {
      setAssignedParams(parameters.map((p: any) => ({ name: p.name, value: p.value })));
    } else {
      setAssignedParams([]);
    }
    setIsDirty(false);
    dispatch(fetchDbConfigGroupValues(id!));
  };

  // ----- Detach handlers (opens confirmation modal instead of firing immediately) -----
  const openDetachModal = (rowInfo: any) => {
    setDetachTarget(rowInfo);
    setDetachModalOpen(true);
  };

  const closeDetachModal = () => {
    setDetachModalOpen(false);
    setDetachTarget(null);
  };

  const handleConfirmDetachInstance = async () => {
    if (!id || !detachTarget?.id) return;
    setLoadingOperation('Detaching configuration group...');
    try {
      const res: any = await dispatch(detachConfigGroupFromInstance({ configGroupId: id, instanceId: detachTarget.id }));
      if (res?.error) throw res.payload || res.error;
      showAlert(`Configuration group detached from instance ${detachTarget.name || detachTarget.id}.`, 'success');
      dispatch(fetchDbConfigGroupInstances(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to detach configuration group from instance.', 'error');
    } finally {
      setLoadingOperation('');
      closeDetachModal();
    }
  };

  // Search handler (for available table)
  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  const handleSortingAndPagination = (
    newOrderBy: string,
    newOrder: string,
    newPageNumber: number,
    newRowsPerPage: string
  ) => {
    setOrderBy(newOrderBy);
    setOrder(newOrder);
    setPageNumber(Number(newPageNumber));
    setRowsPerPage(Number(newRowsPerPage));
  };

  const handleAssignedSortingAndPagination = (
    newOrderBy: string,
    newOrder: string,
    newPageNumber: number,
    newRowsPerPage: string
  ) => {
    setAssignedOrderBy(newOrderBy);
    setAssignedOrder(newOrder);
    setAssignedPageNumber(Number(newPageNumber));
    setAssignedRowsPerPage(Number(newRowsPerPage));
  };

  // Instances table now maps to an ECPSplitButtonV2 "actionButton" per row,
  // same shape as ComputeList's instance actions - main button triggers the
  // confirmation modal, dropdown holds any secondary actions.
  const instancesRows = (instances || EMPTY_ARRAY).map((inst: any) => ({
    ...inst,
    actionButton: (
      <ECPSplitButtonV2
        label="Detach"
        labelColor="#D81C35"
        actions={[]}
        onMainBtnClick={() => openDetachModal(inst)}
      />
    ),
  }));

  const mainTabs = ['OVERVIEW', 'VALUES', 'INSTANCES'];

  const subTabConfig = [
    {
      label: 'DETAILS',
      render: () => (
        <DetailTabPanel
          rows={[
            ['Name', detail?.name || '-'],
            ['Description', detail?.description || '-'],
            ['ID', detail?.id || '-'],
            ['Datastore', detail?.datastore || '-'],
            ['Datastore Version', detail?.datastore_version || '-'],
            ['Created', detail?.created ? detail?.created :  '-'],
            ['Updated', detail?.updated ? detail?.updated : '-'],
          ]}
          columns={8}
        />
      ),
    },
  ];

  return (
    <>
      <ECPBackdrop
        statusText={loadingOperation || 'Loading...'}
        open={loadingStatus}
      />

      {/* Alert - matches ComputeList: hidden while any operation is loading,
          and sized 8 columns for long messages (>90 chars) vs 5 otherwise. */}
   {/* Alert - passes key to reset ECPAlert internal state, enables close button, and handles onClose */}
{!loadingStatus && alert.message && (
  <ECPGrid size={alert.message.length > 90 ? 8 : 5}>
    <ECPAlert
      key={`${alert.type}-${alert.message}`}
      severity={alert.type || 'info'}
      message={alert.message}
      showCloseButton={true}
      onClose={() => setAlert({ message: '', type: undefined })}
    />
  </ECPGrid>
)}
      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: 'flex-start' }}>
            <ECPBreadcrumb
              pathname={`/database/config-groups/${detail?.name || 'details'}`}
              onNavigate={(path: any) => navigate("/database/config-groups")}
            />
          </ECPGrid>
          <ECPGrid size={12}>
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Main layout */}
      <ECPGrid
        size={12}
        sx={{
          alignItems: 'stretch',
          backgroundColor: '#f5f5f5',
          marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
          paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
          width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
          marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
          height: 'calc(100vh - 205px)',
          overflow: 'hidden',
          fontFamily: 'poppins',
        }}
      >
        <ECPGrid container columns={12} sx={{ alignItems: 'stretch', height: '100%' }}>
          {/* Left vertical main tabs */}
          <ECPGrid
            size={2}
            sx={{
              borderRight: 1,
              height: '100%',
              borderColor: 'divider',
              boxShadow: '2px 0 4px rgba(0,0,0,0.1)',
              paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
            }}
          >
            <ECPDynamicTabs value={mainTab} onChange={handleMainChange} orientation="vertical" sx={{ height: '100%' }}>
              {mainTabs.map((label, index) => (
                <ECPDynamicTab
                  key={index}
                  label={label}
                  {...primaryTabProps(index)}
                  sx={{
                    justifyContent: 'flex-start',
                    alignItems: 'stretch',
                    marginBottom: '4px',
                    borderRadius: '4px 0 0 4px',
                    textTransform: 'none',
                    textAlign: 'left',
                  }}
                />
              ))}
            </ECPDynamicTabs>
          </ECPGrid>

          {/* Right content area */}
          <ECPGrid size={10} sx={{ backgroundColor: '#ffffff', height: '100%' }}>
            {/* Overview Tab */}
            <TabPanel value={mainTab} index={0}>
              <ECPGrid container columns={10} sx={{ alignItems: 'stretch', height: '100%' }}>
                {/* Sub tabs */}
                <ECPGrid
                  size={2}
                  sx={{
                    borderRight: 1,
                    height: '100%',
                    borderColor: 'divider',
                    paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
                  }}
                >
                  <ECPDynamicTabs value={subTab} onChange={handleSubChange} orientation="vertical" sx={{ height: '100%' }}>
                    {subTabConfig.map((tab, index) => (
                      <ECPDynamicTab
                        key={index}
                        label={tab.label}
                        sx={{
                          alignItems: 'stretch',
                          justifyContent: 'flex-start',
                          marginBottom: '4px',
                          borderRadius: '4px 0 0 4px',
                          textTransform: 'none',
                          textAlign: 'left',
                        }}
                      />
                    ))}
                  </ECPDynamicTabs>
                </ECPGrid>

                {/* Sub tab content */}
                <ECPGrid
                  size={8}
                  sx={{
                    paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
                  }}
                >
                  {subTabConfig.map((tab, index) => (
                    <TabPanel value={subTab} index={index} key={index}>
                      {tab.render()}
                    </TabPanel>
                  ))}
                </ECPGrid>
              </ECPGrid>
            </TabPanel>

            {/* Values Tab */}
            <TabPanel value={mainTab} index={1}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPGrid container>
                  <ECPGrid size={9}>
                    {/* <ECPTypography fontSize={'small'}>
                      Add parameters to the configuration group. When all the parameters are added click "Apply Changes" to persist changes.
                    </ECPTypography> */}
                  </ECPGrid>
                </ECPGrid>

                {/* Assigned Parameters table */}
                <ECPGrid sx={{ marginTop: '20px' }}>
                  <ECPTypography marginBottom={'5px'}>
                    Assigned Parameters
                    <span className="badge-container">{assignedParams.length}</span>
                  </ECPTypography>
                  <ECPTable
                    columns={assignedColumns}
                    rows={displayedAssigned}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG="rgb(0, 129, 167)"
                    actionButtonStartIcon={<ECPMuiIcon iconName="RemoveCircleOutline" />}
                    doRowAction={(info) => handleRemoveParam(info)}
                    pageNumber={assignedPageNumber}
                    perPage={assignedRowsPerPage}
                    totalItem={assignedParams?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleAssignedSortingAndPagination}
                    showExpandableRow={false}
                  />
                </ECPGrid>

                {/* Available Parameters table */}
                <ECPGrid sx={{ marginTop: '20px' }}>
                  <ECPTypography marginBottom={'5px'}>
                    Available Parameters
                    <span className="badge-container">{availableParamList?.length}</span>
                  </ECPTypography>
                  <ECPGrid container>
                    <ECPGrid size={8}>
                      <ECPTableSearch
                        columns={searchColumns}
                        data={availableSearchData}
                        label="Columns"
                        allowEmpty={false}
                        onFilter={getSearchDetail}
                        isAPISearch={false}
                        className="available-table-search-box"
                      />
                    </ECPGrid>
                    <ECPGrid size={4} textAlign={'end'}>
                      <ECPButton
                        label="Refresh"
                        variant="outlined"
                        startIcon={<ECPMuiIcon iconName="Autorenew" />}
                        size="small"
                        sx={{ color: 'rgb(0, 129, 167)', border: '1px solid rgb(0, 129, 167)' }}
                        type="button"
                        onClick={() => dispatch(fetchDbConfigGroupAvailableParams(id!))}
                      />
                    </ECPGrid>
                  </ECPGrid>

                  <ECPTable
                    columns={availableColumns}
                    rows={displayedAvailable}
                    showActionButton
                    actionType=" "
                    rowBtnLabel=" "
                    actionButtonBG="rgb(0, 129, 167)"
                    actionButtonStartIcon={<ECPMuiIcon iconName="AddCircleOutline" />}
                    doRowAction={(info) => handleAddParam(info)}
                    pageNumber={pageNumber}
                    perPage={rowsPerPage}
                    totalItem={filteredData?.length > 0 ? filteredData?.length : availableParamList?.length}
                    pageSize={Utils?.constants?.pageSize}
                    doPaginationAndSorting={handleSortingAndPagination}
                    showExpandableRow={false}
                  />
                </ECPGrid>

                {/* Apply / Discard buttons */}
                {/* <ECPGrid container justifyContent="flex-end" sx={{ mt: 3 }}>
                  <ECPButton
                    label="Apply Changes"
                    variant="contained"
                    color="success"
                    onClick={handleApplyChanges}
                    disabled={!isDirty || updateStatus === 'loading'}
                    sx={{ mr: 1 }}
                  />
                  <ECPButton
                    label="Discard Changes"
                    variant="outlined"
                    onClick={handleDiscardChanges}
                    disabled={!isDirty}
                  />
                </ECPGrid> */}
              </ECPGrid>
            </TabPanel>

            {/* Instances Tab */}
            <TabPanel value={mainTab} index={2}>
              <ECPGrid sx={{ p: 2, height: '100%' }}>
                <ECPTypography variant="h6" sx={{ mb: 2 }}>
                  Instances using this configuration group
                </ECPTypography>
                <ECPTable
                  columns={instancesColumns}
                  rows={instancesRows}
                  pageNumber={1}
                  perPage={10}
                  totalItem={instancesRows.length}
                  pageSize={Utils?.constants?.pageSize}
                  showActionButton={false}
                />
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Add Parameter Dialog */}
      <ECPDialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        title="Add Parameter"
        sx={{
          "& .MuiDialog-paper": {
            width: "30vw",
            maxWidth: "30vw",
          },
        }}
        body={
          <>
            <ECPTextField
              label="Parameter Name"
              value={newParamName}
              disabled
              fullWidth
              margin="normal"
              variant="outlined"
            />
           <ECPTextField
  variant="outlined"
  label="Value"
  value={newParamValue}
  onChange={(e) => handleNewParamValueChange(e.target.value)}
  fullWidth
  margin="normal"
  error={!!paramValueError}
  helperText={
    paramValueError ||
    (() => {
      const meta = paramMetaMap[newParamName];
      if (!meta) return '';
      if (meta.type === 'integer' || meta.type === 'float') {
        if (meta.min !== null && meta.max !== null) return `Enter a value between ${meta.min} and ${meta.max}.`;
        if (meta.min !== null) return `Enter a value of ${meta.min} or greater.`;
        if (meta.max !== null) return `Enter a value of ${meta.max} or less.`;
        return meta.type === 'integer' ? 'Enter a whole number.' : 'Enter a number.';
      }
      if (meta.type === 'boolean') return 'Enter "true" or "false".';
      return '';
    })()
  }
/>
          </>
        }
        actions={
          <>
            <ECPButton
              label="Cancel"
              onClick={() => setAddDialogOpen(false)}
              variant="outlined"
              sx={{
                backgroundColor: 'white',
                color: '#003560',
                fontWeight: '500',
                fontSize: '0.8rem',
                padding: '4px 10px',
              }}
            />
            <ECPButton
              label="Add"
              onClick={handleAddParameter}
              variant="contained"
              disabled={isAddSubmitDisabled}
              sx={{ background: "#0081a7" }}
            />
          </>
        }
      />

      {/* Detach Instance Confirmation Dialog */}
      <ECPDialog
        open={detachModalOpen}
        onClose={closeDetachModal}
        title="Detach Configuration Group"
        body={
          <ECPBox sx={{ padding: '10px 4px' }}>
            <ECPTypography sx={{ marginBottom: '16px' }}>
              Are you sure you want to detach this configuration group from instance{' '}
              <b>{detachTarget?.name || detachTarget?.id}</b>? Reboot the instance for changes to take effect.
            </ECPTypography>
          </ECPBox>
        }
        actions={
          <ECPBox sx={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <ECPButton
              variant="outlined"
              label="Cancel"
              onClick={closeDetachModal}
              sx={{
                backgroundColor: 'white',
                color: '#003560',
                fontWeight: '500',
                fontSize: '0.8rem',
                padding: '4px 10px',
              }}
            />
            <ECPButton
              variant="contained"
              label="Detach"
              onClick={handleConfirmDetachInstance}
              sx={{ backgroundColor: '#D81C35' }}
            />
          </ECPBox>
        }
      />
    </>
  );
};

export default ConfigurationGroupOverview;