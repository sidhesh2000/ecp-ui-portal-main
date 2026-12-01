// @ts-nocheck
import { useEffect, useState, useCallback } from "react";
import {
  ECPAlert,
  ECPAutocomplete,
  ECPBackdrop,
  ECPBox,
  ECPButton,
  ECPCheckbox,
  ECPDialog,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  ECPMuiIcon,
  ECPSelect,
  ECPTable,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
  ECPPaper,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import { Utils, applyClientSideFilters, applyPagination } from "ecp-utils-lib";
import { fetchAvailabilityZones } from "ecp-compute/availability-zones-slice";
import { fetchFlavorList } from "ecp-compute/flavor-slice";
import {
  fetchLaunchInstanceNetworkList,
  fetchLaunchInstanceVolumeType,
} from "ecp-compute/launch-instance-silce";
import { fetchDatastoreList, fetchDbLocalities } from "../../../slices/data-store-slice";
import { fetchConfigGroupList } from "../../../slices/config-group-slice";
import { fetchDbInstanceList } from "../../../slices/db-instance-slice";
import { fetchBackupList, restoreBackup } from "../../../slices/db-backup-slice";
import { parseTroveError } from "../../../utils/error-handler";

// ─── INFORMATION TAB ────────────────────────────────────────────────────────
// ─── INFORMATION TAB ────────────────────────────────────────────────────────
function InformationTab({ values, options, onChange, isReplicaMode, selectedFlavorDetails }: any) {
  return (
    <ECPBox style={{ padding: "0.5rem" }}>
      <ECPGrid container spacing={2}>
        {/* Inputs Side (3/4 of space) */}
        <ECPGrid size={9}>
          <ECPGrid container spacing={2}>
            <ECPGrid size={4}>
              <ECPSelect
                label="Availability Zone"
                placeholder="Select"
                size="small"
                fullWidth
                options={options.availabilityZoneOptions}
                value={values.availabilityZone}
                onChange={(e: any) => onChange("availabilityZone", e.target.value)}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPTextField
                label="Instance Name *"
                placeholder="Name"
                variant="outlined"
                size="small"
                fullWidth
                value={values.name}
                onChange={(e: any) => onChange("name", e.target.value)}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPTextField
                label="Volume Size *"
                type="number"
                variant="outlined"
                size="small"
                fullWidth
                value={values.volumeSize}
                onChange={(e: any) => onChange("volumeSize", e.target.value)}
                InputProps={{
                  endAdornment: (
                    <ECPMuiIcon iconName="InfoOutlined" sx={{ fontSize: "16px" }} />
                  ),
                }}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPSelect
                label="Volume Type"
                placeholder="Select"
                size="small"
                fullWidth
                options={options.volumeTypeOptions}
                value={values.volumeType}
                onChange={(e: any) => onChange("volumeType", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={4}>
              <ECPSelect
                label="Datastore *"
                placeholder="Select"
                size="small"
                fullWidth
                options={options.datastoreOptions}
                value={values.datastore}
                onChange={(e: any) => onChange("datastore", e.target.value)}
              />
            </ECPGrid>
            {!isReplicaMode && (
              <ECPGrid size={4}>
                <ECPSelect
                  label="Flavour"
                  placeholder="Select"
                  size="small"
                  fullWidth
                  options={options.flavourOptions}
                  value={values.flavour}
                  onChange={(e: any) => onChange("flavour", e.target.value)}
                />
              </ECPGrid>
            )}
            <ECPGrid size={4}>
              <ECPSelect
                label="Locality"
                placeholder="Select"
                size="small"
                fullWidth
                options={options.localityOptions}
                value={values.locality}
                onChange={(e: any) => onChange("locality", e.target.value)}
              />
            </ECPGrid>

            <ECPGrid size={12}>
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A", marginTop: "0.25rem" }}>
                <b>Please note:</b> While restoring backup, if i miss out some field like instance name and proceed with the Launch button, it does not throw any error . It just remains as is . User need to go back and look at all the fields to see why it is not working. An alert should be shown stating what was missed out. 
              </ECPTypography>
            </ECPGrid>
          </ECPGrid>
        </ECPGrid>

        {/* Flavor Details Side (1/4 of space) */}
        <ECPGrid size={3}>
          {selectedFlavorDetails && !isReplicaMode && (
            <ECPBox>
             
              <ECPPaper variant="outlined" sx={{ p: 0 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                  <tbody>
                    {[
                      ["Name", selectedFlavorDetails.name],
                      ["VCPUs", selectedFlavorDetails.vcpus],
                      ["Root Disk", `${selectedFlavorDetails.disk} GB`],
                      ["Ephemeral Disk", `${selectedFlavorDetails.ephemeral} GB`],
                      [
                        "Total Disk",
                        `${(parseInt(selectedFlavorDetails.disk) + parseInt(selectedFlavorDetails.ephemeral))} GB`,
                      ],
                      ["RAM", `${selectedFlavorDetails.ram} MB`],
                    ].map(([label, val]) => (
                      <tr key={label} style={{ borderBottom: "1px solid #eee" }}>
                        <td style={{ padding: "8px", color: "#666", textAlign: "left" }}>
                          {label}
                        </td>
                        <td style={{ padding: "8px", fontWeight: "500" }}>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ECPPaper>
              <div style={{display:"flex",justifyContent:"center",marginTop:"0.5rem"}}>
               <ECPTypography variant="subtitle1" fontWeight="bold" fontSize="small" sx={{ mb: 1 }}>
                Flavor Details
              </ECPTypography>
              </div>
            </ECPBox>
          )}
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
}

// ─── NETWORKING TAB ─────────────────────────────────────────────────────────
function NetworkingTab({
  allocated,
  available,
  onAllocate,
  onDeallocate,
  onRefresh,
  pageNumber,
  rowsPerPage,
  totalItem,
  pageSize,
  doPaginationAndSorting,
  onFilter,
}: any) {
  const availableColumns: any[] = [
    { id: "name", type: "link", disablePadding: true, label: "Network" },
    { id: "subnet_name", type: "text", disablePadding: false, label: "Subnet Associated" },
    { id: "shared", type: "text", disablePadding: false, label: "Shared" },
    { id: "admin_state", type: "text", disablePadding: false, label: "Admin Store" },
    { id: "status", type: "text", disablePadding: false, label: "Status" },
    { id: "actionButton", type: "actionButton", disablePadding: false, label: "Action", textalign: "center" },
  ];

  const allocatedColumns: any[] = [
    { id: "name", type: "link", disablePadding: true, label: "Network" },
    { id: "subnet_name", type: "text", disablePadding: false, label: "Subnet Associated" },
    { id: "shared", type: "text", disablePadding: false, label: "Shared" },
    { id: "admin_state", type: "text", disablePadding: false, label: "Admin Store" },
    { id: "status", type: "text", disablePadding: false, label: "Status" },
    { id: "actionButton", type: "actionButton", disablePadding: false, label: "Action", textalign: "center" },
  ];

  const allocatedRows = allocated.map((net: any) => ({
    ...net,
    shared: net.shared ? "Yes" : "No",
    actionButton: (
      <ECPButton
        variant="outlined"
        label="REMOVE"
        onClick={() => onDeallocate(net)}
      />
    ),
  }));

  const availableRows = available.map((net: any) => ({
    ...net,
    shared: net.shared ? "Yes" : "No",
    actionButton: (
      <ECPButton
        variant="contained"
        iconName="Add"
        style={{background:"#0081A7"}}
        sx={{ minWidth: "36px", padding: "4px" }}
        onClick={() => onAllocate(net)}
      >
        <ECPMuiIcon iconName="Add" />
      </ECPButton>
    ),
  }));

  return (
    <ECPBox style={{ padding: "0.5rem" }}>
      <ECPTypography sx={{ fontWeight: 600, marginBottom: "6px" }}>
        Allocated ({allocated.length})
      </ECPTypography>
      <ECPTable
        columns={allocatedColumns}
        rows={allocatedRows}
        showRefreshButton={false}
        showActionButton={false}
        showCheckBox={false}
        emptyMessage="No networks have been allocated. Use the available list below to add a network."
      />

      <ECPTypography sx={{ fontWeight: 600, margin: "12px 0 6px" }}>
        Available ({totalItem ?? available.length})
      </ECPTypography>
      <ECPBox sx={{ marginBottom: "6px" }}>
        <ECPTableSearch
          columns={availableColumns.filter((c) => c.id !== "actionButton")}
          data={availableRows}
          label="Column"
          allowEmpty={false}
          onFilter={onFilter}
        />
      </ECPBox>
      <ECPTable
        columns={availableColumns}
        rows={availableRows}
        showRefreshButton={true}
        showActionButton={false}
        showCheckBox={false}
        doRefresh={onRefresh}
        doPaginationAndSorting={doPaginationAndSorting}
        pageNumber={pageNumber}
        perPage={rowsPerPage}
        totalItem={totalItem}
        pageSize={pageSize}
      />
    </ECPBox>
  );
}

// ─── DATABASE ACCESS TAB ────────────────────────────────────────────────────
function DatabaseAccessTab({ values, onChange }: any) {
  return (
    <ECPBox style={{ padding: "0.5rem" }}>
      <ECPGrid container spacing={3} alignItems="flex-start">
        <ECPGrid size={5}>
          {/* <ECPBox sx={{ marginBottom: "10px" }}>
            <ECPCheckbox
              label="Is Public"
              checked={values.isPublic}
              onChange={(e: any) => onChange("isPublic", e.target.checked)}
            />
          </ECPBox> */}
          <ECPTextField
            label="Allowed CIDRs"
            placeholder="0.0.0.0/0"
            variant="outlined"
            size="small"
            fullWidth
            value={values.allowedCidrs}
            onChange={(e: any) => onChange("allowedCidrs", e.target.value)}
            InputProps={{
              endAdornment: (
                <ECPMuiIcon iconName="HelpOutlined" sx={{ fontSize: "18px", color: "#757575" }} />
              ),
            }}
          />
        </ECPGrid>

        <ECPGrid size={7}>
          <ECPTypography variant="body2" sx={{ color: "#424242", lineHeight: 1.5 }}>
            Access defines how the database service is exposed.
            <br />
            <br />
            CIDRs is a comma-separated list of IPv4, IPv6 or mix of both CIDRs that restrict access to the database service. 0.0.0.0/0 is used by default if this parameter is not provided. E.g.: 0.0.0.0/0,202.78.240.0/24
          </ECPTypography>
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
}

// ─── INITIALIZE DATABASES TAB ───────────────────────────────────────────────
function InitializeDatabasesTab({ values, onChange, disabled }: any) {
  return (
    <ECPBox style={{ padding: "0.5rem" }}>
      {disabled && (
        <ECPAlert severity="info" message="Database initialization is disabled when replicating or restoring from backup." sx={{ mb: 1.5 }} />
      )}
      <ECPGrid container spacing={2}>
        <ECPGrid size={4}>
          <ECPTextField
            label="Initial Databases"
            variant="outlined"
            size="small"
            fullWidth
            disabled={disabled}
            value={values.initialDatabases}
            onChange={(e: any) => onChange("initialDatabases", e.target.value)}
          />
        </ECPGrid>
        <ECPGrid size={4}>
          <ECPTextField
            label="Initial Admin User"
            variant="outlined"
            size="small"
            fullWidth
            disabled={disabled}
            value={values.adminUser}
            onChange={(e: any) => onChange("adminUser", e.target.value)}
          />
        </ECPGrid>
        <ECPGrid size={4}>
          <ECPTextField
            label="Password"
            type="password"
            variant="outlined"
            size="small"
            fullWidth
            disabled={disabled}
            value={values.adminPassword}
            onChange={(e: any) => onChange("adminPassword", e.target.value)}
            InputProps={{
              endAdornment: <ECPMuiIcon iconName="Visibility" sx={{ fontSize: "16px" }} />,
            }}
          />
        </ECPGrid>
        <ECPGrid size={4}>
          <ECPTextField
            label="Allowed Host(Optional)"
            variant="outlined"
            size="small"
            fullWidth
            disabled={disabled}
            value={values.allowedHost}
            onChange={(e: any) => onChange("allowedHost", e.target.value)}
          />
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
}

// ─── ADVANCED TAB ───────────────────────────────────────────────────────────
function AdvancedTab({ values, options, onChange }: any) {
  const sourceOptions = [
    { label: "None (Normal Instance)", value: "none" },
    { label: "Restore from Backup", value: "backup" },
    { label: "Replicate from Instance", value: "instance" },
  ];

  return (
    <ECPBox style={{ padding: "0.5rem" }}>
      <ECPGrid container spacing={2}>
        <ECPGrid size={4}>
          <ECPAutocomplete
            label="Configuration Group"
            placeholder="Select configuration"
            size="small"
            fullWidth
            options={options.configGroupOptions}
            value={values.configurationGroup}
            onChange={(_e: any, val: any) => onChange("configurationGroup", val)}
            renderInput={(params: any) => (
              <ECPTextField {...params} label="Configuration Group" placeholder="Configuration Group" />
            )}
          />
        </ECPGrid>
        <ECPGrid size={4}>
          <ECPAutocomplete
            label="Source for Initial State"
            placeholder="Select"
            size="small"
            fullWidth
            options={sourceOptions}
            value={values.sourceType}
            onChange={(_e: any, val: any) => onChange("sourceType", val)}
            renderInput={(params: any) => (
              <ECPTextField {...params} label="Source for Initial State" placeholder="Source for Initial State" />
            )}
          />
        </ECPGrid>

        {values.sourceType?.value === "backup" && (
          <ECPGrid size={4}>
            <ECPAutocomplete
              label="Backup Name *"
              placeholder="Select Backup"
              size="small"
              fullWidth
              options={options.backupOptions}
              value={values.backupName}
              onChange={(_e: any, val: any) => onChange("backupName", val)}
              renderInput={(params: any) => (
                <ECPTextField {...params} label="Backup Name *" placeholder="Select Backup" />
              )}
            />
          </ECPGrid>
        )}

        {(values.sourceType?.value === "instance" || values.sourceType?.value === "replica") && (
          <>
            <ECPGrid size={4}>
              <ECPAutocomplete
                label="Master Instance *"
                placeholder="Select Master Instance"
                size="small"
                fullWidth
                options={options.masterInstanceOptions || []}
                value={values.masterInstance}
                onChange={(_e: any, val: any) => onChange("masterInstance", val)}
                renderInput={(params: any) => (
                  <ECPTextField {...params} label="Master Instance *" placeholder="Select Master Instance" />
                )}
              />
            </ECPGrid>
            <ECPGrid size={4}>
              <ECPTextField
                label="Replica Count"
                type="number"
                variant="outlined"
                size="small"
                fullWidth
                value={values.replicaCount ?? 1}
                onChange={(e: any) => onChange("replicaCount", e.target.value)}
              />
            </ECPGrid>
          </>
        )}

        <ECPGrid size={12}>
          <ECPTypography sx={{ fontSize: "13px", color: "#6B6B6B" }}>
            Optionally choose to create this database using a previous backup, or as a replica of another database instance.
          </ECPTypography>
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
}

// ─── MAIN RESTORE BACKUP MODAL ─────────────────────────────────────────────
interface RestoreBackupModalProps {
  open: boolean;
  onClose: () => void;
  backup: any;
  onSuccess?: () => void;
}

export default function RestoreBackupModal({
  open,
  onClose,
  backup,
  onSuccess,
}: RestoreBackupModalProps) {
  const dispatch = useDispatch();
  type RootState = ReturnType<typeof store.getState>;

  const [activeFormTab, setActiveFormTab] = useState("information");
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ message: string; type: "success" | "error" | null }>({
    message: "",
    type: null,
  });

  // Form States
  const [infoValues, setInfoValues] = useState<any>({
    availabilityZone: "",
    name: "",
    volumeSize: 10,
    volumeType: "",
    datastore: "",
    flavour: "",
    locality: "",
  });

  const [allocatedNetworks, setAllocatedNetworks] = useState<any[]>([]);

  const [dbAccessValues, setDbAccessValues] = useState<any>({
    isPublic: false,
    allowedCidrs: "0.0.0.0/0",
  });

  const [initDbValues, setInitDbValues] = useState<any>({
    initialDatabases: "",
    adminUser: "",
    adminPassword: "",
    allowedHost: "%",
  });

  const [advancedValues, setAdvancedValues] = useState<any>({
    configurationGroup: null,
    sourceType: { label: "Restore from Backup", value: "backup" },
    backupName: null,
    masterInstance: null,
  });

  // Networking tab pagination state
  const [networkPageNumber, setNetworkPageNumber] = useState<number>(1);
  const [networkRowsPerPage, setNetworkRowsPerPage] = useState<number>(5);
  const [networkActiveFilters, setNetworkActiveFilters] = useState<any[]>([]);
  const [networkFilteredData, setNetworkFilteredData] = useState<any[]>([]);
  const [pagedAvailableNetworks, setPagedAvailableNetworks] = useState<any[]>([]);

  // Selectors
  const availabilityZonesList = useSelector(
    (state: RootState) =>
      state.availabilityZonesReducer?.items ||
      state.availabilityZonesReducer ||
      state.computeReducer?.availabilityZonesItems
  );

  const volumeTypeList = useSelector(
    (state: RootState) =>
      state.launchInstanceReducer?.volumeTypes ||
      state.launchInstanceReducer?.volumeTypeItems
  );

  const flavorList = useSelector(
    (state: RootState) => state.flavorReducer?.items
  );

  const networkList = useSelector(
    (state: RootState) => state.launchInstanceReducer?.networkItems
  );

  const localitiesList = useSelector(
    (state: RootState) =>
      state.datastoreReducer?.items?.localities ||
      state.dataStoreReducer?.items?.localities ||
      []
  );

  const datastoreList = useSelector(
    (state: RootState) =>
      state.datastoreReducer?.items?.datastoreList ||
      state.dataStoreReducer?.items?.datastoreList
  );

  const configGroupResponse = useSelector(
    (state: RootState) => state.configGroupReducer?.items
  );
  const configGroupList = configGroupResponse?.data;

  const instanceListResponse = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.instanceList?.data || state.dbInstanceReducer?.items?.instanceList
  );
  const instanceList = Array.isArray(instanceListResponse) ? instanceListResponse : [];

  const backupListResponse = useSelector(
    (state: RootState) => state.dbBackupReducer?.items?.backupList?.data || state.dbBackupReducer?.items?.backupList
  );
  const backupList = Array.isArray(backupListResponse) ? backupListResponse : [];

  // Fetch dropdown data on modal open
  useEffect(() => {
    if (open) {
      dispatch(fetchAvailabilityZones({ refresh: false }));
      dispatch(fetchLaunchInstanceVolumeType({ refresh: false }));
      dispatch(fetchFlavorList({ refresh: false }));
      dispatch(fetchLaunchInstanceNetworkList({ refresh: false }));
      dispatch(fetchDbLocalities());
      dispatch(fetchDatastoreList());
      dispatch(fetchConfigGroupList({ refresh: false }));
      dispatch(fetchDbInstanceList({ refresh: false }));
      dispatch(fetchBackupList({ refresh: false }));

      setInfoValues({
        availabilityZone: "",
        name: backup?.name ? `restored-${backup.name}` : "Restored-Instance",
        volumeSize: backup?.size || 10,
        volumeType: "",
        datastore: "",
        flavour: "",
        locality: "",
      });
      setAllocatedNetworks([]);
      setDbAccessValues({ isPublic: false, allowedCidrs: "0.0.0.0/0" });
      setInitDbValues({ initialDatabases: "", adminUser: "", adminPassword: "", allowedHost: "%" });

      const currentBackupOpt = backup ? { label: backup.name || backup.id, value: backup.id } : null;
      setAdvancedValues({
        configurationGroup: null,
        sourceType: { label: "Restore from Backup", value: "backup" },
        backupName: currentBackupOpt,
        masterInstance: null,
      });

      setActiveFormTab("information");
      setAlert({ message: "", type: null });
    }
  }, [open, backup, dispatch]);

  // Options Mapping
  const availabilityZoneItems = availabilityZonesList?.data || (Array.isArray(availabilityZonesList) ? availabilityZonesList : []);
  const availabilityZoneOptions = availabilityZoneItems.map((az: any) => ({
    label: az.name || az.zoneName,
    value: az.name || az.zoneName,
  }));

  const volumeTypeItems = volumeTypeList?.data || (Array.isArray(volumeTypeList) ? volumeTypeList : []);
  const volumeTypeOptions = volumeTypeItems.map((vt: any) => ({
    label: vt.name || vt.volume_type,
    value: vt.id || vt.name,
  }));

  const flavorItems = flavorList?.data || (Array.isArray(flavorList) ? flavorList : []);
  const flavourOptions = flavorItems.map((fl: any) => ({
    label: fl.name,
    value: fl.id,
    id: fl.id,
    name: fl.name,
    vcpus: fl.vcpus,
    disk: fl.disk,
    ephemeral: fl.ephemeral,
    ram: fl.ram,
  }));

  const localityOptions = (localitiesList ?? []).map((loc: any) =>
    typeof loc === "string"
      ? { label: loc, value: loc }
      : { label: loc.name, value: loc.name ?? loc.id }
  );

  const networkItems = networkList?.data || (Array.isArray(networkList) ? networkList : []);
  const allNetworks = networkItems.map((net: any) => ({
    ...net,
    subnet_name: net.subnet_name ?? net.subnets_associated ?? "-",
    shared: net.shared === "Yes" || net.shared === true || net.shared === "True",
  }));
  const availableNetworks = allNetworks.filter(
    (net: any) => !allocatedNetworks.some((a) => a.id === net.id)
  );

  const rawDatastores = Array.isArray(datastoreList)
    ? datastoreList
    : Array.isArray(datastoreList?.data)
    ? datastoreList.data
    : Array.isArray(datastoreList?.datastores)
    ? datastoreList.datastores
    : [];

  const datastoreOptions = rawDatastores.flatMap((ds: any) => {
    const versions = ds.versions || ds.datastore_versions || [];
    if (!Array.isArray(versions) || versions.length === 0) {
      return [
        {
          label: ds.name || ds.type || "Datastore",
          value: ds.id || ds.type,
          datastore_id: ds.id || ds.type,
          datastore_version_id: ds.version_id || ds.default_version || ds.id,
        },
      ];
    }
    return versions.map((version: any) => ({
      label: `${ds.name || ds.type || ""} ${version.name || version.version || ""}`.trim(),
      value: version.id || version.datastore_version_id,
      datastore_id: ds.id ?? ds.type,
      datastore_version_id: version.id ?? version.datastore_version_id,
    }));
  });

  const configGroupOptions = (configGroupList || []).map((cg: any) => ({
    label: cg.configuration_group_name ?? cg.name,
    value: cg.id,
  }));

  const masterInstanceOptions =
    instanceList && instanceList.length > 0
      ? instanceList.map((inst: any) => ({
          label: inst.instance_name || inst.name || inst.id,
          value: inst.id,
        }))
      : [
          { label: "aswini-mysql-new (3a16e75d-05ed-4bf2-9970-0dc571090274)", value: "3a16e75d-05ed-4bf2-9970-0dc571090274" },
          { label: "Master DB Instance 1", value: "master-db-instance-1" },
          { label: "Master DB Instance 2", value: "master-db-instance-2" },
        ];

  const backupOptions = backupList.map((bk: any) => ({
    label: bk.name || bk.backup_name,
    value: bk.id,
  }));

  const selectedFlavorDetails = flavourOptions?.find(
    (flavor) => flavor?.id === infoValues.flavour
  );

  // Auto-select Datastore default from backup row data
  useEffect(() => {
    if (datastoreOptions.length > 0) {
      const rowDsType = (backup?.datastore?.id || backup?.datastore || backup?.dataStore || "").toString().toLowerCase();
      const rowVerName = (backup?.datastore_version || backup?.dataStoreVersion || backup?.datastore?.version || "").toString().toLowerCase();

      const matched = datastoreOptions.find((opt: any) => {
        const valStr = String(opt.value).toLowerCase();
        const dsIdStr = String(opt.datastore_id).toLowerCase();
        const labelStr = String(opt.label).toLowerCase();

        if (rowVerName && (valStr === rowVerName || labelStr.includes(rowVerName))) return true;
        if (rowDsType && (dsIdStr === rowDsType || labelStr.includes(rowDsType))) return true;
        return false;
      });

      if (matched) {
        setInfoValues((prev: any) => ({
          ...prev,
          datastore: matched.value,
        }));
      } else if (!infoValues.datastore && datastoreOptions[0]) {
        setInfoValues((prev: any) => ({
          ...prev,
          datastore: datastoreOptions[0].value,
        }));
      }
    }
  }, [datastoreOptions, backup]);

  // Networking tab handlers
  useEffect(() => {
    const filtered = applyClientSideFilters(availableNetworks, networkActiveFilters);
    setNetworkFilteredData(filtered);
    const paginated = applyPagination(filtered, networkPageNumber, networkRowsPerPage);
    setPagedAvailableNetworks(paginated);
  }, [networkList, allocatedNetworks, networkActiveFilters, networkPageNumber, networkRowsPerPage]);

  const handleRefreshNetworks = () => {
    dispatch(fetchLaunchInstanceNetworkList({ refresh: true }));
  };

  const getNetworkSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setNetworkActiveFilters([]);
      setNetworkPageNumber(1);
      return;
    }
    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setNetworkActiveFilters(newFilters);
    setNetworkPageNumber(1);
  };

  const handleNetworkSortingAndPagination = (
    _orderBy: string,
    _order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setNetworkRowsPerPage(Number(rowsPerPage));
    setNetworkPageNumber(Number(pageNumber));
  };

  const handleAllocateNetwork = (net: any) => {
    setAllocatedNetworks((prev) => [...prev, net]);
  };

  const handleDeallocateNetwork = (net: any) => {
    setAllocatedNetworks((prev) => prev.filter((n) => n.id !== net.id));
  };

  // Change Handlers
  const handleInfoChange = (field: string, value: any) => {
    setInfoValues((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleDbAccessChange = (field: string, value: any) => {
    setDbAccessValues((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleInitDbChange = (field: string, value: any) => {
    setInitDbValues((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleAdvancedChange = (field: string, value: any) => {
    setAdvancedValues((prev: any) => ({ ...prev, [field]: value }));
  };

  // Submit Handler -> POST /trove/instances
  const handleSubmit = async () => {
    if (!infoValues.name) {
      setAlert({ message: "Instance Name is required", type: "error" });
      return;
    }

    setLoading(true);
    setAlert({ message: "", type: null });

    const selectedDsObj = datastoreOptions.find((opt: any) => opt.value === infoValues.datastore);
    const datastore_id = selectedDsObj?.datastore_id || backup?.datastore?.id || backup?.datastore || "mysql";
    const datastore_version_id = infoValues.datastore || selectedDsObj?.datastore_version_id || "";

    const allowedCidrsArray = dbAccessValues.allowedCidrs
      ? dbAccessValues.allowedCidrs.split(",").map((c: string) => c.trim()).filter(Boolean)
      : ["0.0.0.0/0"];

    const selectedSourceType = advancedValues.sourceType?.value || "backup";
    const isReplica = selectedSourceType === "instance" || selectedSourceType === "replica";
    const isBackup = selectedSourceType === "backup";

    let payload: Record<string, any>;

    if (isReplica) {
      payload = {
        instance_name: infoValues.name,
        flavor_id: null,
        datastore_id: null,
        datastore_version_id: null,
        volume_size: null,
        volume_type: null,
        availability_zone: infoValues.availabilityZone || "zone1",
        network_id: allocatedNetworks[0]?.id || "",
        locality: infoValues.locality || null,
        configuration_id: advancedValues.configurationGroup?.value || advancedValues.configurationGroup || null,
        is_public: !!dbAccessValues.isPublic,
        allowed_cidrs: allowedCidrsArray.length > 0 ? allowedCidrsArray : ["0.0.0.0/0"],
        source_type: "instance",
        master_instance_id: advancedValues.masterInstance?.value || null,
        replica_count: Number(advancedValues.replicaCount) || 1,
        backup_id: null,
        databases: [],
        initial_user: null,
      };
    } else if (isBackup) {
      payload = {
        instance_name: infoValues.name,
        flavor_id: infoValues.flavour || "",
        datastore_id: datastore_id || null,
        datastore_version_id: datastore_version_id || null,
        volume_size: infoValues.volumeSize ? Number(infoValues.volumeSize) : 10,
        volume_type: infoValues.volumeType || null,
        availability_zone: infoValues.availabilityZone || "zone1",
        network_id: allocatedNetworks[0]?.id || "",
        locality: infoValues.locality || null,
        configuration_id: advancedValues.configurationGroup?.value || advancedValues.configurationGroup || null,
        is_public: !!dbAccessValues.isPublic,
        allowed_cidrs: allowedCidrsArray.length > 0 ? allowedCidrsArray : ["0.0.0.0/0"],
        source_type: "backup",
        master_instance_id: null,
        replica_count: 1,
        backup_id: advancedValues.backupName?.value || backup?.id || null,
        databases: [],
        initial_user: null,
      };
    } else {
      const databases = initDbValues.initialDatabases ? [{ name: initDbValues.initialDatabases }] : [];
      const initial_user = initDbValues.adminUser
        ? {
            name: initDbValues.adminUser,
            password: initDbValues.adminPassword || "",
            host: initDbValues.allowedHost || "%",
          }
        : null;

      payload = {
        instance_name: infoValues.name,
        flavor_id: infoValues.flavour || "",
        datastore_id: datastore_id || null,
        datastore_version_id: datastore_version_id || null,
        volume_size: infoValues.volumeSize ? Number(infoValues.volumeSize) : 10,
        volume_type: infoValues.volumeType || null,
        availability_zone: infoValues.availabilityZone || "zone1",
        network_id: allocatedNetworks[0]?.id || "",
        locality: infoValues.locality || null,
        configuration_id: advancedValues.configurationGroup?.value || advancedValues.configurationGroup || null,
        is_public: !!dbAccessValues.isPublic,
        allowed_cidrs: allowedCidrsArray.length > 0 ? allowedCidrsArray : ["0.0.0.0/0"],
        source_type: null,
        master_instance_id: null,
        replica_count: 1,
        backup_id: null,
        databases,
        initial_user,
      };
    }

    try {
      const res: any = await dispatch(restoreBackup(payload));
      const resPayload = res?.payload || res;
      if (
        res?.error ||
        restoreBackup.rejected.match(res) ||
        resPayload?.error ||
        (resPayload?.status?.code && resPayload?.status?.code >= 400)
      ) {
        throw resPayload || res?.error;
      }
      setAlert({ message: "Database backup restore initiated successfully!", type: "success" });
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);
    } catch (err: any) {
      setAlert({
        message: parseTroveError(err, "Failed to restore database backup"),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const isRestoreOrReplicaMode =
    advancedValues.sourceType?.value === "backup" ||
    advancedValues.sourceType?.value === "instance";

  return (
    <ECPDialog
      open={open}
      onClose={onClose}
      title={`Restore Backup: ${backup?.name || backup?.id || ""}`}
      maxWidth="md"
      fullWidth
      // ECPDialog is a locked shared component, so the height/scroll/padding
      // fixes are applied here via sx targeting the underlying MUI classes
      // it renders (MuiDialog-paper / MuiDialogContent-root) rather than
      // editing the component itself.
      sx={{
        "& .MuiDialog-paper": {
          maxHeight: "75vh",
          height: "auto",
        },
        "& .MuiDialogContent-root": {
          padding: 0,
          overflowY: "auto",
        },
        "& .MuiDialogTitle-root": {
          paddingBottom: "8px",
        },
        "& .MuiDialogActions-root": {
          padding: 0,
        },
      }}
      body={
        <ECPBox
          style={{ padding: "0.75rem 1rem" }}
          sx={{ display: "flex", flexDirection: "column", height: "100%" }}
        >
          {alert.message && (
            <ECPBox style={{ marginBottom: "0.5rem" }}>
              <ECPAlert severity={alert.type || "info"}>{alert.message}</ECPAlert>
            </ECPBox>
          )}

          {/* Dynamic Tabs containing Database Access */}
          <ECPBox sx={{ display: "flex", flexDirection: "column", borderBottom: "1px solid #0000001f" }}>
            <ECPDynamicTabs
              value={activeFormTab}
              onChange={(_, val) => setActiveFormTab(val)}
              variant="fullWidth"
              sx={{
                minHeight: "36px",
                "& .MuiTab-root": { minHeight: "36px", padding: "6px 12px" },
                "& .MuiTabs-indicator": {
                  backgroundColor: "#0081A7",
                },
              }}
            >
              <ECPDynamicTab
                sx={{ fontSize: "16px", "&.Mui-selected": { color: "#0081A7" } }}
                value="information"
                label="Information *"
              />
              <ECPDynamicTab
                sx={{ fontSize: "16px", "&.Mui-selected": { color: "#0081A7" } }}
                value="networking"
                label="Networking *"
              />
              <ECPDynamicTab
                sx={{ fontSize: "16px", "&.Mui-selected": { color: "#0081A7" } }}
                value="databaseAccess"
                label="Database Access"
              />
              <ECPDynamicTab
                sx={{ fontSize: "16px", "&.Mui-selected": { color: "#0081A7" } }}
                value="initializeDatabases"
                label="Initialize Databases"
              />
              <ECPDynamicTab
                sx={{ fontSize: "16px", "&.Mui-selected": { color: "#0081A7" } }}
                value="advanced"
                label="Advanced"
              />
            </ECPDynamicTabs>
          </ECPBox>

          <ECPBox
            style={{ marginTop: "0.5rem" }}
            sx={{ flex: 1, overflowY: "auto" }}
          >
            {activeFormTab === "information" && (
              <InformationTab
                values={infoValues}
                options={{
                  availabilityZoneOptions,
                  volumeTypeOptions,
                  flavourOptions,
                  localityOptions,
                  datastoreOptions,
                }}
                onChange={handleInfoChange}
                isReplicaMode={
                  advancedValues.sourceType?.value === "instance" ||
                  advancedValues.sourceType?.value === "replica"
                }
                selectedFlavorDetails={selectedFlavorDetails}
              />
            )}

            {activeFormTab === "networking" && (
              <NetworkingTab
                allocated={allocatedNetworks}
                available={pagedAvailableNetworks}
                onAllocate={handleAllocateNetwork}
                onDeallocate={handleDeallocateNetwork}
                onRefresh={handleRefreshNetworks}
                pageNumber={networkPageNumber}
                rowsPerPage={networkRowsPerPage}
                totalItem={
                  networkFilteredData?.length > 0
                    ? networkFilteredData.length
                    : availableNetworks.length
                }
                pageSize={Utils?.constants?.pageSize}
                doPaginationAndSorting={handleNetworkSortingAndPagination}
                onFilter={getNetworkSearchDetail}
              />
            )}

            {activeFormTab === "databaseAccess" && (
              <DatabaseAccessTab values={dbAccessValues} onChange={handleDbAccessChange} />
            )}

            {activeFormTab === "initializeDatabases" && (
              <InitializeDatabasesTab
                values={initDbValues}
                onChange={handleInitDbChange}
                disabled={isRestoreOrReplicaMode}
              />
            )}

            {activeFormTab === "advanced" && (
              <AdvancedTab
                values={advancedValues}
                options={{ configGroupOptions, backupOptions, masterInstanceOptions }}
                onChange={handleAdvancedChange}
              />
            )}
          </ECPBox>

          {/* Modal Action Buttons */}
          <ECPBox
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              marginTop: "12px",
              borderTop: "1px solid #0000001f",
              paddingTop: "10px",
            }}
          >
            <ECPButton
              variant="contained"
              sx={{
                fontSize: "0.8rem",
                background: "#0081A7",
                gap: "0.5rem",
                color: "white",
                padding: "6px 32px",
                borderRadius: "4px",
                "&:hover": {
                  background: "#006b87",
                },
              }}
              label={loading ? "Restoring..." : "Restore Backup"}
              disabled={loading}
              onClick={handleSubmit}
            />
            <ECPButton
              variant="outlined"
              label="Cancel"
              onClick={onClose}
              disabled={loading}
              sx={{
                backgroundColor: 'white',
                color: '#003560',
                fontWeight: '500',
                fontSize: '0.8rem',
                padding: '4px 10px',
              }}
            />
          </ECPBox>
        </ECPBox>
      }
    >
    </ECPDialog>
  );
}