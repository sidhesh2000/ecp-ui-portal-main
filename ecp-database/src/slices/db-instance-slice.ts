//@ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

interface CreateInstancePayload {
  instance_name: string;
  flavor_id: string;
  datastore_id: string;
  datastore_version_id: string;
  volume_size: number;
  volume_type?: string;
  availability_zone?: string;
  network_id?: string;
  locality?: string;
  configuration_id?: string;
  is_public?: boolean;
  allowed_cidrs?: string[];
  source_type?: string | null;
  master_instance_id?: string | null;
  replica_count?: number;
  backup_id?: string | null;
  databases?: { name: string }[];
  initial_user?: {
    name: string;
    password: string;
    host?: string;
  } | null;
}

interface DeleteInstancePayload {
  ids: string[];
}

interface UserAccessPayload {
  instanceId: string;
  userName: string;
}

interface UpdateInstancePayload {
  instance_id: string;
  name: string;
  allowed_cidrs?: string[];
}

//Api calls
//fetching DB instance list table data
export const fetchDbInstanceList = createAsyncThunk(
  "dbInstances/fetchList", // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/instances", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response.data || "Failed to fetch DB Instances data"
      );
    }
  }
);

//create DB instance from accordion form
export const createDbInstance = createAsyncThunk(
  "dbInstances/create",
  async (payload: CreateInstancePayload, { rejectWithValue }) => {
    try {
      const response = await api.post("/trove/instances", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      if (
        response.data?.error ||
        (response.data?.status?.code && response.data?.status?.code >= 400)
      ) {
        return rejectWithValue(response.data);
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

//delete DB instance(s) - single delete and bulk delete both use this,
//single delete is sent as a one-item ids array
export const deleteDbInstance = createAsyncThunk(
  "dbInstances/delete",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to delete DB Instance");
    }
  }
);
//fetching single DB instance detail (Overview tab)
export const fetchDbInstanceDetail = createAsyncThunk(
  "dbInstances/fetchDetail",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/detail`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      console.log('✅ API response for detail:', response.data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance detail"
      );
    }
  }
);

//fetching DB instance users (Users tab)
export const fetchDbInstanceUsers = createAsyncThunk(
  "dbInstances/fetchUsers",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/users`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance users"
      );
    }
  }
);

//fetching a specific user's access (Manage User Access Table)
export const fetchDbInstanceUserAccess = createAsyncThunk(
  "dbInstances/fetchUserAccess",
  async ({ instanceId, userName }: UserAccessPayload, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/users/${userName}/access`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch user access"
      );
    }
  }
);

//fetching DB instance databases (Databases tab)
export const fetchDbInstanceDatabases = createAsyncThunk(
  "dbInstances/fetchDatabases",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/databases`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance databases"
      );
    }
  }
);

//fetching DB instance backups (Backups tab)
export const fetchDbInstanceBackups = createAsyncThunk(
  "dbInstances/fetchBackups",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/backups`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance backups"
      );
    }
  }
);

//fetching DB instance logs (Logs tab)
export const fetchDbInstanceLogs = createAsyncThunk(
  "dbInstances/fetchLogs",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/logs`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance logs"
      );
    }
  }
);

//fetching DB instance defaults (Defaults tab)
export const fetchDbInstanceDefaults = createAsyncThunk(
  "dbInstances/fetchDefaults",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/defaults`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance defaults"
      );
    }
  }
);

//fetching root access status (Manage Root Access Table)
export const fetchDbInstanceRootStatus = createAsyncThunk(
  "dbInstances/fetchRootStatus",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/manage_root_access`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch root access status"
      );
    }
  }
);

//fetching available configuration groups for this instance
export const fetchDbInstanceAvailableConfigGroups = createAsyncThunk(
  "dbInstances/fetchAvailableConfigGroups",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/available_configuration_groups`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data ||
          "Failed to fetch available configuration groups"
      );
    }
  }
);

// Action: Resize Volume
// Action: Resize Volume
export const resizeDbVolume = createAsyncThunk(
  "dbInstances/resizeVolume",
  async ({ instanceId, new_size }: { instanceId: string; new_size: number }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/resize_volume`, { new_size: Number(new_size) }, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to resize volume");
    }
  }
);

