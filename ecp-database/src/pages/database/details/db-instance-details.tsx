// @ts-nocheck
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'ecp-store/AppProvider';
import { store } from 'ecp-store/store';
import {
  ECPAlert,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPButton,
  ECPDivider,
  ECPDynamicTab,
  ECPDynamicTabs,
  ECPGrid,
  ECPMuiIcon,
  ECPTable,
  DetailTabPanel,
  ECPBox,
  ECPSplitButtonV2,
  ECPDialog,
  ECPTextField,
  ECPTypography,
} from 'ecp-design-system';
import { Utils } from 'ecp-utils-lib';
import {
  fetchDbInstanceDetail,
  fetchDbInstanceUsers,
  fetchDbInstanceDatabases,
  fetchDbInstanceBackups,
  fetchDbInstanceLogs,
  fetchDbInstanceDefaults,
  resetDetailState,
} from '../../../slices/db-instance-details-slice';
import {
  createDbUser,
  deleteDbUser,
  createDbInsideInstance,
  deleteDbInsideInstance,
  publishDbInstanceLog,
  enableDbInstanceLog,
  disableDbInstanceLog,
  discardDbInstanceLog,
  downloadBackupFromSwift,
  deleteDbInstanceBackup,
  createDbInstanceBackup,
  editDbUser,
} from '../../../slices/db-instance-slice';
import { fetchBackupList } from '../../../slices/db-backup-slice';

import CreateUserModal from '../modals/CreateUserModal';
import EditUserModal from '../modals/EditUserModal';
import CreateDatabaseModal from '../modals/CreateDatabaseModal';
import BackupDatabaseModal from '../modals/BackupDatabaseModal';
import RestoreBackupModal from '../modals/RestoreBackupModal';

type AlertType = 'success' | 'error' | 'info' | 'warning' | undefined;

// -----------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------

/**
 * The backend returns date fields (backup "created", instance "created"/
 * "updated", fault "created") as already human-formatted strings, e.g.
 *   "August 6, 2026, 3:05 p.m."
 * `new Date(...)` cannot parse the lowercase "a.m."/"p.m." tokens, which is
 * why this previously rendered as "Invalid Date". This helper normalizes
 * the am/pm token first and only reformats the string if it actually
 * produces a valid Date - otherwise it safely falls back to the original
 * (already readable) string instead of showing "Invalid Date".
 */
const formatBackupDate = (dateStr?: string) => {
  if (!dateStr) return '-';

  const normalized = dateStr
    .replace(/a\.m\.?/i, 'AM')
    .replace(/p\.m\.?/i, 'PM');

  const parsed = new Date(normalized);

  if (!isNaN(parsed.getTime())) {
    return parsed.toLocaleString();
  }

  // Fallback: string wasn't parseable (unexpected format) - show as-is
  // rather than "Invalid Date".
  return dateStr;
};

const isDownloadableUrl = (value?: string) =>
  typeof value === 'string' && /^https?:\/\//i.test(value);

/**
 * The backups API response does not include a top-level "id" field on each
 * backup object (only name, created, backup_file, incremental, status).
 * Using row.id directly (as before) was always undefined, which is why the
 * download link built a URL like ".../backups/undefined/download".
 *
 * The backup's UUID is embedded in the backup_file URL, e.g.
 *   ".../database_backups/36433886-5c94-47a5-9ab1-88b75de9ef11.xbstream.gz"
 * so we fall back to extracting it from there if no explicit id is present.
 */
const UUID_REGEX = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;

const getBackupId = (row: any): string | undefined => {
  if (row?.id) return row.id;
  if (row?.backup_id) return row.backup_id;

  if (typeof row?.backup_file === 'string') {
    const match = row.backup_file.match(UUID_REGEX);
    if (match) return match[1];
  }

  return undefined;
};

/**
 * Builds the Overview tab's key/value rows. Base instance fields always
 * render (falling back to '-' as before). The "connection_information" and
 * "fault" groups are NOT part of every instance response (fault only shows
 * up when the instance actually has one, and older/legacy responses may not
 * include connection_information at all) - so each sub-field in those two
 * groups is only pushed onto the rows array when the API actually returned
 * that key, instead of rendering a dash placeholder for data that was never
 * sent.
 */
