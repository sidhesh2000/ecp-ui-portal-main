// @ts-nocheck
import {
  ECPAccordian,
  ECPAlert,
  ECPAutocomplete,
  ECPBackdrop,
  ECPBox,
  ECPBreadcrumb,
  ECPButton,
  ECPCheckbox,
  ECPDialog,
  ECPDivider,
  ECPDynamicTabs,
  ECPDynamicTab,
  ECPDynamicHorizontalTabs,
  ECPGrid,
  ECPMuiIcon,
  ECPSelect,
  ECPSplitButtonV2,
  ECPTable,
  ECPPaper,
  ECPTableSearch,
  ECPTextField,
  ECPTypography,
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  Utils,
  applyClientSideFilters,
  applyPagination,
  sortTableData,
} from "ecp-utils-lib";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createDbInstance,
  deleteDbInstance,
  fetchDbInstanceList,
  resetInstancePageStatus,
  resizeDbVolume,
  resizeDbInstance,
  restartDbInstance,
  attachDbConfiguration,
  detachDbConfiguration,
  createDbInstanceBackup,
  fetchDbInstanceAvailableConfigGroups,
  getPromoteReplicaDetails,
  promoteReplicaToSource,
  detachReplica,
  ejectReplicaSource,
  updateInstance,
} from "../../../slices/db-instance-slice";
import { fetchAvailabilityZones } from "ecp-compute/availability-zones-slice";
import { fetchFlavorList } from "ecp-compute/flavor-slice";
import {
  fetchLaunchInstanceNetworkList,
  fetchLaunchInstanceVolumeType,
} from "ecp-compute/launch-instance-silce";
import { fetchDatastoreList, fetchDbLocalities } from "../../../slices/data-store-slice";
import { fetchConfigGroupList } from "../../../slices/config-group-slice";
import { parseTroveError } from "../../../utils/error-handler";
import { fetchBackupList } from "../../../slices/db-backup-slice";
import type { AlertType, DialogType, RootState } from "../type/db-instance-types";
import ResizeVolumeModal from "../modals/ResizeVolumeModal";
import ResizeInstanceModal from "../modals/ResizeInstanceModal";
import AttachConfigGroupModal from "../modals/AttachConfigGroupModal";
import BackupDatabaseModal from "../modals/BackupDatabaseModal";
import UpdateInstanceModal from "../modals/UpdateInstanceModal";
import PromoteReplicaModal from "../modals/PromoteReplicaModal";

const CONFIRM_KEYWORD = "DELETE";

// ─── INFORMATION TAB ────────────────────────────────────────────────────────
// ─── INFORMATION TAB ────────────────────────────────────────────────────────
function InformationTab({ values, options, onChange, isReplicaMode, selectedFlavorDetails }: any) {
  return (
    <ECPBox style={{ padding: "1rem" }}>
      <ECPGrid container spacing={3}>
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
                placeholder="Select"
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

            <ECPGrid style={{ marginTop: "2rem" }} size={4}>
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
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A" }}>
                <b>Please note:</b> The value specified in the Volume Size field
                should be greater than 0, however, some configurations do not
                support specifying volume size. If specifying the volume size
                results in an error stating volume support is not enabled, enter
                0.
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
        style={{background:"#0081A7",width:"3rem"}}
        variant="contained"
        iconName="Add"
        sx={{ background: "#0081A7", minWidth: "36px", padding: "4px" }}
        onClick={() => onAllocate(net)}
      >
        <ECPMuiIcon iconName="Add" />
      </ECPButton>
    ),
  }));

  return (
    <ECPBox style={{ padding: "1rem" }}>
      <ECPTypography sx={{ fontWeight: 600, marginBottom: "10px" }}>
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

      <ECPTypography sx={{ fontWeight: 600, margin: "20px 0 10px" }}>
        Available ({totalItem ?? available.length})
      </ECPTypography>
      <ECPBox sx={{ marginBottom: "10px" }}>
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
       <ECPGrid size={12}>
              <ECPTypography sx={{ fontSize: "13px", color: "#1A1A1A" }}>
                <b>Please note:</b> Choose network from Available networks and move to Allocated networks on pressing + Button
              </ECPTypography>
            </ECPGrid>
    </ECPBox>
  );
}