// Action: Resize Instance (Flavor)
export const resizeDbInstance = createAsyncThunk(
  "dbInstances/resizeInstance",
  async ({ instanceId, flavor_id }: { instanceId: string; flavor_id: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/resize_instance`, { flavor_id }, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to resize instance flavor");
    }
  }
);

// Action: Restart Instance
export const restartDbInstance = createAsyncThunk(
  "dbInstances/restartInstance",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/restart_instance`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to restart instance");
    }
  }
);

// Action: Attach Configuration Group
// Action: Attach Configuration Group
export const attachDbConfiguration = createAsyncThunk(
  "dbInstances/attachConfiguration",
  async ({ instanceId, configuration_id }: { instanceId: string; configuration_id: string }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/trove/instances/${instanceId}/configuration`, { configuration_id }, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to attach configuration group");
    }
  }
);

// Action: Detach Configuration Group
export const detachDbConfiguration = createAsyncThunk(
  "dbInstances/detachConfiguration",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/configuration`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to detach configuration group");
    }
  }
);

// Action: Enable Root Access
export const enableDbRootAccess = createAsyncThunk(
  "dbInstances/enableRootAccess",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/root/enable`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to enable root access");
    }
  }
);

// Action: Disable Root Access
export const disableDbRootAccess = createAsyncThunk(
  "dbInstances/disableRootAccess",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/root/disable`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to disable root access");
    }
  }
);

// Action: Create Backup for Database Instance
export const createDbInstanceBackup = createAsyncThunk(
  "dbInstances/createBackup",
  async (
    { instanceId, name, description, parent_id, swift_container_name }: { instanceId: string; name: string; description?: string; parent_id?: string; swift_container_name?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        `/trove/instances/${instanceId}/backups`,
        { name, description, parent_id, swift_container_name },
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to create database backup");
    }
  }
);

// Action: Delete Instance Backup
export const deleteDbInstanceBackup = createAsyncThunk(
  "dbInstances/deleteBackup",
  async ({ instanceId, backupId }: { instanceId: string; backupId: string }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/backups/${backupId}`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to delete backup");
    }
  }
);

// Action: Create Database inside Instance
export const createDbInsideInstance = createAsyncThunk(
  "dbInstances/createDbInsideInstance",
  async ({ instanceId, name, character_set, collation }: { instanceId: string; name: string; character_set?: string; collation?: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/databases`, { name, character_set, collation }, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to create database inside instance");
    }
  }
);

// Action: Delete Database inside Instance
export const deleteDbInsideInstance = createAsyncThunk(
  "dbInstances/deleteDbInsideInstance",
  async ({ instanceId, databaseName }: { instanceId: string; databaseName: string }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/databases/${databaseName}`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to delete database inside instance");
    }
  }
);

// Action: Create User inside Instance
export const createDbUser = createAsyncThunk(
  "dbInstances/createDbUser",
  async (
    { instanceId, name, password, host, databases }: { instanceId: string; name: string; password: string; host?: string; databases?: string[] },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/users`, { name, password, host, databases }, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to create database user");
    }
  }
);

