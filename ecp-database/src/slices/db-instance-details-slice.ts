import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

// ------------------------------------------------------------
// Async thunks for instance detail page
// ------------------------------------------------------------
export const fetchDbInstanceDetail = createAsyncThunk(
  "dbInstanceDetail/fetchDetail",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/detail`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance detail");
    }
  }
);

export const fetchDbInstanceUsers = createAsyncThunk(
  "dbInstanceDetail/fetchUsers",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/users`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance users");
    }
  }
);

export const fetchDbInstanceDatabases = createAsyncThunk(
  "dbInstanceDetail/fetchDatabases",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/databases`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance databases");
    }
  }
);

export const fetchDbInstanceBackups = createAsyncThunk(
  "dbInstanceDetail/fetchBackups",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/backups`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance backups");
    }
  }
);

export const fetchDbInstanceLogs = createAsyncThunk(
  "dbInstanceDetail/fetchLogs",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/logs`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance logs");
    }
  }
);

export const fetchDbInstanceDefaults = createAsyncThunk(
  "dbInstanceDetail/fetchDefaults",
  async (instanceId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/instances/${instanceId}/defaults`, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch instance defaults");
    }
  }
);

// ------------------------------------------------------------
// State
// ------------------------------------------------------------
const initialState = {
  items: {
    instanceDetail: null,
    users: null,
    databases: null,
    backups: null,
    logs: null,
    defaults: null,
  },
  status: {
    instanceDetailStatus: "idle",
    usersStatus: "idle",
    databasesStatus: "idle",
    backupsStatus: "idle",
    logsStatus: "idle",
    defaultsStatus: "idle",
  },
  error: null,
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
        defaults: null,
      };
      state.status = {
        instanceDetailStatus: "idle",
        usersStatus: "idle",
        databasesStatus: "idle",
        backupsStatus: "idle",
        logsStatus: "idle",
        defaultsStatus: "idle",
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Detail
      .addCase(fetchDbInstanceDetail.pending, (state) => {
        state.status.instanceDetailStatus = "loading";
      })
      .addCase(fetchDbInstanceDetail.fulfilled, (state, action) => {
        state.status.instanceDetailStatus = "succeeded";
        state.items.instanceDetail = action.payload;
      })
      .addCase(fetchDbInstanceDetail.rejected, (state, action) => {
        state.status.instanceDetailStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // Users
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
      // Databases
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
      // Backups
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
      // Logs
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
      // Defaults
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
      });
  },
});

export const { resetDetailState } = dbInstanceDetailSlice.actions;
export default dbInstanceDetailSlice.reducer;