const buildOverviewRows = (detail: any) => {
  const rows: [string, string][] = [
    ['Name', detail?.instance_name || detail?.name || '-'],
    ['ID', detail?.id || '-'],
    ['Status', detail?.status || '-'],
    ['Datastore', detail?.datastore || '-'],
    ['Datastore Version', detail?.datastore_version || '-'],
    ['Configuration Group', detail?.configuration_group || '-'],
    // root_enabled comes back from the API as the string "Yes"/"No" already,
    // not a boolean - render it directly instead of re-deriving Yes/No
    // (the old `detail?.root_enabled ? 'Yes' : 'No'` always showed "Yes"
    // because the string "No" is truthy).
    ['Root Enabled', detail?.root_enabled ?? '-'],
    ['Flavor', detail?.specs?.flavor || detail?.flavor || '-'],
    ['RAM', detail?.specs?.ram || detail?.ram || '-'],
    ['Volume Size', detail?.specs?.volume_size || detail?.volume_size || '-'],
    ['Created', detail?.created ? formatBackupDate(detail.created) : '-'],
    ['Updated', detail?.updated ? formatBackupDate(detail.updated) : '-'],
  ];

  // ----- Connection Information (only render keys actually present) -----
  const connectionInfo = detail?.connection_information;
  if (connectionInfo) {
    if (connectionInfo.host) rows.push(['Host', connectionInfo.host]);
    if (connectionInfo.database_port) rows.push(['Database Port', connectionInfo.database_port]);
    if (connectionInfo.command) rows.push(['Command', connectionInfo.command]);
    if (connectionInfo.connection_url) rows.push(['Connection URL', connectionInfo.connection_url]);
  }

  // ----- Fault (only present when the instance actually has a fault) -----
  const fault = detail?.fault;
  if (fault) {
    if (fault.message) rows.push(['Fault Message', fault.message]);
    if (fault.created) rows.push(['Fault Created', formatBackupDate(fault.created)]);
  }

  return rows;
};

// Maps each status key to the human-readable tab/section name used in the
// "Failed to load: X, Y" alert message below.
const STATUS_LABELS: Record<string, string> = {
  instanceDetailStatus: 'Overview',
  usersStatus: 'Users',
  databasesStatus: 'Databases',
  backupsStatus: 'Backups',
  logsStatus: 'Logs',
  defaultsStatus: 'Defaults',
};