// Action: Edit Database User
export const editDbUser = createAsyncThunk(
  "dbInstances/editDbUser",
  async (
    {
      instanceId,
      current_name,
      current_host,
      new_name,
      new_password,
      new_host,
    }: {
      instanceId: string;
      current_name: string;
      current_host: string;
      new_name?: string;
      new_password?: string;
      new_host?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.put(
        `/trove/instances/${instanceId}/users`,
        {
          current_name,
          current_host,
          new_name,
          new_password,
          new_host,
        },
        {
          headers: { "Content-Type": "application/json;charset=utf-8" },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to edit database user");
    }
  }
);

// Action: Delete Database User
export const deleteDbUser = createAsyncThunk(
  "dbInstances/deleteDbUser",
  async ({ instanceId, userName }: { instanceId: string; userName: string }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/users/${userName}`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to delete database user");
    }
  }
);

// Action: Grant User Database Access
export const grantDbUserAccess = createAsyncThunk(
  "dbInstances/grantDbUserAccess",
  async (
    { instanceId, userName, userHost, databaseName }: { instanceId: string; userName: string; userHost: string; databaseName: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.put(
        `/trove/instances/${instanceId}/users/${userName}/hosts/${userHost || "localhost"}/access/${databaseName}`,
        {},
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to grant user database access");
    }
  }
);

// Action: Revoke User Database Access
export const revokeDbUserAccess = createAsyncThunk(
  "dbInstances/revokeDbUserAccess",
  async (
    { instanceId, userName, userHost, databaseName }: { instanceId: string; userName: string; userHost: string; databaseName: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.delete(
        `/trove/instances/${instanceId}/users/${userName}/hosts/${userHost || "localhost"}/access/${databaseName}`,
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to revoke user database access");
    }
  }
);

// Action: Publish Instance Log
export const publishDbInstanceLog = createAsyncThunk(
  "dbInstances/publishLog",
  async ({ instanceId, logName }: { instanceId: string; logName: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/publish`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to publish log");
    }
  }
);

// Action: Enable Instance Log
export const enableDbInstanceLog = createAsyncThunk(
  "dbInstances/enableLog",
  async ({ instanceId, logName }: { instanceId: string; logName: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/enable`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to enable log");
    }
  }
);

// Action: Disable Instance Log
export const disableDbInstanceLog = createAsyncThunk(
  "dbInstances/disableLog",
  async ({ instanceId, logName }: { instanceId: string; logName: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/disable`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to disable log");
    }
  }
);

// Action: Discard Instance Log
export const discardDbInstanceLog = createAsyncThunk(
  "dbInstances/discardLog",
  async ({ instanceId, logName }: { instanceId: string; logName: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/discard`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to discard log");
    }
  }
);

// Action: View Instance Log
export const viewDbInstanceLog = createAsyncThunk(
  "dbInstances/viewLog",
  async ({ instanceId, logName, logLength }: { instanceId: string; logName: string; logLength?: number }, { rejectWithValue }) => {
    try {
      const params: any = {};
      if (logLength !== undefined) {
        params.log_length = logLength;
      }
      const response = await api.get(`/trove/instances/${instanceId}/logs/${logName}/view`, {
        params,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to view log");
    }
  }
);

// Action: Download Instance Log
export const downloadDbInstanceLog = createAsyncThunk(
  "dbInstances/downloadLog",
  async ({ instanceId, logName }: { instanceId: string; logName: string }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/logs/${logName}/download`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to download log");
    }
  }
);

// Action: Download Backup from Swift
export const downloadBackupFromSwift = createAsyncThunk(
  "dbInstances/downloadBackup",
  async (backupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/backups/${backupId}/download`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to download backup");
    }
  }
);

// Action: Get Promote Replica Details
export const getPromoteReplicaDetails = createAsyncThunk(
  "dbInstances/getPromoteReplicaDetails",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/promote_replica/details`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to get promote replica details");
    }
  }
);

// Action: Promote Replica To Source
export const promoteReplicaToSource = createAsyncThunk(
  "dbInstances/promoteReplicaToSource",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/promote_replica_source`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to promote replica to source");
    }
  }
);

// Action: Detach Replica
export const detachReplica = createAsyncThunk(
  "dbInstances/detachReplica",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/detach_replica`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to detach replica");
    }
  }
);