// ─── DATABASE ACCESS TAB ────────────────────────────────────────────────────
function DatabaseAccessTab({ values, onChange }: any) {
  return (
    <ECPBox style={{ padding: "1rem" }}>
      <ECPGrid container spacing={4} alignItems="flex-start">
        <ECPGrid size={5}>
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
          <ECPTypography variant="body2" sx={{ color: "#424242", lineHeight: 1.6 }}>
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

function InitializeDatabasesTab({ values, onChange, disabled }: any) {
  return (
  <ECPBox style={{ padding: "1rem" }}>
  <ECPGrid container  spacing={5}>
    {/* Left Column: Input Fields */}
    <ECPGrid size={6}>
      <ECPGrid container spacing={1}>
        <ECPGrid size={12}>
          <ECPTextField
            label="Initial Databases"
            variant="outlined"
            size="small"
            fullWidth
            value={values.initialDatabases}
            onChange={(e: any) => onChange("initialDatabases", e.target.value)}
          />
        </ECPGrid>

        <ECPGrid size={12}>
          <ECPTextField
            label="Initial Admin User"
            variant="outlined"
            size="small"
            fullWidth
            value={values.adminUser}
            onChange={(e: any) => onChange("adminUser", e.target.value)}
          />
        </ECPGrid>

        <ECPGrid size={12}>
          <ECPTextField
            label="Password"
            type="password"
            variant="outlined"
            size="small"
            fullWidth
            value={values.adminPassword}
            onChange={(e: any) => onChange("adminPassword", e.target.value)}
            InputProps={{
              endAdornment: <ECPMuiIcon iconName="Visibility" sx={{ fontSize: "16px" }} />,
            }}
          />
        </ECPGrid>

        <ECPGrid size={12}>
          <ECPTextField
            label="Allowed Host(Optional)"
            variant="outlined"
            size="small"
            fullWidth
            value={values.allowedHost}
            onChange={(e: any) => onChange("allowedHost", e.target.value)}
          />
        </ECPGrid>
      </ECPGrid>
    </ECPGrid>

    {/* Right Column: Matched Information Cards */}
    <ECPGrid  size={6}>
      <ECPGrid container spacing={1}>
        {/* Information paired to Initial Databases */}
        <ECPGrid size={12}>
          <ECPBox style={{ minHeight: "40px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <ECPTypography variant="subtitle2" style={{ fontWeight: "bold", lineHeight: 2.4 }}>
              Initial Databases
            </ECPTypography>
            <ECPTypography variant="body2" style={{ lineHeight: 2.4 }}>
              Optionally provide a comma separated list of databases to create:
            </ECPTypography>
            <ECPTypography variant="body2" style={{ color: "gray", marginTop: "0.2rem", lineHeight: 2.4 }}>
              database1, database2, database3
            </ECPTypography>
          </ECPBox>
        </ECPGrid>

        {/* Information paired to User / Password / Host group */}
        <ECPGrid size={12}>
          <ECPBox style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <ECPTypography variant="subtitle2" style={{ fontWeight: "bold", lineHeight: 2.4 }}>
              Initial Admin User
            </ECPTypography>
            <ECPTypography variant="body2" style={{ lineHeight: 2.4 }}>
              Create an optional initial user. This user will have access to all databases you create.
            </ECPTypography>
            <ECPBox style={{ paddingLeft: "0.5rem" }}>
              <ECPTypography variant="body2" style={{ lineHeight: 1.5 }}>
                • <strong>Username</strong> (required)
              </ECPTypography>
              <ECPTypography variant="body2" style={{ lineHeight: 1.5 }}>
                • <strong>Password</strong> (required)
              </ECPTypography>
              <ECPTypography variant="body2" style={{ lineHeight: 1.5 }}>
                • <strong>Allowed Host</strong> (optional) Allow the user to connect from this host only. If not provided this user will be allowed to connect from anywhere.
              </ECPTypography>
            </ECPBox>
          </ECPBox>
        </ECPGrid>
      </ECPGrid>
    </ECPGrid>
  </ECPGrid>
</ECPBox>
  );
}

// ─── ADVANCED TAB ───────────────────────────────────────────────────────────
function AdvancedTab({ values, options, onChange }: any) {
  const sourceOptions = [
    { label: "None", value: "none" },
    { label: "Backup", value: "backup" },
    { label: "Replica", value: "replica" },
  ];

  return (
    <ECPBox style={{ padding: "1rem" }}>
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
            textFieldProps={{
              fullWidth: true,
              sx: {
                "& .MuiAutocomplete-inputRoot": {
                  minHeight: "40px",
                  padding: "4px 12px",
                },
              },
            }}
            renderOption={(props: any, option: any) => (
              <li {...props} title={option?.label || ""}>
                <ECPBox className="datastore-option">
                  <ECPTypography variant="body2">{option?.label}</ECPTypography>
                </ECPBox>
              </li>
            )}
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
            textFieldProps={{
              fullWidth: true,
              sx: {
                "& .MuiAutocomplete-inputRoot": {
                  minHeight: "40px",
                  padding: "4px 12px",
                },
              },
            }}
            renderOption={(props: any, option: any) => (
              <li {...props} title={option?.label || ""}>
                <ECPBox className="datastore-option">
                  <ECPTypography variant="body2">{option?.label}</ECPTypography>
                </ECPBox>
              </li>
            )}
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
              options={options.backupOptions || []}
              value={values.backupName}
              onChange={(_e: any, val: any) => onChange("backupName", val)}
              textFieldProps={{
                fullWidth: true,
                sx: {
                  "& .MuiAutocomplete-inputRoot": {
                    minHeight: "40px",
                    padding: "4px 12px",
                  },
                },
              }}
              renderOption={(props: any, option: any) => (
                <li {...props} title={option?.label || ""}>
                  <ECPBox className="datastore-option">
                    <ECPTypography variant="body2">{option?.label}</ECPTypography>
                  </ECPBox>
                </li>
              )}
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
                textFieldProps={{
                  fullWidth: true,
                  sx: {
                    "& .MuiAutocomplete-inputRoot": {
                      minHeight: "40px",
                      padding: "4px 12px",
                    },
                  },
                }}
                renderOption={(props: any, option: any) => (
                  <li {...props} title={option?.label || ""}>
                    <ECPBox className="datastore-option">
                      <ECPTypography variant="body2">{option?.label}</ECPTypography>
                    </ECPBox>
                  </li>
                )}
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
            Optionally choose to create this database using a previous
            backup, or as a replica of another database instance.
          </ECPTypography>
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────
export default function DbInstancesList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ----- Selectors -----
  const instanceList = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.instanceList?.data
  );
  const instanceListStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.instanceListStatus
  );
  const createInstanceStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.createInstanceStatus
  );
  const deleteInstanceStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.deleteInstanceStatus
  );

  const availabilityZonesList = useSelector(
    (state: RootState) => state.availabilityZonesReducer?.items
  );
  const availabilityZonesStatus = useSelector(
    (state: RootState) => state.availabilityZonesReducer?.status
  );

  const volumeTypeList = useSelector(
    (state: RootState) => state.launchInstanceReducer?.volumeTypes
  );
  const volumeTypeListStatus = useSelector(
    (state: RootState) => state.launchInstanceReducer?.volumeTypesStatus
  );

  const flavorList = useSelector(
    (state: RootState) => state.flavorReducer?.items
  );
  const flavorListStatus = useSelector(
    (state: RootState) => state.flavorReducer?.status
  );

  const networkList = useSelector(
    (state: RootState) => state.launchInstanceReducer?.networkItems
  );
  const networkListStatus = useSelector(
    (state: RootState) => state.launchInstanceReducer?.networkItemsStatus
  );

  const localitiesList = useSelector(
    (state: RootState) =>
      state.datastoreReducer?.items?.localities ||
      state.dataStoreReducer?.items?.localities ||
      []
  );
  const localitiesStatus = useSelector(
    (state: RootState) =>
      state.datastoreReducer?.status?.localitiesStatus ||
      state.dataStoreReducer?.status?.localitiesStatus
  );

  const datastoreList = useSelector(
    (state: RootState) =>
      state.datastoreReducer?.items?.datastoreList ||
      state.dataStoreReducer?.items?.datastoreList
  );
  const datastoreListStatus = useSelector(
    (state: RootState) =>
      state.datastoreReducer?.status?.datastoreListStatus ||
      state.dataStoreReducer?.status?.datastoreListStatus
  );

  const configGroupResponse = useSelector(
    (state: RootState) => state.configGroupReducer?.items
  );
  const configGroupList = configGroupResponse?.data;
  const configGroupListStatus = useSelector(
    (state: RootState) => state.configGroupReducer?.listStatus
  );

  // NEW: per-instance "available to attach" config groups, fed by
  // fetchDbInstanceAvailableConfigGroups(item.id) — this is what the
  // Attach Configuration Group modal should show, NOT the full configGroupList.
  // ⚠️ Verify these two paths against the actual db-instance-slice.ts shape —
  // I don't have that file, so this assumes the same items/status convention
  // used everywhere else in this component.
  const availableConfigGroupsResponse = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.availableConfigGroups
  );
  const availableConfigGroupsList =
    availableConfigGroupsResponse?.data ||
    (Array.isArray(availableConfigGroupsResponse) ? availableConfigGroupsResponse : []);
  const availableConfigGroupsStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.availableConfigGroupsStatus
  );

  const backupListResponse = useSelector(
    (state: RootState) => state.dbBackupReducer?.items?.backupList
  );
  const backupList =
    backupListResponse?.data ||
    (Array.isArray(backupListResponse) ? backupListResponse : null);
  const backupListStatus = useSelector(
    (state: RootState) => state.dbBackupReducer?.status?.backupListStatus
  );

  const promoteReplicaDetailsResponse = useSelector(
    (state: RootState) => state.dbInstanceReducer?.items?.promoteReplicaDetails
  );
  const promoteReplicaDetails = promoteReplicaDetailsResponse?.data;
  const promoteReplicaDetailsStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.promoteReplicaDetailsStatus
  );
  const promoteReplicaToSourceStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.promoteReplicaToSourceStatus
  );
  const detachReplicaStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.detachReplicaStatus
  );
  const ejectReplicaSourceStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.ejectReplicaSourceStatus
  );
  const updateInstanceStatus = useSelector(
    (state: RootState) => state.dbInstanceReducer?.status?.updateInstanceStatus
  );

  const loadingStatus =
    instanceListStatus === "loading" ||
    createInstanceStatus === "loading" ||
    deleteInstanceStatus === "loading" ||
    availabilityZonesStatus === "loading" ||
    volumeTypeListStatus === "loading" ||
    flavorListStatus === "loading" ||
    networkListStatus === "loading" ||
    localitiesStatus === "loading" ||
    promoteReplicaDetailsStatus === "loading" ||
    promoteReplicaToSourceStatus === "loading" ||
    detachReplicaStatus === "loading" ||
    ejectReplicaSourceStatus === "loading" ||
    updateInstanceStatus === "loading";

  // ----- Table state -----
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);

  // ----- Dialog state -----
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmText, setConfirmText] = useState<string>("");

  // ----- Create form state -----
  const [expand, setExpand] = useState<boolean>(false);
  const [infoValues, setInfoValues] = useState<any>({
    availabilityZone: "",
    name: "",
    volumeSize: 0,
    volumeType: "",
    datastore: "",
    flavour: "",
    locality: "",
  });
  const [allocatedNetworks, setAllocatedNetworks] = useState<any[]>([]);
  const [initDbValues, setInitDbValues] = useState<any>({
    initialDatabases: "",
    adminUser: "",
    adminPassword: "",
    allowedHost: "",
  });
  const [advancedValues, setAdvancedValues] = useState<any>({
    configurationGroup: null,
    sourceType: null,
    backupName: null,
  });

  // ----- Create form tab state -----
  const [activeFormTab, setActiveFormTab] = useState<string>("information");

  const handleFormTabChange = (_: React.SyntheticEvent, value: string) => {
    setActiveFormTab(value);
  };

  // ----- Networking tab pagination state -----
  const [networkPageNumber, setNetworkPageNumber] = useState<number>(1);
  const [networkRowsPerPage, setNetworkRowsPerPage] = useState<number>(5);
  const [networkActiveFilters, setNetworkActiveFilters] = useState<any[]>([]);
  const [networkFilteredData, setNetworkFilteredData] = useState<any[]>([]);
  const [pagedAvailableNetworks, setPagedAvailableNetworks] = useState<any[]>([]);

  // ----- Options (mapped from shared compute/storage reducers) -----
  const availabilityZoneItems =
    availabilityZonesList?.data || availabilityZonesList || [];
  const availabilityZoneOptions =
    availabilityZoneItems.map((az: any) => ({ label: az.name, value: az.name })) ?? [];

  const volumeTypeItems = volumeTypeList?.data || volumeTypeList || [];
  const volumeTypeOptions =
    volumeTypeItems.map((vt: any) => ({ label: vt.name, value: vt.id })) ?? [];

  const flavorItems = flavorList?.data || flavorList || [];
  const flavourOptions =
    flavorItems.map((fl: any) => ({
      label: fl.name,
      value: fl.id,
      id: fl.id,
      name: fl.name,
      vcpus: fl.vcpus,
      disk: fl.disk,
      ephemeral: fl.ephemeral,
      ram: fl.ram,
    })) ?? [];

  const selectedFlavorDetails = flavourOptions?.find(
    (flavor) => flavor?.id === infoValues.flavour
  );

  const localityOptions = [
    { label: "Affinity", value: "affinity" },
    { label: "Anti-Affinity", value: "anti-affinity" },
  ];

  const networkItems = networkList?.data || networkList || [];
  const allNetworks = networkItems.map((net: any) => ({
    ...net,
    subnet_name: net.subnet_name ?? net.subnets_associated ?? "-",
    shared:
      net.shared === "Yes" || net.shared === true || net.shared === "True",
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

  const datastoreOptions =
    rawDatastores.flatMap((ds: any) => {
      const versions = ds.versions || ds.datastore_versions || [];
      if (!Array.isArray(versions) || versions.length === 0) {
        return [{
          label: ds.name || ds.type || "Datastore",
          value: ds.id || ds.type,
          datastore_id: ds.id || ds.type,
          datastore_version_id: ds.version_id || ds.default_version || ds.id,
        }];
      }
      return versions.map((version: any) => ({
        label: `${ds.name || ds.type || ''} ${version.name || version.version || ''}`.trim(),
        value: version.id || version.datastore_version_id,
        datastore_id: ds.id ?? ds.type,
        datastore_version_id: version.id ?? version.datastore_version_id,
      }));
    }) ?? [];

  const configGroupOptions =
    configGroupList?.map((cg: any) => ({
      label: cg.configuration_group_name ?? cg.name,
      value: cg.id,
    })) ?? [];

  // NEW: options built from the per-instance available-config-groups list,
  // used ONLY by the Attach Configuration Group modal.
  const availableConfigGroupOptions =
    availableConfigGroupsList?.map((cg: any) => ({
      label: cg.configuration_group_name ?? cg.name,
      value: cg.id,
    })) ?? [];

  const backupOptions =
    backupList?.map((bk: any) => ({
      label: bk.name ?? bk.backup_name,
      value: bk.id,
    })) ?? [];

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

  // ----- Networking tab: filter + paginate available networks -----
  useEffect(() => {
    const filtered = applyClientSideFilters(availableNetworks, networkActiveFilters);
    setNetworkFilteredData(filtered);
    const paginated = applyPagination(filtered, networkPageNumber, networkRowsPerPage);
    setPagedAvailableNetworks(paginated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [networkList, allocatedNetworks, networkActiveFilters, networkPageNumber, networkRowsPerPage]);

  // Refresh available networks
  const handleRefreshNetworks = () => {
    dispatch(fetchLaunchInstanceNetworkList({ refresh: true }));
  };

  // Search/filter for the Available Networks table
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

  // Sorting and pagination for the Available Networks table
  const handleNetworkSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setNetworkRowsPerPage(Number(rowsPerPage));
    setNetworkPageNumber(Number(pageNumber));
    if (orderBy || networkActiveFilters.length > 0) {
      const sorted = sortTableData(availableNetworks, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      setPagedAvailableNetworks(sorted.slice(start, end));
      setNetworkFilteredData(sorted);
    }
  };

  // ----- Dialog handlers -----
  const handleDialogeModalOpen = (type?: DialogType, ids?: string[]) => {
    if (!type) return;
    setOpenModal(true);
    setDialogType(type);
    if (ids) setSelectedIds(ids);
  };

  const handleDialogeModalClose = (type: string) => {
    setOpenModal(false);
    switch (type) {
      case "deleteSingle":
      case "deleteBulk":
        setDialogType("");
        setSelectedIds([]);
        setConfirmText("");
        break;
      default:
        setDialogType("");
        break;
    }
  };

  // action select used inside ECPSplitButtonV2 dropdown for each row
  const actionSelectType = [
    {
      id: "action1",
      label: "Delete",
      isDisabled: false,
      itemListColor: "#D81C35",
      onClick: () => {},
    },
  ];

  // ----- Navigation handler for link column -----
  const handleClickCellLink = (rowInfo: any, columnInfo: any) => {
    navigate(`${columnInfo.link}/${rowInfo.id}`, { state: { name: rowInfo?.instanceName } });
  };

  // ----- Replication Status helpers -----
  const getInstanceNameById = (id: string, list: any[]) => {
    const match = list?.find((inst: any) => inst?.id === id);
    return match?.instance_name || match?.name || id;
  };

  const handleNavigateToInstanceDetails = (id: string, name?: string) => {
    if (!id) return;
    navigate(`/database/instance-lists/${id}`, { state: { name } });
  };

  const replicationLinkSx = {
    color: "#0081A7",
    cursor: "pointer",
    fontWeight: 500,
    "&:hover": { textDecoration: "underline" },
  };

  const renderReplicationStatus = (item: any, list: any[]) => {
    const replicaIds: string[] = Array.isArray(item?.replica_instance_ids)
      ? item.replica_instance_ids.filter(Boolean)
      : [];
    const isPrimary = replicaIds.length > 0;
    const replicationInstanceId = item?.replication_instance_id;

    if (!isPrimary && !replicationInstanceId) {
      return "-";
    }

    if (isPrimary) {
      return (
        <ECPTypography component="span" sx={{ fontSize: "14px" }}>
          Primary, has replicas:{" "}
          {replicaIds.map((id: string, idx: number) => {
            const name = getInstanceNameById(id, list);
            return (
              <ECPTypography
                key={id}
                component="span"
                sx={replicationLinkSx}
                onClick={() => handleNavigateToInstanceDetails(id, name)}
              >
                {name}
                {idx < replicaIds.length - 1 ? ", " : ""}
              </ECPTypography>
            );
          })}
        </ECPTypography>
      );
    }

    const primaryName = getInstanceNameById(replicationInstanceId, list);
    return (
      <ECPTypography component="span" sx={{ fontSize: "14px" }}>
        Replica of{" "}
        <ECPTypography
          component="span"
          sx={replicationLinkSx}
          onClick={() => handleNavigateToInstanceDetails(replicationInstanceId, primaryName)}
        >
          {primaryName}
        </ECPTypography>
      </ECPTypography>
    );
  };

  // ----- Columns (with link column) -----
  const columns: any[] = [
    {
      id: "instanceName",
      type: "link",
      disablePadding: true,
      label: "Instance Name",
      isLink: true,
      link: "/database/instance-lists",
    },
    { id: "dataStore", type: "text", disablePadding: false, label: "Data Store" },
    { id: "dataStoreVersion", type: "text", disablePadding: false, label: "Data Store Version" },
    { id: "host", type: "text", disablePadding: false, label: "Host" },
    { id: "size", type: "text", disablePadding: false, label: "Size" },
    { id: "replicationStatus", type: "text", disablePadding: false, label: "Replication Status" },
    { id: "volumeSize", type: "text", disablePadding: false, label: "Volume Size" },
    { id: "status", type: "text", disablePadding: false, label: "Status" },
    { id: "operatingStatus", type: "text", disablePadding: false, label: "Operating Status" },
    {
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      disablePadding: false,
      textalign: "center",
    },
  ];

  // ----- Alert -----
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: "",
    type: null,
  });

  const showAlert = useCallback(
    (message: string, type: AlertType) => {
      setAlert({ message, type });
    },
    [alert]
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (!loadingStatus && alert.message) {
      if (alert.type === "success") {
        timer = setTimeout(() => setAlert({ message: "", type: null }), 5000);
      } else if (alert.type === "error") {
        timer = setTimeout(() => setAlert({ message: "", type: null }), 60000);
      }
    }
    return () => clearTimeout(timer);
  }, [loadingStatus, alert.message]);

  // ----- Fetch create-form dropdown data on accordion open (reuse shared MFE reducers) -----
  useEffect(() => {
    if (expand) {
      if (availabilityZonesStatus === "idle") {
        dispatch(fetchAvailabilityZones({ refresh: false }));
      }
      if (volumeTypeListStatus === "idle") {
        dispatch(fetchLaunchInstanceVolumeType({ refresh: false }));
      }
      if (flavorListStatus === "idle") {
        dispatch(fetchFlavorList({ refresh: false }));
      }
      if (networkListStatus === "idle") {
        dispatch(fetchLaunchInstanceNetworkList({ refresh: false }));
      }
      if (datastoreListStatus === "idle") {
        dispatch(fetchDatastoreList());
      }
      if (configGroupListStatus === "idle") {
        dispatch(fetchConfigGroupList({ refresh: false }));
      }
      if (backupListStatus === "idle") {
        dispatch(fetchBackupList({ refresh: false }));
      }
    }
  }, [
    expand,
    availabilityZonesStatus,
    volumeTypeListStatus,
    flavorListStatus,
    networkListStatus,
    localitiesStatus,
    datastoreListStatus,
    configGroupListStatus,
    backupListStatus,
    dispatch,
  ]);

  // request params for refresh
  const requestParam = {
    refresh: true,
  };

  // ----- Modal state -----
  const [selectedInstanceRow, setSelectedInstanceRow] = useState<any>(null);
  const [modalOpenState, setModalOpenState] = useState<{
    resizeVolume: boolean;
    resizeInstance: boolean;
    attachConfig: boolean;
    backupDatabase: boolean;
    restartInstance: boolean;
    detachConfig: boolean;
    updateInstance: boolean;
    promoteReplica: boolean;
  }>({
    resizeVolume: false,
    resizeInstance: false,
    attachConfig: false,
    backupDatabase: false,
    restartInstance: false,
    detachConfig: false,
    updateInstance: false,
    promoteReplica: false,
  });

  const [modalActionLoading, setModalActionLoading] = useState<boolean>(false);

  // Handle Resize Volume
  const handleConfirmResizeVolume = async (payload: { new_size: number }) => {
    if (!selectedInstanceRow?.id) return;
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(
        resizeDbVolume({ instanceId: selectedInstanceRow.id, new_size: payload.new_size })
      );
      if (res?.error) throw res.payload || res.error;
      showAlert("Database Volume resized successfully", "success");
      setModalOpenState((prev) => ({ ...prev, resizeVolume: false }));
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to resize volume", "error");
    } finally {
      setModalActionLoading(false);
    }
  };

  // Handle Resize Instance Flavor
  const handleConfirmResizeInstance = async (flavorId: string) => {
    if (!selectedInstanceRow?.id) return;
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(
        resizeDbInstance({ instanceId: selectedInstanceRow.id, flavor_id: flavorId })
      );
      if (res?.error) throw res.payload || res.error;
      showAlert("Database Instance flavor resized successfully", "success");
      setModalOpenState((prev) => ({ ...prev, resizeInstance: false }));
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to resize instance flavor", "error");
    } finally {
      setModalActionLoading(false);
    }
  };

  // Handle Attach Configuration Group
 // Handle Attach Configuration Group
