import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchDbInstanceList = createAsyncThunk(
  "dbInstances/fetchList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/instances", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch DB Instances data"
      );
    }
  }
);
const createDbInstance = createAsyncThunk(
  "dbInstances/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/trove/instances", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      if (response.data?.error || response.data?.status?.code && response.data?.status?.code >= 400) {
        return rejectWithValue(response.data);
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const deleteDbInstance = createAsyncThunk(
  "dbInstances/delete",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to delete DB Instance");
    }
  }
);
const fetchDbInstanceDetail = createAsyncThunk(
  "dbInstances/fetchDetail",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/detail`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      console.log("✅ API response for detail:", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance detail"
      );
    }
  }
);
const fetchDbInstanceUsers = createAsyncThunk(
  "dbInstances/fetchUsers",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/users`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance users"
      );
    }
  }
);
const fetchDbInstanceUserAccess = createAsyncThunk(
  "dbInstances/fetchUserAccess",
  async ({ instanceId, userName }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/users/${userName}/access`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch user access"
      );
    }
  }
);
const fetchDbInstanceDatabases = createAsyncThunk(
  "dbInstances/fetchDatabases",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/databases`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance databases"
      );
    }
  }
);
const fetchDbInstanceBackups = createAsyncThunk(
  "dbInstances/fetchBackups",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/backups`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance backups"
      );
    }
  }
);
const fetchDbInstanceLogs = createAsyncThunk(
  "dbInstances/fetchLogs",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/logs`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance logs"
      );
    }
  }
);
const fetchDbInstanceDefaults = createAsyncThunk(
  "dbInstances/fetchDefaults",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/defaults`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch instance defaults"
      );
    }
  }
);
const fetchDbInstanceRootStatus = createAsyncThunk(
  "dbInstances/fetchRootStatus",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/manage_root_access`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch root access status"
      );
    }
  }
);
const fetchDbInstanceAvailableConfigGroups = createAsyncThunk(
  "dbInstances/fetchAvailableConfigGroups",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/trove/instances/${instanceId}/available_configuration_groups`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch available configuration groups"
      );
    }
  }
);
const resizeDbVolume = createAsyncThunk(
  "dbInstances/resizeVolume",
  async ({ instanceId, new_size }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/resize_volume`, { new_size: Number(new_size) }, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to resize volume");
    }
  }
);
const resizeDbInstance = createAsyncThunk(
  "dbInstances/resizeInstance",
  async ({ instanceId, flavor_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/resize_instance`, { flavor_id }, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to resize instance flavor");
    }
  }
);
const restartDbInstance = createAsyncThunk(
  "dbInstances/restartInstance",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/restart_instance`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to restart instance");
    }
  }
);
const attachDbConfiguration = createAsyncThunk(
  "dbInstances/attachConfiguration",
  async ({ instanceId, configuration_id }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/trove/instances/${instanceId}/configuration`, { configuration_id }, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to attach configuration group");
    }
  }
);
const detachDbConfiguration = createAsyncThunk(
  "dbInstances/detachConfiguration",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/configuration`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to detach configuration group");
    }
  }
);
const enableDbRootAccess = createAsyncThunk(
  "dbInstances/enableRootAccess",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/root/enable`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to enable root access");
    }
  }
);
const disableDbRootAccess = createAsyncThunk(
  "dbInstances/disableRootAccess",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/root/disable`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to disable root access");
    }
  }
);
const createDbInstanceBackup = createAsyncThunk(
  "dbInstances/createBackup",
  async ({ instanceId, name, description, parent_id, swift_container_name }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/trove/instances/${instanceId}/backups`,
        { name, description, parent_id, swift_container_name },
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to create database backup");
    }
  }
);
const deleteDbInstanceBackup = createAsyncThunk(
  "dbInstances/deleteBackup",
  async ({ instanceId, backupId }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/backups/${backupId}`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to delete backup");
    }
  }
);
const createDbInsideInstance = createAsyncThunk(
  "dbInstances/createDbInsideInstance",
  async ({ instanceId, name, character_set, collation }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/databases`, { name, character_set, collation }, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to create database inside instance");
    }
  }
);
const deleteDbInsideInstance = createAsyncThunk(
  "dbInstances/deleteDbInsideInstance",
  async ({ instanceId, databaseName }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/databases/${databaseName}`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to delete database inside instance");
    }
  }
);
const createDbUser = createAsyncThunk(
  "dbInstances/createDbUser",
  async ({ instanceId, name, password, host, databases }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/users`, { name, password, host, databases }, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to create database user");
    }
  }
);
const editDbUser = createAsyncThunk(
  "dbInstances/editDbUser",
  async ({
    instanceId,
    current_name,
    current_host,
    new_name,
    new_password,
    new_host
  }, { rejectWithValue }) => {
    try {
      const response = await api.put(
        `/trove/instances/${instanceId}/users`,
        {
          current_name,
          current_host,
          new_name,
          new_password,
          new_host
        },
        {
          headers: { "Content-Type": "application/json;charset=utf-8" }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to edit database user");
    }
  }
);
const deleteDbUser = createAsyncThunk(
  "dbInstances/deleteDbUser",
  async ({ instanceId, userName }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/instances/${instanceId}/users/${userName}`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to delete database user");
    }
  }
);
const grantDbUserAccess = createAsyncThunk(
  "dbInstances/grantDbUserAccess",
  async ({ instanceId, userName, userHost, databaseName }, { rejectWithValue }) => {
    try {
      const response = await api.put(
        `/trove/instances/${instanceId}/users/${userName}/hosts/${userHost || "localhost"}/access/${databaseName}`,
        {},
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to grant user database access");
    }
  }
);
const revokeDbUserAccess = createAsyncThunk(
  "dbInstances/revokeDbUserAccess",
  async ({ instanceId, userName, userHost, databaseName }, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/trove/instances/${instanceId}/users/${userName}/hosts/${userHost || "localhost"}/access/${databaseName}`,
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to revoke user database access");
    }
  }
);
const publishDbInstanceLog = createAsyncThunk(
  "dbInstances/publishLog",
  async ({ instanceId, logName }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/publish`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to publish log");
    }
  }
);
const enableDbInstanceLog = createAsyncThunk(
  "dbInstances/enableLog",
  async ({ instanceId, logName }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/enable`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to enable log");
    }
  }
);
const disableDbInstanceLog = createAsyncThunk(
  "dbInstances/disableLog",
  async ({ instanceId, logName }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/disable`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to disable log");
    }
  }
);
const discardDbInstanceLog = createAsyncThunk(
  "dbInstances/discardLog",
  async ({ instanceId, logName }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/logs/${logName}/discard`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to discard log");
    }
  }
);
const viewDbInstanceLog = createAsyncThunk(
  "dbInstances/viewLog",
  async ({ instanceId, logName, logLength }, { rejectWithValue }) => {
    try {
      const params = {};
      if (logLength !== void 0) {
        params.log_length = logLength;
      }
      const response = await api.get(`/trove/instances/${instanceId}/logs/${logName}/view`, {
        params,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to view log");
    }
  }
);
const downloadDbInstanceLog = createAsyncThunk(
  "dbInstances/downloadLog",
  async ({ instanceId, logName }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/logs/${logName}/download`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to download log");
    }
  }
);
const downloadBackupFromSwift = createAsyncThunk(
  "dbInstances/downloadBackup",
  async (backupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/backups/${backupId}/download`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to download backup");
    }
  }
);
const getPromoteReplicaDetails = createAsyncThunk(
  "dbInstances/getPromoteReplicaDetails",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/promote_replica/details`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to get promote replica details");
    }
  }
);
const promoteReplicaToSource = createAsyncThunk(
  "dbInstances/promoteReplicaToSource",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/promote_replica_source`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to promote replica to source");
    }
  }
);
const detachReplica = createAsyncThunk(
  "dbInstances/detachReplica",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/detach_replica`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to detach replica");
    }
  }
);
const ejectReplicaSource = createAsyncThunk(
  "dbInstances/ejectReplicaSource",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/trove/instances/${instanceId}/eject_replica_source`, {}, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to eject replica source");
    }
  }
);
const updateInstance = createAsyncThunk(
  "dbInstances/updateInstance",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.put(`/trove/instances/${payload.instance_id}`, {
        name: payload.name,
        allowed_cidrs: payload.allowed_cidrs
      }, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to update instance");
    }
  }
);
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
    viewLog: null
  },
  status: {
    instanceListStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    createInstanceStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    deleteInstanceStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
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
    downloadLogStatus: "idle"
  },
  error: null
};
const dbInstanceSlice = createSlice({
  name: "dbInstance",
  initialState,
  reducers: {
    resetInstanceList: (state) => {
      state.items = {
        ...state.items,
        instanceList: null
      };
      state.status = {
        ...state.status,
        instanceListStatus: "idle",
        createInstanceStatus: "idle",
        deleteInstanceStatus: "idle"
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
        viewLog: null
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
        downloadLogStatus: "idle"
      };
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDbInstanceList.pending, (state) => {
      state.status.instanceListStatus = "loading";
    }).addCase(fetchDbInstanceList.fulfilled, (state, action) => {
      state.status.instanceListStatus = "succeeded";
      state.items.instanceList = action.payload;
    }).addCase(fetchDbInstanceList.rejected, (state, action) => {
      state.status.instanceListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createDbInstance.pending, (state) => {
      state.status.createInstanceStatus = "loading";
    }).addCase(createDbInstance.fulfilled, (state) => {
      state.status.createInstanceStatus = "succeeded";
    }).addCase(createDbInstance.rejected, (state, action) => {
      state.status.createInstanceStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(deleteDbInstance.pending, (state) => {
      state.status.deleteInstanceStatus = "loading";
    }).addCase(deleteDbInstance.fulfilled, (state) => {
      state.status.deleteInstanceStatus = "succeeded";
    }).addCase(deleteDbInstance.rejected, (state, action) => {
      state.status.deleteInstanceStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceDetail.pending, (state) => {
      state.status.instanceDetailStatus = "loading";
    }).addCase(fetchDbInstanceDetail.fulfilled, (state, action) => {
      console.log("🔥 REDUCER received detail payload:", action.payload);
      state.status.instanceDetailStatus = "succeeded";
      state.items.instanceDetail = action.payload;
    }).addCase(fetchDbInstanceDetail.rejected, (state, action) => {
      state.status.instanceDetailStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceUsers.pending, (state) => {
      state.status.usersStatus = "loading";
    }).addCase(fetchDbInstanceUsers.fulfilled, (state, action) => {
      state.status.usersStatus = "succeeded";
      state.items.users = action.payload;
    }).addCase(fetchDbInstanceUsers.rejected, (state, action) => {
      state.status.usersStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceUserAccess.pending, (state) => {
      state.status.userAccessStatus = "loading";
    }).addCase(fetchDbInstanceUserAccess.fulfilled, (state, action) => {
      state.status.userAccessStatus = "succeeded";
      state.items.userAccess = action.payload;
    }).addCase(fetchDbInstanceUserAccess.rejected, (state, action) => {
      state.status.userAccessStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceDatabases.pending, (state) => {
      state.status.databasesStatus = "loading";
    }).addCase(fetchDbInstanceDatabases.fulfilled, (state, action) => {
      state.status.databasesStatus = "succeeded";
      state.items.databases = action.payload;
    }).addCase(fetchDbInstanceDatabases.rejected, (state, action) => {
      state.status.databasesStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceBackups.pending, (state) => {
      state.status.backupsStatus = "loading";
    }).addCase(fetchDbInstanceBackups.fulfilled, (state, action) => {
      state.status.backupsStatus = "succeeded";
      state.items.backups = action.payload;
    }).addCase(fetchDbInstanceBackups.rejected, (state, action) => {
      state.status.backupsStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceLogs.pending, (state) => {
      state.status.logsStatus = "loading";
    }).addCase(fetchDbInstanceLogs.fulfilled, (state, action) => {
      state.status.logsStatus = "succeeded";
      state.items.logs = action.payload;
    }).addCase(fetchDbInstanceLogs.rejected, (state, action) => {
      state.status.logsStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceDefaults.pending, (state) => {
      state.status.defaultsStatus = "loading";
    }).addCase(fetchDbInstanceDefaults.fulfilled, (state, action) => {
      state.status.defaultsStatus = "succeeded";
      state.items.defaults = action.payload;
    }).addCase(fetchDbInstanceDefaults.rejected, (state, action) => {
      state.status.defaultsStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceRootStatus.pending, (state) => {
      state.status.rootStatusStatus = "loading";
    }).addCase(fetchDbInstanceRootStatus.fulfilled, (state, action) => {
      state.status.rootStatusStatus = "succeeded";
      state.items.rootStatus = action.payload;
    }).addCase(fetchDbInstanceRootStatus.rejected, (state, action) => {
      state.status.rootStatusStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbInstanceAvailableConfigGroups.pending, (state) => {
      state.status.availableConfigGroupsStatus = "loading";
    }).addCase(
      fetchDbInstanceAvailableConfigGroups.fulfilled,
      (state, action) => {
        state.status.availableConfigGroupsStatus = "succeeded";
        state.items.availableConfigGroups = action.payload;
      }
    ).addCase(
      fetchDbInstanceAvailableConfigGroups.rejected,
      (state, action) => {
        state.status.availableConfigGroupsStatus = "failed";
        state.error = action.payload || action.error.message;
      }
    ).addCase(getPromoteReplicaDetails.pending, (state) => {
      state.status.promoteReplicaDetailsStatus = "loading";
    }).addCase(getPromoteReplicaDetails.fulfilled, (state, action) => {
      state.status.promoteReplicaDetailsStatus = "succeeded";
      state.items.promoteReplicaDetails = action.payload;
    }).addCase(getPromoteReplicaDetails.rejected, (state, action) => {
      state.status.promoteReplicaDetailsStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(promoteReplicaToSource.pending, (state) => {
      state.status.promoteReplicaToSourceStatus = "loading";
    }).addCase(promoteReplicaToSource.fulfilled, (state) => {
      state.status.promoteReplicaToSourceStatus = "succeeded";
    }).addCase(promoteReplicaToSource.rejected, (state, action) => {
      state.status.promoteReplicaToSourceStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(detachReplica.pending, (state) => {
      state.status.detachReplicaStatus = "loading";
    }).addCase(detachReplica.fulfilled, (state) => {
      state.status.detachReplicaStatus = "succeeded";
    }).addCase(detachReplica.rejected, (state, action) => {
      state.status.detachReplicaStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(ejectReplicaSource.pending, (state) => {
      state.status.ejectReplicaSourceStatus = "loading";
    }).addCase(ejectReplicaSource.fulfilled, (state) => {
      state.status.ejectReplicaSourceStatus = "succeeded";
    }).addCase(ejectReplicaSource.rejected, (state, action) => {
      state.status.ejectReplicaSourceStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(updateInstance.pending, (state) => {
      state.status.updateInstanceStatus = "loading";
    }).addCase(updateInstance.fulfilled, (state) => {
      state.status.updateInstanceStatus = "succeeded";
    }).addCase(updateInstance.rejected, (state, action) => {
      state.status.updateInstanceStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(viewDbInstanceLog.pending, (state) => {
      state.status.viewLogStatus = "loading";
    }).addCase(viewDbInstanceLog.fulfilled, (state, action) => {
      state.status.viewLogStatus = "succeeded";
      state.items.viewLog = action.payload;
    }).addCase(viewDbInstanceLog.rejected, (state, action) => {
      state.status.viewLogStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(downloadDbInstanceLog.pending, (state) => {
      state.status.downloadLogStatus = "loading";
    }).addCase(downloadDbInstanceLog.fulfilled, (state) => {
      state.status.downloadLogStatus = "succeeded";
    }).addCase(downloadDbInstanceLog.rejected, (state, action) => {
      state.status.downloadLogStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetInstanceList,
  resetInstancePageStatus,
  resetState
} = dbInstanceSlice.actions;
const dbInstanceSlice_default = dbInstanceSlice.reducer;

export { attachDbConfiguration, createDbInsideInstance, createDbInstance, createDbInstanceBackup, createDbUser, dbInstanceSlice_default as default, deleteDbInsideInstance, deleteDbInstance, deleteDbInstanceBackup, deleteDbUser, detachDbConfiguration, detachReplica, disableDbInstanceLog, disableDbRootAccess, discardDbInstanceLog, downloadBackupFromSwift, downloadDbInstanceLog, editDbUser, ejectReplicaSource, enableDbInstanceLog, enableDbRootAccess, fetchDbInstanceAvailableConfigGroups, fetchDbInstanceBackups, fetchDbInstanceDatabases, fetchDbInstanceDefaults, fetchDbInstanceDetail, fetchDbInstanceList, fetchDbInstanceLogs, fetchDbInstanceRootStatus, fetchDbInstanceUserAccess, fetchDbInstanceUsers, getPromoteReplicaDetails, grantDbUserAccess, promoteReplicaToSource, publishDbInstanceLog, resetInstanceList, resetInstancePageStatus, resetState, resizeDbInstance, resizeDbVolume, restartDbInstance, revokeDbUserAccess, updateInstance, viewDbInstanceLog };