// Action: Eject Replica Source
export const ejectReplicaSource = createAsyncThunk(
  "dbInstances/ejectReplicaSource",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/eject_replica_source`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to eject replica source");
    }
  }
);

// Action: Update Instance
export const updateInstance = createAsyncThunk(
  "dbInstances/updateInstance",
  async (payload: UpdateInstancePayload, { rejectWithValue }) => {
    try {
      const response = await api.put(`/trove/instances/${payload.instance_id}`, {
        name: payload.name,
        allowed_cidrs: payload.allowed_cidrs,
      }, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to update instance");
    }
  }
);

//Initial State
const initialState = {
  items: {
    instanceList: null,
    instanceDetail: null,
    users: null,
    userAccess: null,
    databases: null,
    backups: null,
    logs: null,
    defaults: null,
    rootStatus: null,
    availableConfigGroups: null,
    promoteReplicaDetails: null,
    viewLog: null,
  },
  status: {
    instanceListStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    createInstanceStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    deleteInstanceStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    instanceDetailStatus: "idle",
    usersStatus: "idle",
    userAccessStatus: "idle",
    databasesStatus: "idle",
    backupsStatus: "idle",
    logsStatus: "idle",
    defaultsStatus: "idle",
    rootStatusStatus: "idle",
    availableConfigGroupsStatus: "idle",
    promoteReplicaDetailsStatus: "idle",
    promoteReplicaToSourceStatus: "idle",
    detachReplicaStatus: "idle",
    ejectReplicaSourceStatus: "idle",
    updateInstanceStatus: "idle",
    viewLogStatus: "idle",
    downloadLogStatus: "idle",
  },
  error: null,
};

const dbInstanceSlice = createSlice({
  name: "dbInstance",
  initialState,
  reducers: {
    resetInstanceList: (state) => {
      state.items = {
        ...state.items,
        instanceList: null,
      };
      state.status = {
        ...state.status,
        instanceListStatus: "idle",
        createInstanceStatus: "idle",
        deleteInstanceStatus: "idle",
      };
    },
    resetInstancePageStatus: (state) => {
      state.status.createInstanceStatus = "idle";
      state.status.deleteInstanceStatus = "idle";
      state.status.promoteReplicaToSourceStatus = "idle";
      state.status.detachReplicaStatus = "idle";
      state.status.ejectReplicaSourceStatus = "idle";
      state.status.updateInstanceStatus = "idle";
      state.status.viewLogStatus = "idle";
      state.status.downloadLogStatus = "idle";
    },
    // clears out all instance-detail-page data, called on unmount of the
    // instance details page so stale data isn't shown on the next visit
    resetState: (state) => {
      state.items = {
        ...state.items,
        instanceDetail: null,
        users: null,
        userAccess: null,
        databases: null,
        backups: null,
        logs: null,
        defaults: null,
        rootStatus: null,
        availableConfigGroups: null,
        promoteReplicaDetails: null,
        viewLog: null,
      };
      state.status = {
        ...state.status,
        instanceDetailStatus: "idle",
        usersStatus: "idle",
        userAccessStatus: "idle",
        databasesStatus: "idle",
        backupsStatus: "idle",
        logsStatus: "idle",
        defaultsStatus: "idle",
        rootStatusStatus: "idle",
        availableConfigGroupsStatus: "idle",
        promoteReplicaDetailsStatus: "idle",
        promoteReplicaToSourceStatus: "idle",
        detachReplicaStatus: "idle",
        ejectReplicaSourceStatus: "idle",
        updateInstanceStatus: "idle",
        viewLogStatus: "idle",
        downloadLogStatus: "idle",
      };
    },
  },
  extraReducers: (builder) => {
    builder
      //listing instance list
      .addCase(fetchDbInstanceList.pending, (state) => {
        state.status.instanceListStatus = "loading";
      })
      .addCase(fetchDbInstanceList.fulfilled, (state, action) => {
        state.status.instanceListStatus = "succeeded";
        state.items.instanceList = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchDbInstanceList.rejected, (state, action) => {
        state.status.instanceListStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //creating instance
      .addCase(createDbInstance.pending, (state) => {
        state.status.createInstanceStatus = "loading";
      })
      .addCase(createDbInstance.fulfilled, (state) => {
        state.status.createInstanceStatus = "succeeded";
      })
      .addCase(createDbInstance.rejected, (state, action) => {
        state.status.createInstanceStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //deleting instance(s)
      .addCase(deleteDbInstance.pending, (state) => {
        state.status.deleteInstanceStatus = "loading";
      })
      .addCase(deleteDbInstance.fulfilled, (state) => {
        state.status.deleteInstanceStatus = "succeeded";
      })
      .addCase(deleteDbInstance.rejected, (state, action) => {
        state.status.deleteInstanceStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //instance detail (Overview tab)
      .addCase(fetchDbInstanceDetail.pending, (state) => {
        state.status.instanceDetailStatus = "loading";
      })
      .addCase(fetchDbInstanceDetail.fulfilled, (state, action) => {
        console.log('🔥 REDUCER received detail payload:', action.payload);
        state.status.instanceDetailStatus = "succeeded";
        state.items.instanceDetail = action.payload;
      })
      .addCase(fetchDbInstanceDetail.rejected, (state, action) => {
        state.status.instanceDetailStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //users (Users tab)
      .addCase(fetchDbInstanceUsers.pending, (state) => {
        state.status.usersStatus = "loading";
      })
      .addCase(fetchDbInstanceUsers.fulfilled, (state, action) => {
        state.status.usersStatus = "succeeded";
        state.items.users = action.payload;
      })
      .addCase(fetchDbInstanceUsers.rejected, (state, action) => {
        state.status.usersStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //user access (Manage User Access Table)
      .addCase(fetchDbInstanceUserAccess.pending, (state) => {
        state.status.userAccessStatus = "loading";
      })
      .addCase(fetchDbInstanceUserAccess.fulfilled, (state, action) => {
        state.status.userAccessStatus = "succeeded";
        state.items.userAccess = action.payload;
      })
      .addCase(fetchDbInstanceUserAccess.rejected, (state, action) => {
        state.status.userAccessStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //databases (Databases tab)
      .addCase(fetchDbInstanceDatabases.pending, (state) => {
        state.status.databasesStatus = "loading";
      })
      .addCase(fetchDbInstanceDatabases.fulfilled, (state, action) => {
        state.status.databasesStatus = "succeeded";
        state.items.databases = action.payload;
      })
      .addCase(fetchDbInstanceDatabases.rejected, (state, action) => {
        state.status.databasesStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //backups (Backups tab)
      .addCase(fetchDbInstanceBackups.pending, (state) => {
        state.status.backupsStatus = "loading";
      })
      .addCase(fetchDbInstanceBackups.fulfilled, (state, action) => {
        state.status.backupsStatus = "succeeded";
        state.items.backups = action.payload;
      })
      .addCase(fetchDbInstanceBackups.rejected, (state, action) => {
        state.status.backupsStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //logs (Logs tab)
      .addCase(fetchDbInstanceLogs.pending, (state) => {
        state.status.logsStatus = "loading";
      })
      .addCase(fetchDbInstanceLogs.fulfilled, (state, action) => {
        state.status.logsStatus = "succeeded";
        state.items.logs = action.payload;
      })
      .addCase(fetchDbInstanceLogs.rejected, (state, action) => {
        state.status.logsStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //defaults (Defaults tab)
      .addCase(fetchDbInstanceDefaults.pending, (state) => {
        state.status.defaultsStatus = "loading";
      })
      .addCase(fetchDbInstanceDefaults.fulfilled, (state, action) => {
        state.status.defaultsStatus = "succeeded";
        state.items.defaults = action.payload;
      })
      .addCase(fetchDbInstanceDefaults.rejected, (state, action) => {
        state.status.defaultsStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //root access status
      .addCase(fetchDbInstanceRootStatus.pending, (state) => {
        state.status.rootStatusStatus = "loading";
      })
      .addCase(fetchDbInstanceRootStatus.fulfilled, (state, action) => {
        state.status.rootStatusStatus = "succeeded";
        state.items.rootStatus = action.payload;
      })
      .addCase(fetchDbInstanceRootStatus.rejected, (state, action) => {
        state.status.rootStatusStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      //available configuration groups
      .addCase(fetchDbInstanceAvailableConfigGroups.pending, (state) => {
        state.status.availableConfigGroupsStatus = "loading";
      })
      .addCase(
        fetchDbInstanceAvailableConfigGroups.fulfilled,
        (state, action) => {
          state.status.availableConfigGroupsStatus = "succeeded";
          state.items.availableConfigGroups = action.payload;
        }
      )
      .addCase(
        fetchDbInstanceAvailableConfigGroups.rejected,
        (state, action) => {
          state.status.availableConfigGroupsStatus = "failed";
          state.error = (action.payload || action.error.message) as any;
        }
      )
      // promote replica details
      .addCase(getPromoteReplicaDetails.pending, (state) => {
        state.status.promoteReplicaDetailsStatus = "loading";
      })
      .addCase(getPromoteReplicaDetails.fulfilled, (state, action) => {
        state.status.promoteReplicaDetailsStatus = "succeeded";
        state.items.promoteReplicaDetails = action.payload;
      })
      .addCase(getPromoteReplicaDetails.rejected, (state, action) => {
        state.status.promoteReplicaDetailsStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // promote replica to source
      .addCase(promoteReplicaToSource.pending, (state) => {
        state.status.promoteReplicaToSourceStatus = "loading";
      })
      .addCase(promoteReplicaToSource.fulfilled, (state) => {
        state.status.promoteReplicaToSourceStatus = "succeeded";
      })
      .addCase(promoteReplicaToSource.rejected, (state, action) => {
        state.status.promoteReplicaToSourceStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // detach replica
      .addCase(detachReplica.pending, (state) => {
        state.status.detachReplicaStatus = "loading";
      })
      .addCase(detachReplica.fulfilled, (state) => {
        state.status.detachReplicaStatus = "succeeded";
      })
      .addCase(detachReplica.rejected, (state, action) => {
        state.status.detachReplicaStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // eject replica source
      .addCase(ejectReplicaSource.pending, (state) => {
        state.status.ejectReplicaSourceStatus = "loading";
      })
      .addCase(ejectReplicaSource.fulfilled, (state) => {
        state.status.ejectReplicaSourceStatus = "succeeded";
      })
      .addCase(ejectReplicaSource.rejected, (state, action) => {
        state.status.ejectReplicaSourceStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // update instance
      .addCase(updateInstance.pending, (state) => {
        state.status.updateInstanceStatus = "loading";
      })
      .addCase(updateInstance.fulfilled, (state) => {
        state.status.updateInstanceStatus = "succeeded";
      })
      .addCase(updateInstance.rejected, (state, action) => {
        state.status.updateInstanceStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // view log
      .addCase(viewDbInstanceLog.pending, (state) => {
        state.status.viewLogStatus = "loading";
      })
      .addCase(viewDbInstanceLog.fulfilled, (state, action) => {
        state.status.viewLogStatus = "succeeded";
        state.items.viewLog = action.payload;
      })
      .addCase(viewDbInstanceLog.rejected, (state, action) => {
        state.status.viewLogStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // download log
      .addCase(downloadDbInstanceLog.pending, (state) => {
        state.status.downloadLogStatus = "loading";
      })
      .addCase(downloadDbInstanceLog.fulfilled, (state) => {
        state.status.downloadLogStatus = "succeeded";
      })
      .addCase(downloadDbInstanceLog.rejected, (state, action) => {
        state.status.downloadLogStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      });
  },
});

export const {
  resetInstanceList,
  resetInstancePageStatus,
  resetState,
} = dbInstanceSlice.actions;
export default dbInstanceSlice.reducer;