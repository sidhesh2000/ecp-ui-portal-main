import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B_jdv9Jf.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchDbConfigGroupDetail = createAsyncThunk(
  "dbConfigGroup/fetchDetail",
  async (configGroupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/detail`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchDbConfigGroupValues = createAsyncThunk(
  "dbConfigGroup/fetchValues",
  async (configGroupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/values`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchDbConfigGroupInstances = createAsyncThunk(
  "dbConfigGroup/fetchInstances",
  async (configGroupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/instances`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchDbConfigGroupAvailableParams = createAsyncThunk(
  "dbConfigGroup/fetchAvailableParams",
  async (configGroupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/available_parameters`, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const addConfigGroupParameter = createAsyncThunk(
  "dbConfigGroup/addParameter",
  async ({ configGroupId, name, value }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${configGroupId}/parameters`,
        { name, value },
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const applyConfigGroupChanges = createAsyncThunk(
  "dbConfigGroup/applyChanges",
  async ({ configGroupId, values }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${configGroupId}/apply_changes`,
        { values: values || {} },
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const discardConfigGroupChanges = createAsyncThunk(
  "dbConfigGroup/discardChanges",
  async (configGroupId, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${configGroupId}/discard_changes`,
        {},
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const deleteConfigGroupParameter = createAsyncThunk(
  "dbConfigGroup/deleteParameter",
  async ({ configGroupId, parameterName }, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/trove/configuration_groups/${configGroupId}/values/${parameterName}`,
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const detachConfigGroupFromInstance = createAsyncThunk(
  "dbConfigGroup/detachInstance",
  async ({ configGroupId, instanceId }, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/trove/configuration_groups/${configGroupId}/instances/${instanceId}`,
        { headers: { "Content-Type": "application/json;charset=utf-8" } }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const updateDbConfigGroupValues = createAsyncThunk(
  "dbConfigGroup/updateValues",
  async ({ configGroupId, values }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/trove/configuration_groups/${configGroupId}/values`, values, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const initialState = {
  configGroup: null,
  detailStatus: "idle",
  parameters: [],
  valuesStatus: "idle",
  instances: [],
  instancesStatus: "idle",
  availableParams: [],
  availableParamsStatus: "idle",
  updateStatus: "idle",
  actionStatus: "idle",
  error: null
};
const dbConfigGroupDetailSlice = createSlice({
  name: "dbConfigGroupDetail",
  initialState,
  reducers: {
    resetState: (state) => {
      state.configGroup = null;
      state.detailStatus = "idle";
      state.parameters = [];
      state.valuesStatus = "idle";
      state.instances = [];
      state.instancesStatus = "idle";
      state.availableParams = [];
      state.availableParamsStatus = "idle";
      state.updateStatus = "idle";
      state.actionStatus = "idle";
      state.error = null;
    },
    resetUpdateStatus: (state) => {
      state.updateStatus = "idle";
      state.actionStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDbConfigGroupDetail.pending, (state) => {
      state.detailStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupDetail.fulfilled, (state, action) => {
      state.detailStatus = "succeeded";
      state.configGroup = action.payload.data || null;
    }).addCase(fetchDbConfigGroupDetail.rejected, (state, action) => {
      state.detailStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbConfigGroupValues.pending, (state) => {
      state.valuesStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupValues.fulfilled, (state, action) => {
      state.valuesStatus = "succeeded";
      state.parameters = action.payload.data || [];
    }).addCase(fetchDbConfigGroupValues.rejected, (state, action) => {
      state.valuesStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbConfigGroupInstances.pending, (state) => {
      state.instancesStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupInstances.fulfilled, (state, action) => {
      state.instancesStatus = "succeeded";
      state.instances = action.payload.data || [];
    }).addCase(fetchDbConfigGroupInstances.rejected, (state, action) => {
      state.instancesStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbConfigGroupAvailableParams.pending, (state) => {
      state.availableParamsStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupAvailableParams.fulfilled, (state, action) => {
      state.availableParamsStatus = "succeeded";
      state.availableParams = action.payload.data || [];
    }).addCase(fetchDbConfigGroupAvailableParams.rejected, (state, action) => {
      state.availableParamsStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(addConfigGroupParameter.pending, (state) => {
      state.actionStatus = "loading";
    }).addCase(addConfigGroupParameter.fulfilled, (state) => {
      state.actionStatus = "succeeded";
    }).addCase(addConfigGroupParameter.rejected, (state, action) => {
      state.actionStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(applyConfigGroupChanges.pending, (state) => {
      state.updateStatus = "loading";
    }).addCase(applyConfigGroupChanges.fulfilled, (state) => {
      state.updateStatus = "succeeded";
    }).addCase(applyConfigGroupChanges.rejected, (state, action) => {
      state.updateStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(discardConfigGroupChanges.pending, (state) => {
      state.actionStatus = "loading";
    }).addCase(discardConfigGroupChanges.fulfilled, (state) => {
      state.actionStatus = "succeeded";
    }).addCase(discardConfigGroupChanges.rejected, (state, action) => {
      state.actionStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(deleteConfigGroupParameter.pending, (state) => {
      state.actionStatus = "loading";
    }).addCase(deleteConfigGroupParameter.fulfilled, (state) => {
      state.actionStatus = "succeeded";
    }).addCase(deleteConfigGroupParameter.rejected, (state, action) => {
      state.actionStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(detachConfigGroupFromInstance.pending, (state) => {
      state.actionStatus = "loading";
    }).addCase(detachConfigGroupFromInstance.fulfilled, (state) => {
      state.actionStatus = "succeeded";
    }).addCase(detachConfigGroupFromInstance.rejected, (state, action) => {
      state.actionStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(updateDbConfigGroupValues.pending, (state) => {
      state.updateStatus = "loading";
      state.error = null;
    }).addCase(updateDbConfigGroupValues.fulfilled, (state) => {
      state.updateStatus = "succeeded";
    }).addCase(updateDbConfigGroupValues.rejected, (state, action) => {
      state.updateStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetState, resetUpdateStatus } = dbConfigGroupDetailSlice.actions;
const dbConfigGroupDetailSlice_default = dbConfigGroupDetailSlice.reducer;

export { addConfigGroupParameter, applyConfigGroupChanges, dbConfigGroupDetailSlice_default as default, deleteConfigGroupParameter, detachConfigGroupFromInstance, discardConfigGroupChanges, fetchDbConfigGroupAvailableParams, fetchDbConfigGroupDetail, fetchDbConfigGroupInstances, fetchDbConfigGroupValues, resetState, resetUpdateStatus, updateDbConfigGroupValues };
