import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B_jdv9Jf.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchBackupStrategiesList = createAsyncThunk(
  "backupStrategies/fetchList",
  async (dataItemType = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/backup_strategies", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch Backup Strategies list"
      );
    }
  }
);
const createBackupStrategy = createAsyncThunk(
  "backupStrategies/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/trove/backup_strategies", payload, {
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
const deleteBackupStrategy = createAsyncThunk(
  "backupStrategies/delete",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/backup_strategies/${payload.instance_id}`, {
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
const initialState = {
  items: {
    backupStrategiesList: null
  },
  status: {
    backupStrategiesListStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    createBackupStrategyStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    deleteBackupStrategyStatus: "idle"
    // 'idle' | 'loading' | 'succeeded' | 'failed'
  },
  error: null
};
const backupStrategiesSlice = createSlice({
  name: "backupStrategies",
  initialState,
  reducers: {
    resetBackupStrategiesList: (state) => {
      state.items = {
        ...state.items,
        backupStrategiesList: null
      };
      state.status = {
        ...state.status,
        backupStrategiesListStatus: "idle",
        createBackupStrategyStatus: "idle",
        deleteBackupStrategyStatus: "idle"
      };
    },
    resetBackupStrategiesPageStatus: (state) => {
      state.status.createBackupStrategyStatus = "idle";
      state.status.deleteBackupStrategyStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBackupStrategiesList.pending, (state) => {
      state.status.backupStrategiesListStatus = "loading";
    }).addCase(fetchBackupStrategiesList.fulfilled, (state, action) => {
      state.status.backupStrategiesListStatus = "succeeded";
      state.items.backupStrategiesList = action.payload;
    }).addCase(fetchBackupStrategiesList.rejected, (state, action) => {
      state.status.backupStrategiesListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createBackupStrategy.pending, (state) => {
      state.status.createBackupStrategyStatus = "loading";
    }).addCase(createBackupStrategy.fulfilled, (state) => {
      state.status.createBackupStrategyStatus = "succeeded";
    }).addCase(createBackupStrategy.rejected, (state, action) => {
      state.status.createBackupStrategyStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(deleteBackupStrategy.pending, (state) => {
      state.status.deleteBackupStrategyStatus = "loading";
    }).addCase(deleteBackupStrategy.fulfilled, (state) => {
      state.status.deleteBackupStrategyStatus = "succeeded";
    }).addCase(deleteBackupStrategy.rejected, (state, action) => {
      state.status.deleteBackupStrategyStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetBackupStrategiesList, resetBackupStrategiesPageStatus } = backupStrategiesSlice.actions;
const backupStrategiesSlice_default = backupStrategiesSlice.reducer;

export { createBackupStrategy, backupStrategiesSlice_default as default, deleteBackupStrategy, fetchBackupStrategiesList, resetBackupStrategiesList, resetBackupStrategiesPageStatus };
