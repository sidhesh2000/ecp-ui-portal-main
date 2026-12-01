import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchBackupList = createAsyncThunk(
  "dbBackups/fetchList",
  async (dataItemType = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/backups", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch DB Backups list"
      );
    }
  }
);
const fetchBackupDetail = createAsyncThunk(
  "dbBackups/fetchDetail",
  async (backupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/backups/${backupId}/detail`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch Backup details"
      );
    }
  }
);
const createBackup = createAsyncThunk(
  "dbBackups/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/trove/backups", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const deleteBackup = createAsyncThunk(
  "dbBackups/delete",
  async (payload, { rejectWithValue }) => {
    try {
      const deletePromises = payload.ids.map(
        (id) => api.delete(`/trove/backups/${id}`, {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        })
      );
      const results = await Promise.all(deletePromises);
      return results[0]?.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const restoreBackup = createAsyncThunk(
  "dbBackups/restore",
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
const initialState = {
  items: {
    backupList: null,
    backupDetail: null
  },
  status: {
    backupListStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    backupDetailStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    createBackupStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    deleteBackupStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    restoreBackupStatus: "idle"
    // 'idle' | 'loading' | 'succeeded' | 'failed'
  },
  error: null
};
const dbBackupSlice = createSlice({
  name: "dbBackup",
  initialState,
  reducers: {
    resetBackupList: (state) => {
      state.items = {
        ...state.items,
        backupList: null
      };
      state.status = {
        ...state.status,
        backupListStatus: "idle",
        createBackupStatus: "idle",
        deleteBackupStatus: "idle",
        restoreBackupStatus: "idle"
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
        backupDetail: null
      };
      state.status = {
        ...state.status,
        backupDetailStatus: "idle"
      };
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBackupList.pending, (state) => {
      state.status.backupListStatus = "loading";
    }).addCase(fetchBackupList.fulfilled, (state, action) => {
      state.status.backupListStatus = "succeeded";
      state.items.backupList = action.payload;
    }).addCase(fetchBackupList.rejected, (state, action) => {
      state.status.backupListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchBackupDetail.pending, (state) => {
      state.status.backupDetailStatus = "loading";
    }).addCase(fetchBackupDetail.fulfilled, (state, action) => {
      state.status.backupDetailStatus = "succeeded";
      state.items.backupDetail = action.payload;
    }).addCase(fetchBackupDetail.rejected, (state, action) => {
      state.status.backupDetailStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createBackup.pending, (state) => {
      state.status.createBackupStatus = "loading";
    }).addCase(createBackup.fulfilled, (state) => {
      state.status.createBackupStatus = "succeeded";
    }).addCase(createBackup.rejected, (state, action) => {
      state.status.createBackupStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(deleteBackup.pending, (state) => {
      state.status.deleteBackupStatus = "loading";
    }).addCase(deleteBackup.fulfilled, (state) => {
      state.status.deleteBackupStatus = "succeeded";
    }).addCase(deleteBackup.rejected, (state, action) => {
      state.status.deleteBackupStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(restoreBackup.pending, (state) => {
      state.status.restoreBackupStatus = "loading";
    }).addCase(restoreBackup.fulfilled, (state) => {
      state.status.restoreBackupStatus = "succeeded";
    }).addCase(restoreBackup.rejected, (state, action) => {
      state.status.restoreBackupStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetBackupList, resetBackupPageStatus, resetState } = dbBackupSlice.actions;
const dbBackupSlice_default = dbBackupSlice.reducer;

export { createBackup, dbBackupSlice_default as default, deleteBackup, fetchBackupDetail, fetchBackupList, resetBackupList, resetBackupPageStatus, resetState, restoreBackup };
