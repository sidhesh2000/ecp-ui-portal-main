import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

export interface CreateBackupPayload {
  name: string;
  instance_id: string;
  description?: string;
  parent_id?: string;
  swift_container_name?: string;
}

export interface DeleteBackupPayload {
  ids: string[];
}

export interface RestoreBackupPayload {
  backup_id: string;
  instance_name?: string;
  flavor_id?: string;
  datastore_id?: string;
  datastore_version_id?: string;
  volume_size?: number;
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
  databases?: any[];
  initial_user?: any;
}

// ------------------------------------------------------------
// Async Thunks
// ------------------------------------------------------------

// GET /trove/backups
export const fetchBackupList = createAsyncThunk(
  "dbBackups/fetchList",
  async (dataItemType: DataItemType = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/backups", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch DB Backups list"
      );
    }
  }
);

// GET /trove/backups/{id}
export const fetchBackupDetail = createAsyncThunk(
  "dbBackups/fetchDetail",
  async (backupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/backups/${backupId}/detail`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch Backup details"
      );
    }
  }
);

// POST /trove/backups
export const createBackup = createAsyncThunk(
  "dbBackups/create",
  async (payload: CreateBackupPayload, { rejectWithValue }) => {
    try {
      const response = await api.post("/trove/backups", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

// DELETE /trove/backups/{backup_id}
export const deleteBackup = createAsyncThunk(
  "dbBackups/delete",
  async (payload: DeleteBackupPayload, { rejectWithValue }) => {
    try {
      const deletePromises = payload.ids.map((id) =>
        api.delete(`/trove/backups/${id}`, {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        })
      );
      const results = await Promise.all(deletePromises);
      return results[0]?.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

// POST /trove/instances (Restore from Backup)
export const restoreBackup = createAsyncThunk(
  "dbBackups/restore",
  async (payload: RestoreBackupPayload, { rejectWithValue }) => {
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

// Initial State
const initialState = {
  items: {
    backupList: null as any,
    backupDetail: null as any,
  },
  status: {
    backupListStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    backupDetailStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    createBackupStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    deleteBackupStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    restoreBackupStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  },
  error: null as any,
};

const dbBackupSlice = createSlice({
  name: "dbBackup",
  initialState,
  reducers: {
    resetBackupList: (state) => {
      state.items = {
        ...state.items,
        backupList: null,
      };
      state.status = {
        ...state.status,
        backupListStatus: "idle",
        createBackupStatus: "idle",
        deleteBackupStatus: "idle",
        restoreBackupStatus: "idle",
      };
    },
    resetBackupPageStatus: (state) => {
      state.status.createBackupStatus = "idle";
      state.status.deleteBackupStatus = "idle";
      state.status.restoreBackupStatus = "idle";
    },
    resetState: (state) => {
      state.items = {
        ...state.items,
        backupDetail: null,
      };
      state.status = {
        ...state.status,
        backupDetailStatus: "idle",
      };
    },
  },
  extraReducers: (builder) => {
    builder
      // Listing backups list
      .addCase(fetchBackupList.pending, (state) => {
        state.status.backupListStatus = "loading";
      })
      .addCase(fetchBackupList.fulfilled, (state, action) => {
        state.status.backupListStatus = "succeeded";
        state.items.backupList = action.payload;
      })
      .addCase(fetchBackupList.rejected, (state, action) => {
        state.status.backupListStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // Backup detail
      .addCase(fetchBackupDetail.pending, (state) => {
        state.status.backupDetailStatus = "loading";
      })
      .addCase(fetchBackupDetail.fulfilled, (state, action) => {
        state.status.backupDetailStatus = "succeeded";
        state.items.backupDetail = action.payload;
      })
      .addCase(fetchBackupDetail.rejected, (state, action) => {
        state.status.backupDetailStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // Creating backup
      .addCase(createBackup.pending, (state) => {
        state.status.createBackupStatus = "loading";
      })
      .addCase(createBackup.fulfilled, (state) => {
        state.status.createBackupStatus = "succeeded";
      })
      .addCase(createBackup.rejected, (state, action) => {
        state.status.createBackupStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // Deleting backup(s)
      .addCase(deleteBackup.pending, (state) => {
        state.status.deleteBackupStatus = "loading";
      })
      .addCase(deleteBackup.fulfilled, (state) => {
        state.status.deleteBackupStatus = "succeeded";
      })
      .addCase(deleteBackup.rejected, (state, action) => {
        state.status.deleteBackupStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // Restoring backup
      .addCase(restoreBackup.pending, (state) => {
        state.status.restoreBackupStatus = "loading";
      })
      .addCase(restoreBackup.fulfilled, (state) => {
        state.status.restoreBackupStatus = "succeeded";
      })
      .addCase(restoreBackup.rejected, (state, action) => {
        state.status.restoreBackupStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      });
  },
});

export const { resetBackupList, resetBackupPageStatus, resetState } =
  dbBackupSlice.actions;
export default dbBackupSlice.reducer;