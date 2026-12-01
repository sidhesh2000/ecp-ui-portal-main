// src/slices/db-config-group-detail-slice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';

// ------------------------------------------------------------------
// Thunks
// ------------------------------------------------------------------

// 1. Fetch configuration group details
export const fetchDbConfigGroupDetail = createAsyncThunk(
  'dbConfigGroup/fetchDetail',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/detail`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 2. Fetch configuration group values (parameters)
export const fetchDbConfigGroupValues = createAsyncThunk(
  'dbConfigGroup/fetchValues',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/values`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 3. Fetch instances using this configuration group
export const fetchDbConfigGroupInstances = createAsyncThunk(
  'dbConfigGroup/fetchInstances',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/instances`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 4. Fetch available parameters (parameters that can be added)
export const fetchDbConfigGroupAvailableParams = createAsyncThunk(
  'dbConfigGroup/fetchAvailableParams',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/available_parameters`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 5. Update configuration group values (parameters)
export const updateDbConfigGroupValues = createAsyncThunk(
  'dbConfigGroup/updateValues',
  async ({ configGroupId, values }: { configGroupId: string; values: any }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/trove/configuration_groups/${configGroupId}/values`, values, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ------------------------------------------------------------------
// State
// ------------------------------------------------------------------

interface ConfigGroupDetailState {
  // Detail
  configGroup: any | null;
  detailStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  // Values
  parameters: any[];
  valuesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  // Instances
  instances: any[];
  instancesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  // Available parameters
  availableParams: string[];
  availableParamsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  // Update
  updateStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  // Common error
  error: any;
}

const initialState: ConfigGroupDetailState = {
  configGroup: null,
  detailStatus: 'idle',
  parameters: [],
  valuesStatus: 'idle',
  instances: [],
  instancesStatus: 'idle',
  availableParams: [],
  availableParamsStatus: 'idle',
  updateStatus: 'idle',
  error: null,
};

// ------------------------------------------------------------------
// Slice
// ------------------------------------------------------------------

const dbConfigGroupDetailSlice = createSlice({
  name: 'dbConfigGroupDetail',
  initialState,
  reducers: {
    resetState: (state) => {
      state.configGroup = null;
      state.detailStatus = 'idle';
      state.parameters = [];
      state.valuesStatus = 'idle';
      state.instances = [];
      state.instancesStatus = 'idle';
      state.availableParams = [];
      state.availableParamsStatus = 'idle';
      state.updateStatus = 'idle';
      state.error = null;
    },
    resetUpdateStatus: (state) => {
      state.updateStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Detail ---
      .addCase(fetchDbConfigGroupDetail.pending, (state) => {
        state.detailStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupDetail.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.configGroup = action.payload;
      })
      .addCase(fetchDbConfigGroupDetail.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.error = action.payload || action.error.message;
      })

      // --- Values ---
      .addCase(fetchDbConfigGroupValues.pending, (state) => {
        state.valuesStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupValues.fulfilled, (state, action) => {
        state.valuesStatus = 'succeeded';
        // Assuming the API returns { parameters: [...] }
        state.parameters = action.payload.parameters || [];
      })
      .addCase(fetchDbConfigGroupValues.rejected, (state, action) => {
        state.valuesStatus = 'failed';
        state.error = action.payload || action.error.message;
      })

      // --- Instances ---
      .addCase(fetchDbConfigGroupInstances.pending, (state) => {
        state.instancesStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupInstances.fulfilled, (state, action) => {
        state.instancesStatus = 'succeeded';
        // Assuming the API returns { instances: [...] }
        state.instances = action.payload.instances || [];
      })
      .addCase(fetchDbConfigGroupInstances.rejected, (state, action) => {
        state.instancesStatus = 'failed';
        state.error = action.payload || action.error.message;
      })

      // --- Available Parameters ---
      .addCase(fetchDbConfigGroupAvailableParams.pending, (state) => {
        state.availableParamsStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupAvailableParams.fulfilled, (state, action) => {
        state.availableParamsStatus = 'succeeded';
        // Assuming the API returns { parameters: [...] }
        state.availableParams = action.payload.parameters || [];
      })
      .addCase(fetchDbConfigGroupAvailableParams.rejected, (state, action) => {
        state.availableParamsStatus = 'failed';
        state.error = action.payload || action.error.message;
      })

      // --- Update Values ---
      .addCase(updateDbConfigGroupValues.pending, (state) => {
        state.updateStatus = 'loading';
        state.error = null;
      })
      .addCase(updateDbConfigGroupValues.fulfilled, (state) => {
        state.updateStatus = 'succeeded';
        // We don't update parameters here; the component will refetch values if needed.
      })
      .addCase(updateDbConfigGroupValues.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export const { resetState, resetUpdateStatus } = dbConfigGroupDetailSlice.actions;
export default dbConfigGroupDetailSlice.reducer;