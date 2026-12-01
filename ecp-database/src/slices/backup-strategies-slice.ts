import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

export interface CreateBackupStrategyPayload {
  instance_id: string;
  swift_container_name: string;
}

export interface DeleteBackupStrategyPayload {
  instance_id: string;
}

// ------------------------------------------------------------
// Async Thunks
// ------------------------------------------------------------

// GET /trove/backup_strategies
export const fetchBackupStrategiesList = createAsyncThunk(
  "backupStrategies/fetchList",
  async (dataItemType: DataItemType = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/backup_strategies", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch Backup Strategies list"
      );
    }
  }
);

// POST /trove/backup_strategies
export const createBackupStrategy = createAsyncThunk(
  "backupStrategies/create",
  async (payload: CreateBackupStrategyPayload, { rejectWithValue }) => {
    try {
      const response = await api.post("/trove/backup_strategies", payload, {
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

// DELETE /trove/backup_strategies/{instance_id}
export const deleteBackupStrategy = createAsyncThunk(
  "backupStrategies/delete",
  async (payload: DeleteBackupStrategyPayload, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/trove/backup_strategies/${payload.instance_id}`, {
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

// Initial State
const initialState = {
  items: {
    backupStrategiesList: null as any,
  },
  status: {
    backupStrategiesListStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    createBackupStrategyStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    deleteBackupStrategyStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  },
  error: null as any,
};

const backupStrategiesSlice = createSlice({
  name: "backupStrategies",
  initialState,
  reducers: {
    resetBackupStrategiesList: (state) => {
      state.items = {
        ...state.items,
        backupStrategiesList: null,
      };
      state.status = {
        ...state.status,
        backupStrategiesListStatus: "idle",
        createBackupStrategyStatus: "idle",
        deleteBackupStrategyStatus: "idle",
      };
    },
    resetBackupStrategiesPageStatus: (state) => {
      state.status.createBackupStrategyStatus = "idle";
      state.status.deleteBackupStrategyStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      // Listing backup strategies
      .addCase(fetchBackupStrategiesList.pending, (state) => {
        state.status.backupStrategiesListStatus = "loading";
      })
      .addCase(fetchBackupStrategiesList.fulfilled, (state, action) => {
        state.status.backupStrategiesListStatus = "succeeded";
        state.items.backupStrategiesList = action.payload;
      })
      .addCase(fetchBackupStrategiesList.rejected, (state, action) => {
        state.status.backupStrategiesListStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // Creating backup strategy
      .addCase(createBackupStrategy.pending, (state) => {
        state.status.createBackupStrategyStatus = "loading";
      })
      .addCase(createBackupStrategy.fulfilled, (state) => {
        state.status.createBackupStrategyStatus = "succeeded";
      })
      .addCase(createBackupStrategy.rejected, (state, action) => {
        state.status.createBackupStrategyStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      })
      // Deleting backup strategy
      .addCase(deleteBackupStrategy.pending, (state) => {
        state.status.deleteBackupStrategyStatus = "loading";
      })
      .addCase(deleteBackupStrategy.fulfilled, (state) => {
        state.status.deleteBackupStrategyStatus = "succeeded";
      })
      .addCase(deleteBackupStrategy.rejected, (state, action) => {
        state.status.deleteBackupStrategyStatus = "failed";
        state.error = (action.payload || action.error.message) as any;
      });
  },
});

export const { resetBackupStrategiesList, resetBackupStrategiesPageStatus } =
  backupStrategiesSlice.actions;
export default backupStrategiesSlice.reducer;
