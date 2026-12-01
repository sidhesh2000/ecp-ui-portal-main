import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchDbInstanceDetail = createAsyncThunk(
  "dbInstanceDetail/fetchDetail",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/detail`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance detail");
    }
  }
);
const fetchDbInstanceUsers = createAsyncThunk(
  "dbInstanceDetail/fetchUsers",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/users`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance users");
    }
  }
);
const fetchDbInstanceDatabases = createAsyncThunk(
  "dbInstanceDetail/fetchDatabases",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/databases`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance databases");
    }
  }
);
const fetchDbInstanceBackups = createAsyncThunk(
  "dbInstanceDetail/fetchBackups",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/backups`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance backups");
    }
  }
);
const fetchDbInstanceLogs = createAsyncThunk(
  "dbInstanceDetail/fetchLogs",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/logs`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance logs");
    }
  }
);
const fetchDbInstanceDefaults = createAsyncThunk(
  "dbInstanceDetail/fetchDefaults",
  async (instanceId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/defaults`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance defaults");
    }
  }
);
const initialState = {
  items: {
    instanceDetail: null,
    users: null,
    databases: null,
    backups: null,
    logs: null,
    defaults: null
  },
  status: {
    instanceDetailStatus: "idle",
    usersStatus: "idle",
    databasesStatus: "idle",
    backupsStatus: "idle",
    logsStatus: "idle",
    defaultsStatus: "idle"
  },
  error: null
};
const dbInstanceDetailSlice = createSlice({
  name: "dbInstanceDetail",
  initialState,
  reducers: {
    resetDetailState: (state) => {
      state.items = {
        instanceDetail: null,
        users: null,
        databases: null,
        backups: null,
        logs: null,
        defaults: null
      };
      state.status = {
        instanceDetailStatus: "idle",
        usersStatus: "idle",
        databasesStatus: "idle",
        backupsStatus: "idle",
        logsStatus: "idle",
        defaultsStatus: "idle"
      };
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDbInstanceDetail.pending, (state) => {
      state.status.instanceDetailStatus = "loading";
    }).addCase(fetchDbInstanceDetail.fulfilled, (state, action) => {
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
    });
  }
});
const { resetDetailState } = dbInstanceDetailSlice.actions;
const dbInstanceDetailsSlice = dbInstanceDetailSlice.reducer;

export { dbInstanceDetailsSlice as default, fetchDbInstanceBackups, fetchDbInstanceDatabases, fetchDbInstanceDefaults, fetchDbInstanceDetail, fetchDbInstanceLogs, fetchDbInstanceUsers, resetDetailState };
