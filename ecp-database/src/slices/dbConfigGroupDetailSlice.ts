// src/slices/dbConfigGroupDetailSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';

// ─── Thunks ───────────────────────────────────────────────────────────────

export const fetchDbConfigGroupDetail = createAsyncThunk(
  'dbConfigGroup/fetchDetail',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/detail`, {
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
      });
      return response.data; // full response: { data, status, error }
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchDbConfigGroupValues = createAsyncThunk(
  'dbConfigGroup/fetchValues',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/values`, {
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchDbConfigGroupInstances = createAsyncThunk(
  'dbConfigGroup/fetchInstances',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/instances`, {
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchDbConfigGroupAvailableParams = createAsyncThunk(
  'dbConfigGroup/fetchAvailableParams',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/available_parameters`, {
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addConfigGroupParameter = createAsyncThunk(
  'dbConfigGroup/addParameter',
  async (
    { configGroupId, name, value }: { configGroupId: string; name: string; value: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${configGroupId}/parameters`,
        { name, value },
        { headers: { 'Content-Type': 'application/json;charset=utf-8' } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const applyConfigGroupChanges = createAsyncThunk(
  'dbConfigGroup/applyChanges',
  async (
    { configGroupId, values }: { configGroupId: string; values: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${configGroupId}/apply_changes`,
        { values: values || {} },
        { headers: { 'Content-Type': 'application/json;charset=utf-8' } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const discardConfigGroupChanges = createAsyncThunk(
  'dbConfigGroup/discardChanges',
  async (configGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${configGroupId}/discard_changes`,
        {},
        { headers: { 'Content-Type': 'application/json;charset=utf-8' } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteConfigGroupParameter = createAsyncThunk(
  'dbConfigGroup/deleteParameter',
  async (
    { configGroupId, parameterName }: { configGroupId: string; parameterName: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.delete(
        `/trove/configuration_groups/${configGroupId}/values/${parameterName}`,
        { headers: { 'Content-Type': 'application/json;charset=utf-8' } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const detachConfigGroupFromInstance = createAsyncThunk(
  'dbConfigGroup/detachInstance',
  async (
    { configGroupId, instanceId }: { configGroupId: string; instanceId: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.delete(
        `/trove/configuration_groups/${configGroupId}/instances/${instanceId}`,
        { headers: { 'Content-Type': 'application/json;charset=utf-8' } }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateDbConfigGroupValues = createAsyncThunk(
  'dbConfigGroup/updateValues',
  async ({ configGroupId, values }: { configGroupId: string; values: any }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/trove/configuration_groups/${configGroupId}/values`, values, {
        headers: { 'Content-Type': 'application/json;charset=utf-8' },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ─── State ────────────────────────────────────────────────────────────────

interface ConfigGroupDetailState {
  configGroup: any | null;
  detailStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  parameters: any[];         // array of { name, value }
  valuesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  instances: any[];
  instancesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  availableParams: any[]; // array of { name, type, min, max, restart_required }
  availableParamsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  updateStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  actionStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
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
  actionStatus: 'idle',
  error: null,
};

// ─── Slice ────────────────────────────────────────────────────────────────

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
      state.actionStatus = 'idle';
      state.error = null;
    },
    resetUpdateStatus: (state) => {
      state.updateStatus = 'idle';
      state.actionStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // Detail
      .addCase(fetchDbConfigGroupDetail.pending, (state) => {
        state.detailStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupDetail.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.configGroup = action.payload.data || null; // extract data
      })
      .addCase(fetchDbConfigGroupDetail.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Values
      .addCase(fetchDbConfigGroupValues.pending, (state) => {
        state.valuesStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupValues.fulfilled, (state, action) => {
        state.valuesStatus = 'succeeded';
        state.parameters = action.payload.data || []; // array of { name, value }
      })
      .addCase(fetchDbConfigGroupValues.rejected, (state, action) => {
        state.valuesStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Instances
      .addCase(fetchDbConfigGroupInstances.pending, (state) => {
        state.instancesStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupInstances.fulfilled, (state, action) => {
        state.instancesStatus = 'succeeded';
        state.instances = action.payload.data || [];
      })
      .addCase(fetchDbConfigGroupInstances.rejected, (state, action) => {
        state.instancesStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Available parameters
      .addCase(fetchDbConfigGroupAvailableParams.pending, (state) => {
        state.availableParamsStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDbConfigGroupAvailableParams.fulfilled, (state, action) => {
        state.availableParamsStatus = 'succeeded';
        // Keep the full parameter metadata objects ({ name, type, min, max,
        // restart_required }) as returned by the API - do NOT collapse to
        // just names, or downstream UI (datatype column, value validation)
        // loses the information it needs.
        state.availableParams = action.payload.data || [];
      })
      .addCase(fetchDbConfigGroupAvailableParams.rejected, (state, action) => {
        state.availableParamsStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Add parameter
      .addCase(addConfigGroupParameter.pending, (state) => {
        state.actionStatus = 'loading';
      })
      .addCase(addConfigGroupParameter.fulfilled, (state) => {
        state.actionStatus = 'succeeded';
      })
      .addCase(addConfigGroupParameter.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Apply changes
      .addCase(applyConfigGroupChanges.pending, (state) => {
        state.updateStatus = 'loading';
      })
      .addCase(applyConfigGroupChanges.fulfilled, (state) => {
        state.updateStatus = 'succeeded';
      })
      .addCase(applyConfigGroupChanges.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Discard changes
      .addCase(discardConfigGroupChanges.pending, (state) => {
        state.actionStatus = 'loading';
      })
      .addCase(discardConfigGroupChanges.fulfilled, (state) => {
        state.actionStatus = 'succeeded';
      })
      .addCase(discardConfigGroupChanges.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Delete parameter
      .addCase(deleteConfigGroupParameter.pending, (state) => {
        state.actionStatus = 'loading';
      })
      .addCase(deleteConfigGroupParameter.fulfilled, (state) => {
        state.actionStatus = 'succeeded';
      })
      .addCase(deleteConfigGroupParameter.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Detach instance
      .addCase(detachConfigGroupFromInstance.pending, (state) => {
        state.actionStatus = 'loading';
      })
      .addCase(detachConfigGroupFromInstance.fulfilled, (state) => {
        state.actionStatus = 'succeeded';
      })
      .addCase(detachConfigGroupFromInstance.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || action.error.message;
      })
      // Update
      .addCase(updateDbConfigGroupValues.pending, (state) => {
        state.updateStatus = 'loading';
        state.error = null;
      })
      .addCase(updateDbConfigGroupValues.fulfilled, (state) => {
        state.updateStatus = 'succeeded';
      })
      .addCase(updateDbConfigGroupValues.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export const { resetState, resetUpdateStatus } = dbConfigGroupDetailSlice.actions;
export default dbConfigGroupDetailSlice.reducer;