const InstanceOverview = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  type RootState = ReturnType<typeof store.getState>;

  // Selectors
  const detail = useSelector(
    (state: RootState) => state.dbInstanceDetailReducer?.items?.instanceDetail?.data || state.dbInstanceDetailReducer?.items?.instanceDetail
  );
  const users = useSelector(
    (state: RootState) => state.dbInstanceDetailReducer?.items?.users?.data || state.dbInstanceDetailReducer?.items?.users
  );
  const databases = useSelector(
    (state: RootState) => state.dbInstanceDetailReducer?.items?.databases?.data || state.dbInstanceDetailReducer?.items?.databases
  );
  const backups = useSelector(
    (state: RootState) => state.dbInstanceDetailReducer?.items?.backups?.data || state.dbInstanceDetailReducer?.items?.backups
  );
  const logs = useSelector(
    (state: RootState) => state.dbInstanceDetailReducer?.items?.logs?.data || state.dbInstanceDetailReducer?.items?.logs
  );
  const defaults = useSelector(
    (state: RootState) => state.dbInstanceDetailReducer?.items?.defaults?.data || state.dbInstanceDetailReducer?.items?.defaults
  );

  const backupListResponse = useSelector(
    (state: RootState) => state.dbBackupReducer?.items?.backupList
  );
  const backupList = backupListResponse?.data || (Array.isArray(backupListResponse) ? backupListResponse : null);
  const backupListStatus = useSelector(
    (state: RootState) => state.dbBackupReducer?.status?.backupListStatus
  );

  const backupOptions =
    backupList?.map((bk: any) => ({
      label: bk.name ?? bk.backup_name,
      value: bk.id,
    })) ?? [];

  // Statuses - ALL SIX are now tracked (previously only instanceDetailStatus
  // and usersStatus were watched, which is why the backdrop never cleared
  // if databases/backups/logs/defaults failed, or hung entirely if either
  // tracked call failed since the old effect only checked for 'succeeded').
  const {
    instanceDetailStatus,
    usersStatus,
    databasesStatus,
    backupsStatus,
    logsStatus,
    defaultsStatus,
  } = useSelector(
    (state: RootState) => state.dbInstanceDetailReducer?.status || state.dbInstanceDetailsReducer?.status || {}
  );

  // Shared error payload set by whichever thunk most recently rejected.
  const sliceError = useSelector((state: RootState) => state.dbInstanceDetailReducer?.error);

  const [mainTab, setMainTab] = useState(0);
  // loadingOperation now backs the ECPBackdrop for EVERY API call on this
  // page - initial load, every per-table refresh, and every create/edit/
  // delete/log/download action - not just the initial mount fetch.
  const [loadingOperation, setLoadingOperation] = useState('');
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: undefined,
  });

  // Modal States
  const [createUserModalOpen, setCreateUserModalOpen] = useState(false);
  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState<any>(null);
  
  const [createDatabaseModalOpen, setCreateDatabaseModalOpen] = useState(false);
  const [createBackupModalOpen, setCreateBackupModalOpen] = useState(false);
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [selectedBackupForRestore, setSelectedBackupForRestore] = useState<any>(null);

  // Generic Delete Confirmation State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleteType, setDeleteType] = useState<"user" | "database" | "backup" | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Refresh helper - fetches every panel's data in one shot (used on mount)
  const refreshAllData = () => {
    if (id) {
      dispatch(fetchDbInstanceDetail(id));
      dispatch(fetchDbInstanceUsers(id));
      dispatch(fetchDbInstanceDatabases(id));
      dispatch(fetchDbInstanceBackups(id));
      dispatch(fetchDbInstanceLogs(id));
      dispatch(fetchDbInstanceDefaults(id));
    }
  };

  // ----- Per-table refresh handlers, wired to each ECPTable's refresh button -----
  // Every one of these now flips the backdrop on/off around its dispatch,
  // same as every other API call on this page.
  const handleRefreshOverview = async () => {
    if (!id) return;
    setLoadingOperation('Refreshing...');
    try {
      await dispatch(fetchDbInstanceDetail(id));
    } finally {
      setLoadingOperation('');
    }
  };

  const handleRefreshUsers = async () => {
    if (!id) return;
    setLoadingOperation('Refreshing...');
    try {
      await dispatch(fetchDbInstanceUsers(id));
    } finally {
      setLoadingOperation('');
    }
  };

  const handleRefreshDatabases = async () => {
    if (!id) return;
    setLoadingOperation('Refreshing...');
    try {
      await dispatch(fetchDbInstanceDatabases(id));
    } finally {
      setLoadingOperation('');
    }
  };

  const handleRefreshBackups = async () => {
    if (!id) return;
    setLoadingOperation('Refreshing...');
    try {
      await dispatch(fetchDbInstanceBackups(id));
    } finally {
      setLoadingOperation('');
    }
  };

  const handleRefreshLogs = async () => {
    if (!id) return;
    setLoadingOperation('Refreshing...');
    try {
      await dispatch(fetchDbInstanceLogs(id));
    } finally {
      setLoadingOperation('');
    }
  };

  const handleRefreshDefaults = async () => {
    if (!id) return;
    setLoadingOperation('Refreshing...');
    try {
      await dispatch(fetchDbInstanceDefaults(id));
    } finally {
      setLoadingOperation('');
    }
  };

  useEffect(() => {
    if (id) {
      setLoadingOperation('Loading...');
      refreshAllData();
      if (backupListStatus === "idle") {
        dispatch(fetchBackupList({ refresh: false }));
      }
    }
    return () => {
      dispatch(resetDetailState());
    };
  }, [id, dispatch, backupListStatus]);

  // Clears the backdrop once every fetch has SETTLED (succeeded or failed) -
  // not just once they've all succeeded. If any of them failed, surface a
  // single error alert naming which section(s) failed instead of leaving
  // the user staring at a spinner forever.
  useEffect(() => {
    const statuses: Record<string, string> = {
      instanceDetailStatus,
      usersStatus,
      databasesStatus,
      backupsStatus,
      logsStatus,
      defaultsStatus,
    };

    const allSettled = Object.values(statuses).every(
      (s) => s === 'succeeded' || s === 'failed'
    );

    if (!allSettled) return;

    setLoadingOperation('');

    const failedSections = Object.entries(statuses)
      .filter(([, s]) => s === 'failed')
      .map(([key]) => STATUS_LABELS[key] || key);

    if (failedSections.length > 0) {
      const detailMsg =
        typeof sliceError === 'string' ? sliceError : sliceError?.message;
      showAlert(
        `Failed to load: ${failedSections.join(', ')}${detailMsg ? ` — ${detailMsg}` : ''}`,
        'error'
      );
    }
  }, [
    instanceDetailStatus,
    usersStatus,
    databasesStatus,
    backupsStatus,
    logsStatus,
    defaultsStatus,
    sliceError,
  ]);

  const showAlert = (message: string, type: AlertType) => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: '', type: undefined }), 60000);
  };

  const handleMainChange = (_: React.SyntheticEvent, newValue: number) => {
    setMainTab(newValue);
  };

  const mainTabs = ['OVERVIEW', 'USERS', 'DATABASES', 'BACKUPS', 'LOGS', 'DEFAULTS'];

  // ----- User Handlers -----
  const handleConfirmCreateUser = async (payload: any) => {
    if (!id) return;
    setLoadingOperation('Creating user...');
    try {
      const res: any = await dispatch(createDbUser({ instanceId: id, ...payload }));
      if (res?.error) throw res.payload || res.error;
      showAlert(`User ${payload.name} created successfully`, 'success');
      setCreateUserModalOpen(false);
      await dispatch(fetchDbInstanceUsers(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to create user', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  const handleDeleteUser = async (userName: string) => {
    if (!id) return;
    setLoadingOperation('Deleting user...');
    try {
      const res: any = await dispatch(deleteDbUser({ instanceId: id, userName }));
      if (res?.error) throw res.payload || res.error;
      showAlert(`User ${userName} deleted successfully`, 'success');
      await dispatch(fetchDbInstanceUsers(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to delete user', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  const handleConfirmEditUser = async (payload: any) => {
    if (!id) return;
    setLoadingOperation('Updating user...');
    try {
      const res: any = await dispatch(editDbUser({ instanceId: id, ...payload }));
      if (res?.error) throw res.payload || res.error;
      showAlert(`User ${payload.current_name} edited successfully`, 'success');
      setEditUserModalOpen(false);
      await dispatch(fetchDbInstanceUsers(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to edit user', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  const openDeleteModal = (type: "user" | "database" | "backup", target: any) => {
    setDeleteType(type);
    setDeleteTarget(target);
    setDeleteConfirmText("");
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setDeleteType(null);
    setDeleteTarget(null);
    setDeleteConfirmText("");
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmText !== "DELETE" || !id || !deleteType || !deleteTarget) return;

    setLoadingOperation(`Deleting ${deleteType}...`);
    try {
      if (deleteType === "user") {
        const res: any = await dispatch(deleteDbUser({ instanceId: id, userName: deleteTarget.name }));
        if (res?.error) throw res.payload || res.error;
        showAlert(`User ${deleteTarget.name} deleted successfully`, 'success');
        await dispatch(fetchDbInstanceUsers(id));
      } else if (deleteType === "database") {
        const res: any = await dispatch(deleteDbInsideInstance({ instanceId: id, databaseName: deleteTarget.name }));
        if (res?.error) throw res.payload || res.error;
        showAlert(`Database ${deleteTarget.name} deleted successfully`, 'success');
        await dispatch(fetchDbInstanceDatabases(id));
      } else if (deleteType === "backup") {
        const res: any = await dispatch(deleteDbInstanceBackup({ instanceId: id, backupId: deleteTarget.id }));
        if (res?.error) throw res.payload || res.error;
        showAlert('Backup deleted successfully', 'success');
        await dispatch(fetchDbInstanceBackups(id));
      }
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || `Failed to delete ${deleteType}`, 'error');
    } finally {
      setLoadingOperation('');
      closeDeleteModal();
    }
  };

  // ----- Database Handlers -----
  const handleConfirmCreateDatabase = async (payload: any) => {
    if (!id) return;
    setLoadingOperation('Creating database...');
    try {
      const res: any = await dispatch(createDbInsideInstance({ 
        instanceId: id, 
        name: payload.name,
        character_set: payload.character_set,
        collation: payload.collation 
      }));
      if (res?.error) throw res.payload || res.error;
      showAlert(`Database ${payload.name} created successfully`, 'success');
      setCreateDatabaseModalOpen(false);
      await dispatch(fetchDbInstanceDatabases(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to create database', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  const handleDeleteDatabase = async (databaseName: string) => {
    if (!id) return;
    setLoadingOperation('Deleting database...');
    try {
      const res: any = await dispatch(deleteDbInsideInstance({ instanceId: id, databaseName }));
      if (res?.error) throw res.payload || res.error;
      showAlert(`Database ${databaseName} deleted successfully`, 'success');
      await dispatch(fetchDbInstanceDatabases(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to delete database', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  // ----- Log Handlers -----
  const handleLogAction = async (logName: string, actionType: 'publish' | 'enable' | 'disable' | 'discard') => {
    if (!id) return;
    setLoadingOperation(`${actionType.charAt(0).toUpperCase() + actionType.slice(1)}ing log...`);
    try {
      let res: any;
      if (actionType === 'publish') res = await dispatch(publishDbInstanceLog({ instanceId: id, logName }));
      else if (actionType === 'enable') res = await dispatch(enableDbInstanceLog({ instanceId: id, logName }));
      else if (actionType === 'disable') res = await dispatch(disableDbInstanceLog({ instanceId: id, logName }));
      else if (actionType === 'discard') res = await dispatch(discardDbInstanceLog({ instanceId: id, logName }));

      if (res?.error) throw res.payload || res.error;
      showAlert(`Log ${logName} ${actionType} action succeeded`, 'success');
      await dispatch(fetchDbInstanceLogs(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || `Failed to ${actionType} log`, 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  // ----- Backup Handlers -----
  const handleConfirmCreateBackup = async (payload: any) => {
    if (!id) return;
    setLoadingOperation('Creating backup...');
    try {
      const res: any = await dispatch(createDbInstanceBackup({ instanceId: id, ...payload }));
      if (res?.error) throw res.payload || res.error;
      showAlert('Backup created successfully', 'success');
      setCreateBackupModalOpen(false);
      await dispatch(fetchDbInstanceBackups(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to create backup', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  const handleDownloadBackup = async (backupId: string) => {
    setLoadingOperation('Preparing download...');
    try {
      const res: any = await dispatch(downloadBackupFromSwift(backupId));
      if (res?.error) throw res.payload || res.error;
      showAlert('Backup download started', 'success');
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to download backup', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  const handleDeleteBackup = async (backupId: string) => {
    if (!id) return;
    setLoadingOperation('Deleting backup...');
    try {
      const res: any = await dispatch(deleteDbInstanceBackup({ instanceId: id, backupId }));
      if (res?.error) throw res.payload || res.error;
      showAlert('Backup deleted successfully', 'success');
      await dispatch(fetchDbInstanceBackups(id));
    } catch (err: any) {
      showAlert(typeof err === 'string' ? err : err?.message || 'Failed to delete backup', 'error');
    } finally {
      setLoadingOperation('');
    }
  };

  // User Actions Mappings
  const usersWithActions = (Array.isArray(users) ? users : []).map((row: any) => {
    const userName = row.name || row.user_name || "";
    const userHost = row.host || row.allowed_host || "%";
    return {
      user_name: userName,
      allowed_host: userHost,
      databases: Array.isArray(row.databases) ? row.databases.join(", ") : row.databases || "-",
      actionButton: (
        <ECPSplitButtonV2
          label="Manage Access"
          actions={[
            {
              id: 'edit',
              label: 'Edit User',
              onClick: () => {
                setSelectedUserForEdit({ name: userName, host: userHost });
                setEditUserModalOpen(true);
              },
            },
            {
              id: 'delete',
              label: 'Delete User',
              itemListColor: '#D81C35',
              onClick: () => openDeleteModal('user', { name: userName }),
            },
          ]}
          labelColor="black"
          onMainBtnClick={() =>
            navigate(`/database/instances/user-access/${id}/${userName}`, {
              state: { userHost },
            })
          }
        />
      ),
    };
  });

  // Database Actions Mappings
  const databasesWithActions = (Array.isArray(databases) ? databases : []).map((row: any) => {
    const dbName = row.name || row.database_name || "";
    return {
      database_name: dbName,
      actionButton: (
        <ECPSplitButtonV2
          label="Delete Database"
          actions={[]}
          labelColor="red"
          onMainBtnClick={() => openDeleteModal('database', { name: dbName })}
        />
      ),
    };
  });

  // Backup Actions Mappings
  const backupsWithActions = (Array.isArray(backups) ? backups : []).map((row: any) => {
    const backupId = getBackupId(row); // <-- extracts UUID from backup_file since row.id is undefined
    return {
      name: row.name,
      created: formatBackupDate(row.created), // also swaps in the am/pm-safe formatter already defined above
      backup_file: row.backup_file || "-",
      incremental: row.parent_id || row.incremental ? "Yes" : "No",
      status: row.status || "COMPLETED",
      actionButton: (
        <ECPSplitButtonV2
          label="Download"
          disabled={!backupId}
          actions={[
            {
              id: 'restore',
              label: 'Restore Backup',
              onClick: () => {
                setSelectedBackupForRestore({ id: backupId, name: row.name });
                setRestoreModalOpen(true);
              },
            },
            {
              id: 'delete',
              label: 'Delete',
              itemListColor: '#D81C35',
              onClick: () => {
                if (!backupId) {
                  showAlert('Could not determine backup ID for this row', 'error');
                  return;
                }
                openDeleteModal('backup', { id: backupId, name: row.name });
              },
            },
          ]}
          labelColor="black"
          onMainBtnClick={() => {
            if (!backupId) {
              showAlert('Could not determine backup ID for this row', 'error');
              return;
            }
            handleDownloadBackup(backupId);
          }}
        />
      ),
    };
  });

  // Log Actions Mappings (Screenshot 4)
  const logsWithActions = (Array.isArray(logs) ? logs : []).map((row: any) => ({
    name: row.name || row.container || "database_logs",
    type: row.type || "-",
    status: row.status || "Disabled",
    published_bytes: row.published_bytes || "0",
    publishable_bytes: row.publishable_bytes || "0",
    container: row.container || "database_logs",
    actionButton: (
      <ECPSplitButtonV2
        label="View Log"
        actions={[
          {
            id: 'publish',
            label: 'Publish Log',
            onClick: () => handleLogAction(row.name, 'publish'),
          },
          {
            id: 'enable',
            label: 'Enable Log',
            onClick: () => handleLogAction(row.name, 'enable'),
          },
          {
            id: 'disable',
            label: 'Disable Log',
            onClick: () => handleLogAction(row.name, 'disable'),
          },
          {
            id: 'discard',
            label: 'Discard Log',
            onClick: () => handleLogAction(row.name, 'discard'),
          },
        ]}
        labelColor="black"
        onMainBtnClick={() => navigate(`/database/instance-lists/${id}/logs/${encodeURIComponent(row.name)}`, { state: { logName: row.name } })}
      />
    ),
  }));

  // Table columns
  const usersColumns: any[] = [
    { id: 'user_name', type: 'text', disablePadding: false, label: 'User Name' },
    { id: 'allowed_host', type: 'text', disablePadding: false, label: 'Allowed Host' },
    { id: 'databases', type: 'text', disablePadding: false, label: 'Databases' },
    { label: 'Actions', id: 'actionButton', type: 'actionButton', disablePadding: false },
  ];

  const databasesColumns: any[] = [
    { id: 'database_name', type: 'text', disablePadding: false, label: 'Database Name' },
    { label: 'Actions', id: 'actionButton', type: 'actionButton', disablePadding: false },
  ];

  const backupsColumns: any[] = [
    { id: 'name', type: 'text', disablePadding: false, label: 'Name' },
    { id: 'created', type: 'text', disablePadding: false, label: 'Created' },
    { id: 'backup_file', type: 'text', disablePadding: false, label: 'Backup File' },
    { id: 'incremental', type: 'text', disablePadding: false, label: 'Incremental' },
    { id: 'status', type: 'text', disablePadding: false, label: 'Status' },
    { label: 'Actions', id: 'actionButton', type: 'actionButton', disablePadding: false },
  ];

  const logsColumns: any[] = [
    { id: 'name', type: 'text', disablePadding: false, label: 'Name' },
    { id: 'type', type: 'text', disablePadding: false, label: 'Type' },
    { id: 'status', type: 'text', disablePadding: false, label: 'Status' },
    { id: 'published_bytes', type: 'text', disablePadding: false, label: 'Published (bytes)' },
    { id: 'publishable_bytes', type: 'text', disablePadding: false, label: 'Publishable (bytes)' },
    { id: 'container', type: 'text', disablePadding: false, label: 'Container' },
    { label: 'Actions', id: 'actionButton', type: 'actionButton', disablePadding: false },
  ];

  const defaultsColumns: any[] = [
    { id: 'property', type: 'text', disablePadding: false, label: 'Property' },
    { id: 'value', type: 'text', disablePadding: false, label: 'Value' },
  ];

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

  const overviewRows = buildOverviewRows(detail);

  return (
    <>
      {alert.message && (
        <ECPGrid size={12} className="alert-grid">
          <ECPAlert severity={alert.type || 'info'} message={alert.message} showCloseButton={false} />
        </ECPGrid>
      )}
      {/* Single shared backdrop - covers initial load, every per-table
          refresh, and every create/edit/delete/log/download action on this
          page via the loadingOperation string set in each handler above. */}
      <ECPBackdrop open={Boolean(loadingOperation)}/>

      {/* Breadcrumb */}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12}>
          <ECPGrid container size={10} columns={10} sx={{ justifyContent: 'flex-start' }}>
            <ECPBreadcrumb
              pathname={`/database/instances/${detail?.instance_name || detail?.name || 'details'}`}
              onNavigate={(_path: any) => navigate('/database/instance-lists')}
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
              <ECPGrid
                sx={{
                  paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
                  paddingLeft: '16px',
                }}
              >
                <ECPGrid container justifyContent="flex-end" sx={{ mb: 1, pr: 2 }}>
                  <ECPMuiIcon
                    iconName="Refresh"
                    onClick={handleRefreshOverview}
                    sx={{ cursor: 'pointer', color: '#6B6B6B' }}
                  />
                </ECPGrid>
                <DetailTabPanel
                  rows={overviewRows}
                  columns={8}
                />
              </ECPGrid>
            </TabPanel>

            {/* Users Tab */}
            <TabPanel value={mainTab} index={1}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPGrid container justifyContent="flex-end" sx={{ mb: 2 }}>
                  <ECPButton
                    label="Create User"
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
                "&:hover": {
                  background: "#006b87",
                },
              }}
                    variant="contained"
                   
                   iconName="Add"
                    onClick={() => setCreateUserModalOpen(true)}
                  />
                </ECPGrid>
                <ECPTable
                  columns={usersColumns}
                  rows={usersWithActions}
                  showRefreshButton
                  doRefresh={handleRefreshUsers}
                  showActionButton={false}
                  pageNumber={1}
                  perPage={10}
                  totalItem={usersWithActions?.length || 0}
                  pageSize={Utils?.constants?.pageSize}
                  showExpandableRow={false}
                />
              </ECPGrid>
            </TabPanel>

            {/* Databases Tab */}
            <TabPanel value={mainTab} index={2}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPGrid container justifyContent="flex-end" sx={{ mb: 2 }}>
                  <ECPButton
                    label="Create Database"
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
                "&:hover": {
                  background: "#006b87",
                },
              }}
                    variant="contained"
                  iconName="Add"
                    onClick={() => setCreateDatabaseModalOpen(true)}
                  />
                </ECPGrid>
                <ECPTable
                  columns={databasesColumns}
                  rows={databasesWithActions}
                  showRefreshButton
                  doRefresh={handleRefreshDatabases}
                  showActionButton={false}
                  pageNumber={1}
                  perPage={10}
                  totalItem={databasesWithActions?.length || 0}
                  pageSize={Utils?.constants?.pageSize}
                  showExpandableRow={false}
                />
              </ECPGrid>
            </TabPanel>

            {/* Backups Tab */}
            <TabPanel value={mainTab} index={3}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPGrid container justifyContent="flex-end" sx={{ mb: 2 }}>
                  <ECPButton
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
                "&:hover": {
                  background: "#006b87",
                },
              }}
                    label="Create Backup"
                    variant="contained"
                    iconName="PhotoCamera"
                  
                    type="button"
                    onClick={() => setCreateBackupModalOpen(true)}
                  />
                </ECPGrid>
                <ECPTable
                  columns={backupsColumns}
                  rows={backupsWithActions}
                  showRefreshButton
                  doRefresh={handleRefreshBackups}
                  showActionButton={false}
                  pageNumber={1}
                  perPage={10}
                  totalItem={backupsWithActions?.length || 0}
                  pageSize={Utils?.constants?.pageSize}
                  showExpandableRow={false}
                />
              </ECPGrid>
            </TabPanel>

            {/* Logs Tab */}
            <TabPanel value={mainTab} index={4}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPTable
                  columns={logsColumns}
                  rows={logsWithActions}
                  showRefreshButton
                  doRefresh={handleRefreshLogs}
                  showActionButton={false}
                  pageNumber={1}
                  perPage={10}
                  totalItem={logsWithActions?.length || 0}
                  pageSize={Utils?.constants?.pageSize}
                  showExpandableRow={false}
                />
              </ECPGrid>
            </TabPanel>

            {/* Defaults Tab */}
            <TabPanel value={mainTab} index={5}>
              <ECPGrid sx={{ p: 2 }}>
                <ECPTable
                  columns={defaultsColumns}
                  rows={defaults || []}
                  showRefreshButton
                  doRefresh={handleRefreshDefaults}
                  showActionButton={false}
                  pageNumber={1}
                  perPage={10}
                  totalItem={defaults?.length || 0}
                  pageSize={Utils?.constants?.pageSize}
                  showExpandableRow={false}
                />
              </ECPGrid>
            </TabPanel>
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Modals */}
      <CreateUserModal
        open={createUserModalOpen}
        onClose={() => setCreateUserModalOpen(false)}
        onConfirm={handleConfirmCreateUser}
      />

      <CreateDatabaseModal
        open={createDatabaseModalOpen}
        onClose={() => setCreateDatabaseModalOpen(false)}
        onConfirm={handleConfirmCreateDatabase}
      />

      <BackupDatabaseModal
        open={createBackupModalOpen}
        onClose={() => setCreateBackupModalOpen(false)}
        onConfirm={handleConfirmCreateBackup}
        instanceName={detail?.instance_name || detail?.name || ""}
        instanceId={id || ""}
        parentBackupOptions={backupOptions}
      />

      <EditUserModal
        open={editUserModalOpen}
        onClose={() => setEditUserModalOpen(false)}
        onConfirm={handleConfirmEditUser}
        userData={selectedUserForEdit}
      />

      {/* Generic Delete Confirmation Modal */}
      <ECPDialog
        open={deleteModalOpen}
        onClose={closeDeleteModal}
        title="Confirm Delete"
        maxWidth="sm"
        body={ <ECPBox sx={{ padding: '16px' }}>
          <ECPTypography variant="body1" sx={{ marginBottom: '16px' }}>
            Are you sure you want to delete this {deleteType}? This action cannot be undone.
          </ECPTypography>
          <ECPTypography variant="body2" sx={{ marginBottom: '8px', fontWeight: 'bold' }}>
            Please type DELETE to confirm.
          </ECPTypography>
          <ECPTextField
            fullWidth
            size="small"
            variant="outlined"
            value={deleteConfirmText}
            onChange={(e: any) => setDeleteConfirmText(e.target.value)}
          />
          <ECPBox
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px',
              marginTop: '24px',
            }}
          >
            <ECPButton
              variant="outlined"
              label="Cancel"
              onClick={closeDeleteModal}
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
              label="Delete"
              color="error"
              disabled={deleteConfirmText !== 'DELETE'}
              onClick={handleConfirmDelete}
            />
          </ECPBox>
        </ECPBox>}
      >
       
      </ECPDialog>

      <RestoreBackupModal
        open={restoreModalOpen}
        onClose={() => setRestoreModalOpen(false)}
        backup={selectedBackupForRestore}
        onSuccess={() => dispatch(fetchDbInstanceBackups(id))}
      />
    </>
  );
};

export default InstanceOverview;