const handleConfirmAttachConfig = async (configGroupId: string) => {
  if (!selectedInstanceRow?.id) return;
  setModalActionLoading(true);
  try {
    const res: any = await dispatch(
      attachDbConfiguration({
        instanceId: selectedInstanceRow.id,
        configuration_id: configGroupId,
      })
    );
    if (res?.error) throw res.payload || res.error;
    showAlert("Configuration Group attached successfully. Reboot instance for changes to take effect.", "success");
    setModalOpenState((prev) => ({ ...prev, attachConfig: false }));
    handleRefresh();
  } catch (err: any) {
    showAlert(typeof err === "string" ? err : err?.message || "Failed to attach configuration group", "error");
  } finally {
    setModalActionLoading(false);
  }
};

  // Handle Detach Configuration Group
  const handleConfirmDetachConfig = async () => {
    if (!selectedInstanceRow?.id) return;
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(detachDbConfiguration(selectedInstanceRow.id));
      if (res?.error) throw res.payload || res.error;
      showAlert("Configuration Group detached successfully", "success");
      setModalOpenState((prev) => ({ ...prev, detachConfig: false }));
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to detach configuration group", "error");
    } finally {
      setModalActionLoading(false);
    }
  };

  // Handle Restart Instance
  const handleConfirmRestartInstance = async () => {
    if (!selectedInstanceRow?.id) return;
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(restartDbInstance(selectedInstanceRow.id));
      if (res?.error) throw res.payload || res.error;
      showAlert("Database Instance restart initiated", "success");
      setModalOpenState((prev) => ({ ...prev, restartInstance: false }));
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to restart instance", "error");
    } finally {
      setModalActionLoading(false);
    }
  };

  // Handle Create Backup
  const handleConfirmCreateBackup = async (payload: any) => {
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(
        createDbInstanceBackup({
          instanceId: payload.instanceId,
          name: payload.name,
          description: payload.description,
          parent_id: payload.parentBackupId,
          swift_container_name: payload.swift_container_name,
        })
      );
      if (res?.error) throw res.payload || res.error;
      showAlert("Database Backup created successfully", "success");
      setModalOpenState((prev) => ({ ...prev, backupDatabase: false }));
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to create database backup", "error");
    } finally {
      setModalActionLoading(false);
    }
  };

  // Handle Update Instance
  const handleConfirmUpdateInstance = async (payload: { name: string; allowed_cidrs: string[] }) => {
    if (!selectedInstanceRow?.id) return;
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(
        updateInstance({
          instance_id: selectedInstanceRow.id,
          name: payload.name,
          allowed_cidrs: payload.allowed_cidrs,
        })
      );
      if (res?.error) throw res.payload || res.error;
      showAlert("Instance updated successfully", "success");
      setModalOpenState((prev) => ({ ...prev, updateInstance: false }));
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to update instance", "error");
    } finally {
      setModalActionLoading(false);
      dispatch(resetInstancePageStatus());
    }
  };

  // Handle Promote Replica To Source
  const handleConfirmPromoteReplica = async () => {
    if (!selectedInstanceRow?.id) return;
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(promoteReplicaToSource(selectedInstanceRow.id));
      if (res?.error) throw res.payload || res.error;
      showAlert("Replica promoted to source successfully", "success");
      setModalOpenState((prev) => ({ ...prev, promoteReplica: false }));
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to promote replica", "error");
    } finally {
      setModalActionLoading(false);
      dispatch(resetInstancePageStatus());
    }
  };

  // Handle Detach Replica
  const handleDetachReplica = async (instanceId: string) => {
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(detachReplica(instanceId));
      if (res?.error) throw res.payload || res.error;
      showAlert("Replica detached successfully", "success");
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to detach replica", "error");
    } finally {
      setModalActionLoading(false);
      dispatch(resetInstancePageStatus());
    }
  };

  // Handle Eject Replica Source
  const handleEjectReplicaSource = async (instanceId: string) => {
    setModalActionLoading(true);
    try {
      const res: any = await dispatch(ejectReplicaSource(instanceId));
      if (res?.error) throw res.payload || res.error;
      showAlert("Replica source ejected successfully", "success");
      handleRefresh();
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to eject replica source", "error");
    } finally {
      setModalActionLoading(false);
      dispatch(resetInstancePageStatus());
    }
  };

  // Handle Open Promote Replica Modal
  const handleOpenPromoteReplicaModal = async (item: any) => {
    setSelectedInstanceRow(item);
    try {
      await dispatch(getPromoteReplicaDetails(item.id));
      setModalOpenState((prev) => ({ ...prev, promoteReplica: true }));
    } catch (err: any) {
      showAlert(typeof err === "string" ? err : err?.message || "Failed to fetch promote replica details", "error");
    }
  };

  // Fetch DB instance list
  const getInstanceList = async () => {
    try {
      if (instanceListStatus === "idle") {
        dispatch(fetchDbInstanceList({ refresh: false }));
      } else if (instanceListStatus === "succeeded" && instanceList) {
        const formattedRows = instanceList?.map((item: any) => {
          // Determine replication status for conditional actions
          const replicaIds: string[] = Array.isArray(item?.replica_instance_ids)
            ? item.replica_instance_ids.filter(Boolean)
            : [];
          const isPrimary = replicaIds.length > 0;
          const isReplica = !!item?.replication_instance_id;
          
          // Build conditional actions
          const conditionalActions = [];
          
          // Add Update Instance - visible for all instances
          conditionalActions.push({
            id: "updateInstance",
            label: "Update Instance",
            isDisabled: false,
            onClick: () => {
              setSelectedInstanceRow(item);
              setModalOpenState((prev) => ({ ...prev, updateInstance: true }));
            },
          });
          
          // Add replica-specific actions
          if (isReplica) {
            // Normal replica - show Promote and Detach
            conditionalActions.push({
              id: "promoteReplica",
              label: "Promote to Replica Source",
              isDisabled: false,
              onClick: () => handleOpenPromoteReplicaModal(item),
            });
            conditionalActions.push({
              id: "detachReplica",
              label: "Detach Replica",
              isDisabled: false,
              onClick: () => handleDetachReplica(item.id),
            });
          } else if (isPrimary) {
            // Primary replica - show Eject Replica Source
            conditionalActions.push({
              id: "ejectReplicaSource",
              label: "Eject Replica Source",
              isDisabled: false,
              onClick: () => handleEjectReplicaSource(item.id),
            });
          }
          
          return {
            id: item?.id,
            instanceName: item?.instance_name,
            dataStore: item?.datastore,
            dataStoreVersion: item?.datastore_version,
            host: item?.host,
            size: item?.size,
            replicationStatus: renderReplicationStatus(item, instanceList),
            volumeSize: item?.volume_size,
            status: item?.status,
            operatingStatus: item?.operating_status || item?.operatingStatus || "HEALTHY",
            actionButton: (
              <ECPSplitButtonV2
                label="Create Backup"
                actions={[
                  ...conditionalActions,
                  {
                    id: "resizeVolume",
                    label: "Resize Volume",
                    isDisabled: false,
                    onClick: () => {
                      setSelectedInstanceRow(item);
                      setModalOpenState((prev) => ({ ...prev, resizeVolume: true }));
                    },
                  },
                  {
                    id: "resizeInstance",
                    label: "Resize Instance",
                    isDisabled: false,
                    onClick: () => {
                      setSelectedInstanceRow(item);
                      setModalOpenState((prev) => ({ ...prev, resizeInstance: true }));
                    },
                  },
                  {
                    id: "attachConfig",
                    label: item?.configuration_group_id ? "Detach Configuration Group" : "Attach Configuration Group",
                    isDisabled: false,
                    onClick: () => {
                      setSelectedInstanceRow(item);
                      if (item?.configuration_group_id) {
                        setModalOpenState((prev) => ({ ...prev, detachConfig: true }));
                      } else {
                        dispatch(fetchDbInstanceAvailableConfigGroups(item.id));
                        setModalOpenState((prev) => ({ ...prev, attachConfig: true }));
                      }
                    },
                  },
                  {
                    id: "restart",
                    label: "Restart Instance",
                    isDisabled: false,
                    onClick: () => {
                      setSelectedInstanceRow(item);
                      setModalOpenState((prev) => ({ ...prev, restartInstance: true }));
                    },
                  },
                  {
                    id: "manageRoot",
                    label: "Manage Root Access",
                    isDisabled: false,
                    onClick: () => {
                      navigate(`/database/instances/root-access/${item.id}`, { state: { name: item.instance_name } });
                    },
                  },
                  {
                    id: "delete",
                    label: "Delete Instance",
                    isDisabled: false,
                    itemListColor: "#D81C35",
                    onClick: () => handleDialogeModalOpen("deleteSingle", [item?.id]),
                  },
                ]}
                labelColor="black"
                onMainBtnClick={() => {
                  setSelectedInstanceRow(item);
                  if (backupListStatus === "idle") {
                    dispatch(fetchBackupList({ refresh: false }));
                  }
                  setModalOpenState((prev) => ({ ...prev, backupDatabase: true }));
                }}
              />
            ),
          };
        });
        setAllTableData(formattedRows);
        const start = (Number(pageNumber) - 1) * Number(rowsPerPage);
        const end = Number(start) + Number(rowsPerPage);
        setTableData(formattedRows?.slice(start, end));
      }
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to fetch DB Instances List",
        "error"
      );
    }
  };

  useEffect(() => {
    getInstanceList();
  }, [instanceListStatus, instanceList, dispatch]);

  // Pagination
  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    setTableData(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  // Sorting and Pagination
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
      setTableData(paginated);
      return setAllTableData(sorted);
    }
  };

  // Client search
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

  // Filtering
  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    if (filtered.length <= rowsPerPage) {
      setTableData(filtered);
      setPageNumber(1);
    } else {
      setTableData(paginated);
    }
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  // Refresh
  const handleRefresh = async () => {
    try {
      await dispatch(fetchDbInstanceList(requestParam));
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to refresh",
        "error"
      );
    }
  };

  // ----- Create form field handlers -----
  const handleInfoChange = (field: string, val: any) => {
    setInfoValues((prev: any) => ({ ...prev, [field]: val }));
  };

  const handleInitDbChange = (field: string, val: any) => {
    setInitDbValues((prev: any) => ({ ...prev, [field]: val }));
  };

  const handleAdvancedChange = (field: string, val: any) => {
    setAdvancedValues((prev: any) => ({ ...prev, [field]: val }));
  };

  const handleAllocateNetwork = (network: any) => {
    setAllocatedNetworks((prev) => [...prev, network]);
    setNetworkPageNumber(1);
  };

  const handleDeallocateNetwork = (network: any) => {
    setAllocatedNetworks((prev) => prev.filter((n) => n.id !== network.id));
    setNetworkPageNumber(1);
  };

  const [dbAccessValues, setDbAccessValues] = useState<any>({
    isPublic: false,
    allowedCidrs: "0.0.0.0/0",
  });

  const handleDbAccessChange = (field: string, value: any) => {
    setDbAccessValues((prev: any) => ({ ...prev, [field]: value }));
  };

  const resetCreateForm = () => {
    setInfoValues({
      availabilityZone: "",
      name: "",
      volumeSize: 10,
      volumeType: "",
      datastore: "",
      flavour: "",
      locality: "",
    });
    setAllocatedNetworks([]);
    setDbAccessValues({
      isPublic: false,
      allowedCidrs: "0.0.0.0/0",
    });
    setInitDbValues({
      initialDatabases: "",
      adminUser: "",
      adminPassword: "",
      allowedHost: "%",
    });
    setAdvancedValues({
      configurationGroup: null,
      sourceType: null,
      backupName: null,
      masterInstance: null,
    });
    setNetworkPageNumber(1);
    setNetworkActiveFilters([]);
    setActiveFormTab("information");
  };

  const handleCancelCreate = () => {
    resetCreateForm();
    setExpand(false);
  };

  // ----- Robust datastore resolution -----
  const resolveDatastore = (selected: any) => {
    if (selected == null || selected === "") return null;

    const selectedId =
      typeof selected === "object" ? selected.value ?? selected.id : selected;

    let match = datastoreOptions.find((ds: any) => ds.value === selectedId);

    if (!match) {
      match = datastoreOptions.find(
        (ds: any) => String(ds.value) === String(selectedId)
      );
    }

    if (match) {
      return {
        datastore_id: match.datastore_id,
        datastore_version_id: match.datastore_version_id,
      };
    }

    if (datastoreList) {
      for (const ds of datastoreList) {
        const version = ds.versions?.find(
          (v: any) => v.id === selectedId || String(v.id) === String(selectedId)
        );
        if (version) {
          return {
            datastore_id: ds.id ?? ds.type,
            datastore_version_id: version.id ?? version.datastore_version_id,
          };
        }
      }
    }

    return null;
  };

  // create DB instance - gathers values across all 5 tabs into a single payload
  const handleCreate = async () => {
    if (!infoValues.name) {
      showAlert("Instance Name is required", "error");
      return;
    }

    const selectedSourceType = advancedValues.sourceType?.value || "none";
    const isReplica = selectedSourceType === "instance" || selectedSourceType === "replica";
    const isBackup = selectedSourceType === "backup";

    if (isReplica) {
      if (!advancedValues.masterInstance?.value) {
        showAlert("Master Instance is required for replica", "error");
        return;
      }
    } else {
      if (!infoValues.datastore) {
        showAlert("Datastore & Version is required", "error");
        return;
      }
      if (!infoValues.flavour) {
        showAlert("Flavor is required", "error");
        return;
      }
    }

    if (allocatedNetworks.length === 0) {
      showAlert("Please allocate at least one network", "error");
      return;
    }

    const allowedCidrsArray = dbAccessValues.allowedCidrs
      ? dbAccessValues.allowedCidrs.split(",").map((c: string) => c.trim()).filter(Boolean)
      : ["0.0.0.0/0"];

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
        configuration_id: advancedValues.configurationGroup?.value || null,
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
      const resolvedDatastore = resolveDatastore(infoValues.datastore);
      payload = {
        instance_name: infoValues.name,
        flavor_id: infoValues.flavour || "",
        datastore_id: resolvedDatastore?.datastore_id || null,
        datastore_version_id: resolvedDatastore?.datastore_version_id || null,
        volume_size: Number(infoValues.volumeSize) || 10,
        volume_type: infoValues.volumeType || null,
        availability_zone: infoValues.availabilityZone || "zone1",
        network_id: allocatedNetworks[0]?.id || "",
        locality: infoValues.locality || null,
        configuration_id: advancedValues.configurationGroup?.value || null,
        is_public: !!dbAccessValues.isPublic,
        allowed_cidrs: allowedCidrsArray.length > 0 ? allowedCidrsArray : ["0.0.0.0/0"],
        source_type: "backup",
        master_instance_id: null,
        replica_count: 1,
        backup_id: advancedValues.backupName?.value || null,
        databases: [],
        initial_user: null,
      };
    } else {
      const resolvedDatastore = resolveDatastore(infoValues.datastore);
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
        datastore_id: resolvedDatastore?.datastore_id || null,
        datastore_version_id: resolvedDatastore?.datastore_version_id || null,
        volume_size: Number(infoValues.volumeSize) || 10,
        volume_type: infoValues.volumeType || null,
        availability_zone: infoValues.availabilityZone || "zone1",
        network_id: allocatedNetworks[0]?.id || "",
        locality: infoValues.locality || null,
        configuration_id: advancedValues.configurationGroup?.value || null,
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
      const response: any = await dispatch(createDbInstance(payload as any));
      const resPayload = response?.payload || response;
      if (
        response?.error ||
        createDbInstance.rejected.match(response) ||
        resPayload?.error ||
        (resPayload?.status?.code && resPayload?.status?.code >= 400)
      ) {
        throw resPayload || response?.error;
      }
      showAlert("DB Instance created successfully", "success");
      resetCreateForm();
      setExpand(false);
      handleRefresh();
    } catch (err: any) {
      showAlert(parseTroveError(err, "Unable to create DB Instance"), "error");
    } finally {
      dispatch(resetInstancePageStatus());
    }
  };

  // multi delete — normalize selected rows to plain id strings before opening the dialog
  const doDelete = (selectedRows: any[]) => {
    const ids = (selectedRows || []).map((row: any) =>
      typeof row === "object" && row !== null ? row.id : row
    );
    handleDialogeModalOpen("deleteBulk", ids);
  };

  // delete instance(s)
  const handleConfirmDelete = async () => {
    if (confirmText !== CONFIRM_KEYWORD) return;
    const isBulk = dialogType === "deleteBulk";

    const normalizedIds = (selectedIds || []).map((item: any) =>
      typeof item === "object" && item !== null ? item.id : item
    );

    try {
      const results = await Promise.allSettled(
        normalizedIds.map((id) => dispatch(deleteDbInstance(id)).unwrap())
      );

      const failedCount = results.filter((r) => r.status === "rejected").length;

      if (failedCount === 0) {
        showAlert(
          isBulk ? "DB Instances deleted successfully" : "DB Instance deleted successfully",
          "success"
        );
      } else if (failedCount === normalizedIds.length) {
        showAlert("Unable to delete DB Instance(s)", "error");
      } else {
        showAlert(
          `${normalizedIds.length - failedCount} of ${normalizedIds.length} instance(s) deleted; ${failedCount} failed`,
          "error"
        );
      }

      handleDialogeModalClose(isBulk ? "deleteBulk" : "deleteSingle");
      handleRefresh();
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.status?.message}`
          : "Unable to delete DB Instance",
        "error"
      );
    } finally {
      dispatch(resetInstancePageStatus());
    }
  };

  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  return (
    <>
      {/* breadcrumb */}
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/database/instance-lists"
          onNavigate={(path: string) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>
      {/* Alert */}
      {alert.message && (
        <ECPGrid size={5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            showCloseButton={false}
          />
        </ECPGrid>
      )}

      {/* Accordion - create DB instance form (5 tabs) */}
      <ECPGrid size={12}>
        <ECPAccordian
          expanded={expand}
          handleExpand={() => setExpand((prev) => !prev)}
          title="Create DB Instance"
          leftIcon="AddCircleOutline"
        >
          <ECPBox sx={{ padding: "10px 4px" }}>
            <ECPBox sx={{ display: "flex", flexDirection: "column", borderBottom: "1px solid #0000001f" }}>
              <ECPDynamicTabs
                value={activeFormTab}
                onChange={handleFormTabChange}
                variant="fullWidth"
                sx={{
                  "& .MuiTabs-indicator": {
                    backgroundColor: "#0081A7",
                  },
                }}
              >
                <ECPDynamicTab
                  sx={{ fontSize: "20px", "&.Mui-selected": { color: "#0081A7" } }}
                  value="information"
                  label="Information *"
                  className="tab-text"
                />
                <ECPDynamicTab
                  sx={{ fontSize: "20px", "&.Mui-selected": { color: "#0081A7" } }}
                  value="networking"
                  label="Networking *"
                  className="tab-text"
                />
                <ECPDynamicTab
                  sx={{ fontSize: "20px", "&.Mui-selected": { color: "#0081A7" } }}
                  value="databaseAccess"
                  label="Database Access"
                  className="tab-text"
                />
                <ECPDynamicTab
                  sx={{ fontSize: "20px", "&.Mui-selected": { color: "#0081A7" } }}
                  value="initializeDatabases"
                  label="Initialize Databases"
                  className="tab-text"
                />
                <ECPDynamicTab
                  sx={{ fontSize: "20px", "&.Mui-selected": { color: "#0081A7" } }}
                  value="advanced"
                  label="Advanced"
                  className="tab-text"
                />
              </ECPDynamicTabs>
            </ECPBox>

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
                disabled={
                  advancedValues.sourceType?.value === "backup" ||
                  advancedValues.sourceType?.value === "instance" ||
                  advancedValues.sourceType?.value === "replica"
                }
              />
            )}

            {activeFormTab === "advanced" && (
              <AdvancedTab
                values={advancedValues}
                options={{ configGroupOptions, backupOptions, masterInstanceOptions }}
                onChange={handleAdvancedChange}
              />
            )}

            <ECPBox
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
                marginTop: "20px",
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
                  "& .MuiSvgIcon-root": {
                    width: "1.25rem",
                    height: "1.25rem",
                  },
                }}
                label="CREATE"
              disabled={
    !infoValues.name ||
    !infoValues.datastore ||
    !infoValues.flavour ||
    allocatedNetworks.length === 0 ||
    createInstanceStatus === "loading"
  }
                onClick={handleCreate}
              />
              <ECPButton variant="outlined" label="CANCEL" onClick={handleCancelCreate} />
            </ECPBox>
          </ECPBox>
        </ECPAccordian>
      </ECPGrid>

      {/* Searching */}
      <ECPGrid size={12}>
        <ECPTableSearch
          columns={columns.filter(
            (col) => col.id !== "actionButton" && col.type !== "actionButton"
          )}
          data={tableData}
          label="Column"
          allowEmpty={false}
          onFilter={getSearchDetail}
        />
      </ECPGrid>

      {/* DB Instances Listing Table */}
      <ECPGrid size={12}>
        <ECPBackdrop open={loadingStatus} />
        <ECPTable
          columns={columns}
          rows={tableData}
          showRefreshButton
          showActionButton={true}
          doRefresh={handleRefresh}
          doDelete={doDelete}
          doPaginationAndSorting={handleSortingAndPagination}
          doClickCellLink={handleClickCellLink}
          pageNumber={pageNumber}
          perPage={rowsPerPage}
          totalItem={
            filteredData?.length > 0 ? filteredData?.length : instanceList?.length
          }
          rowsPerPageOptions={[5, 10, 20]}
          pageSize={Utils?.constants?.pageSize}
        />
      </ECPGrid>

      {/* Delete confirmation modal */}
      <ECPDialog
        open={
          (dialogType === "deleteSingle" || dialogType === "deleteBulk") && openModal
        }
        onClose={() => handleDialogeModalClose(dialogType)}
        title={dialogType === "deleteBulk" ? "Delete DB Instances" : "Delete DB Instance"}
        body={
          <ECPBox sx={{ padding: "10px 4px" }}>
            <ECPTypography sx={{ marginBottom: "12px" }}>
              {dialogType === "deleteBulk"
                ? `This will permanently delete ${selectedIds.length} DB instances. This action cannot be undone.`
                : "This will permanently delete this DB instance. This action cannot be undone."}
            </ECPTypography>
            <ECPTypography sx={{ marginBottom: "8px", fontSize: "13px", color: "#6B6B6B" }}>
              Type <b>{CONFIRM_KEYWORD}</b> to confirm.
            </ECPTypography>
            <ECPTextField
              variant="outlined"
              size="small"
              fullWidth
              value={confirmText}
              onChange={(event: any) => setConfirmText(event.target.value)}
            />
            <ECPBox
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <ECPButton
                variant="contained"
                sx={{ backgroundColor: "#D81C35" }}
                label="DELETE"
                disabled={
                  confirmText !== CONFIRM_KEYWORD || deleteInstanceStatus === "loading"
                }
                onClick={handleConfirmDelete}
              />
              <ECPButton
                variant="outlined"
                label="CANCEL"
                onClick={() => handleDialogeModalClose(dialogType)}
              />
            </ECPBox>
          </ECPBox>
        }
      >
      </ECPDialog>

      {/* Resize Database Volume Modal */}
      <ResizeVolumeModal
        open={modalOpenState.resizeVolume}
        onClose={() => setModalOpenState((prev) => ({ ...prev, resizeVolume: false }))}
        onConfirm={handleConfirmResizeVolume}
        currentSize={selectedInstanceRow?.volume_size || selectedInstanceRow?.volumeSize || 0}
        loading={modalActionLoading}
      />

      {/* Resize Database Instance Modal */}
      <ResizeInstanceModal
        open={modalOpenState.resizeInstance}
        onClose={() => setModalOpenState((prev) => ({ ...prev, resizeInstance: false }))}
        onConfirm={handleConfirmResizeInstance}
        oldFlavor={selectedInstanceRow?.size || selectedInstanceRow?.flavor || "m1.small"}
        flavorOptions={flavourOptions}
        loading={modalActionLoading}
      />

      {/* Attach Configuration Group Modal — now fed by the per-instance
          available-config-groups list instead of the full config group list */}
      <AttachConfigGroupModal
        open={modalOpenState.attachConfig}
        onClose={() => setModalOpenState((prev) => ({ ...prev, attachConfig: false }))}
        onConfirm={handleConfirmAttachConfig}
        configGroupOptions={availableConfigGroupOptions}
        loading={modalActionLoading || availableConfigGroupsStatus === "loading"}
      />

      {/* Backup Database Modal */}
      <BackupDatabaseModal
        open={modalOpenState.backupDatabase}
        onClose={() => setModalOpenState((prev) => ({ ...prev, backupDatabase: false }))}
        onConfirm={handleConfirmCreateBackup}
        instanceName={selectedInstanceRow?.instance_name || selectedInstanceRow?.instanceName || ""}
        instanceId={selectedInstanceRow?.id || ""}
        instanceOptions={instanceList?.map((i: any) => ({ label: i.instance_name, value: i.id })) || []}
        parentBackupOptions={backupOptions}
        loading={modalActionLoading}
      />

      {/* Restart Instance Dialog */}
      <ECPDialog
        open={modalOpenState.restartInstance}
        onClose={() => setModalOpenState((prev) => ({ ...prev, restartInstance: false }))}
        title="Restart Database Instance"
        body={
          <ECPBox sx={{ padding: "10px 4px" }}>
            <ECPTypography sx={{ marginBottom: "16px" }}>
              Are you sure you want to restart database instance <b>{selectedInstanceRow?.instance_name || selectedInstanceRow?.instanceName}</b>?
            </ECPTypography>
            <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "20px" }}>
              <ECPButton
                variant="contained"
                label="Restart Instance"
                disabled={modalActionLoading}
                onClick={handleConfirmRestartInstance}
                sx={{
              background: "#0081A7 ",
              color: "#f5f5f5",
              fontWeight: "500 ",
              fontSize: "0.8rem",
              padding: "4px 10px",
            }}
              />
              <ECPButton
                variant="outlined"
                label="Cancel"
                onClick={() => setModalOpenState((prev) => ({ ...prev, restartInstance: false }))}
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

      {/* Detach Configuration Group Dialog */}
      <ECPDialog
        open={modalOpenState.detachConfig}
        onClose={() => setModalOpenState((prev) => ({ ...prev, detachConfig: false }))}
        title="Detach Configuration Group"
        body={
          <ECPBox sx={{ padding: "10px 4px" }}>
            <ECPTypography sx={{ marginBottom: "16px" }}>
              Are you sure you want to detach the configuration group from <b>{selectedInstanceRow?.instance_name || selectedInstanceRow?.instanceName}</b>?
            </ECPTypography>
            <ECPBox sx={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "20px" }}>
              <ECPButton
                variant="contained"
                sx={{ backgroundColor: "#D81C35" }}
                label="Detach Configuration"
                disabled={modalActionLoading}
                onClick={handleConfirmDetachConfig}
              />
              <ECPButton
                variant="outlined"
                label="Cancel"
                onClick={() => setModalOpenState((prev) => ({ ...prev, detachConfig: false }))}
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

      {/* Update Instance Modal */}
      <UpdateInstanceModal
        open={modalOpenState.updateInstance}
        onClose={() => setModalOpenState((prev) => ({ ...prev, updateInstance: false }))}
        onConfirm={handleConfirmUpdateInstance}
        instanceName={selectedInstanceRow?.instance_name || selectedInstanceRow?.instanceName || ""}
        instanceId={selectedInstanceRow?.id || ""}
        allowedCidrs={selectedInstanceRow?.allowed_cidrs || ["0.0.0.0/0"]}
        loading={modalActionLoading}
      />

      {/* Promote Replica To Source Modal */}
      <PromoteReplicaModal
        open={modalOpenState.promoteReplica}
        onClose={() => setModalOpenState((prev) => ({ ...prev, promoteReplica: false }))}
        onConfirm={handleConfirmPromoteReplica}
        promoteDetails={promoteReplicaDetails}
        loading={modalActionLoading}
      />
    </>
  );
}