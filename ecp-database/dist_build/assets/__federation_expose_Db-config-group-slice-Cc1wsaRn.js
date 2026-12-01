import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B_jdv9Jf.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchDbConfigGroupDetail = createAsyncThunk(
  "dbConfigGroup/fetchDetail",
  async (configGroupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/trove/configuration_groups/${configGroupId}/detail`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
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
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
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
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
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
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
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
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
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
      state.error = null;
    },
    resetUpdateStatus: (state) => {
      state.updateStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDbConfigGroupDetail.pending, (state) => {
      state.detailStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupDetail.fulfilled, (state, action) => {
      state.detailStatus = "succeeded";
      state.configGroup = action.payload;
    }).addCase(fetchDbConfigGroupDetail.rejected, (state, action) => {
      state.detailStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbConfigGroupValues.pending, (state) => {
      state.valuesStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupValues.fulfilled, (state, action) => {
      state.valuesStatus = "succeeded";
      state.parameters = action.payload.parameters || [];
    }).addCase(fetchDbConfigGroupValues.rejected, (state, action) => {
      state.valuesStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbConfigGroupInstances.pending, (state) => {
      state.instancesStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupInstances.fulfilled, (state, action) => {
      state.instancesStatus = "succeeded";
      state.instances = action.payload.instances || [];
    }).addCase(fetchDbConfigGroupInstances.rejected, (state, action) => {
      state.instancesStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbConfigGroupAvailableParams.pending, (state) => {
      state.availableParamsStatus = "loading";
      state.error = null;
    }).addCase(fetchDbConfigGroupAvailableParams.fulfilled, (state, action) => {
      state.availableParamsStatus = "succeeded";
      state.availableParams = action.payload.parameters || [];
    }).addCase(fetchDbConfigGroupAvailableParams.rejected, (state, action) => {
      state.availableParamsStatus = "failed";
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
const dbConfigGroupSlice = dbConfigGroupDetailSlice.reducer;

export { dbConfigGroupSlice as default, fetchDbConfigGroupAvailableParams, fetchDbConfigGroupDetail, fetchDbConfigGroupInstances, fetchDbConfigGroupValues, resetState, resetUpdateStatus, updateDbConfigGroupValues };
