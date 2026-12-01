import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B_jdv9Jf.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  // full response object { data: [...], meta, status }
  listStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  createStatus: "idle",
  deleteStatus: "idle",
  updateStatus: "idle",
  replicateStatus: "idle",
  error: null
};
const fetchConfigGroupList = createAsyncThunk(
  "configGroups/fetchList",
  async (payload = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/configuration_groups", {
        params: payload,
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch");
    }
  }
);
const createConfigGroup = createAsyncThunk(
  "configGroups/create",
  async (payload, { rejectWithValue }) => {
    try {
      const body = {
        name: payload.name,
        datastore_type: payload.datastore_type || payload.datastore_id || "",
        datastore_version: payload.datastore_version || payload.datastore_version_id || "",
        description: payload.description || ""
      };
      const response = await api.post("/trove/configuration_groups", body, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const deleteConfigGroup = createAsyncThunk(
  "configGroups/delete",
  async (payload, { rejectWithValue }) => {
    try {
      const deletePromises = payload.ids.map(
        (configuration_group_id) => api.delete(`/trove/configuration_groups/${configuration_group_id}`, {
          headers: { "Content-Type": "application/json;charset=utf-8" }
        })
      );
      const results = await Promise.all(deletePromises);
      return results[0]?.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const updateConfigGroup = createAsyncThunk(
  "configGroups/update",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.put(
        `/trove/configuration_groups/${payload.configuration_id}`,
        {
          name: payload.name,
          description: payload.description
        },
        {
          headers: { "Content-Type": "application/json;charset=utf-8" }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const replicateConfigGroup = createAsyncThunk(
  "configGroups/replicate",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${payload.configuration_id}/replicate`,
        {
          name: payload.name,
          description: payload.description
        },
        {
          headers: { "Content-Type": "application/json;charset=utf-8" }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const configGroupSlice = createSlice({
  name: "configGroup",
  initialState,
  reducers: {
    resetConfigGroupList: (state) => {
      state.items = null;
      state.listStatus = "idle";
      state.createStatus = "idle";
      state.deleteStatus = "idle";
      state.updateStatus = "idle";
      state.replicateStatus = "idle";
      state.error = null;
    },
    resetConfigGroupPageStatus: (state) => {
      state.createStatus = "idle";
      state.deleteStatus = "idle";
      state.updateStatus = "idle";
      state.replicateStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchConfigGroupList.pending, (state) => {
      state.listStatus = "loading";
    }).addCase(fetchConfigGroupList.fulfilled, (state, action) => {
      state.listStatus = "succeeded";
      state.items = action.payload;
    }).addCase(fetchConfigGroupList.rejected, (state, action) => {
      state.listStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createConfigGroup.pending, (state) => {
      state.createStatus = "loading";
    }).addCase(createConfigGroup.fulfilled, (state) => {
      state.createStatus = "succeeded";
    }).addCase(createConfigGroup.rejected, (state, action) => {
      state.createStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(deleteConfigGroup.pending, (state) => {
      state.deleteStatus = "loading";
    }).addCase(deleteConfigGroup.fulfilled, (state) => {
      state.deleteStatus = "succeeded";
    }).addCase(deleteConfigGroup.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(updateConfigGroup.pending, (state) => {
      state.updateStatus = "loading";
    }).addCase(updateConfigGroup.fulfilled, (state) => {
      state.updateStatus = "succeeded";
    }).addCase(updateConfigGroup.rejected, (state, action) => {
      state.updateStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(replicateConfigGroup.pending, (state) => {
      state.replicateStatus = "loading";
    }).addCase(replicateConfigGroup.fulfilled, (state) => {
      state.replicateStatus = "succeeded";
    }).addCase(replicateConfigGroup.rejected, (state, action) => {
      state.replicateStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetConfigGroupList, resetConfigGroupPageStatus } = configGroupSlice.actions;
const configGroupSlice_default = configGroupSlice.reducer;

export { createConfigGroup, configGroupSlice_default as default, deleteConfigGroup, fetchConfigGroupList, replicateConfigGroup, resetConfigGroupList, resetConfigGroupPageStatus, updateConfigGroup };
