import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: [],
  policies: [],
  listStatus: "idle",
  createStatus: "idle",
  deleteStatus: "idle",
  policiesStatus: "idle",
  error: null
};
const fetchServerGroupList = createAsyncThunk(
  "compute/server-group/list",
  async (params, { rejectWithValue }) => {
    try {
      const url = params?.refresh ? `/server_group/server_groups?refresh=${params.refresh}` : "/server_group/server_groups";
      const response = await api.get(
        url,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch server groups"
      );
    }
  }
);
const createServerGroup = createAsyncThunk(
  "compute/server-group/create",
  async (newGroup, { rejectWithValue }) => {
    try {
      const payload = {
        name: newGroup.name,
        policy: newGroup.policy.toLowerCase().replace(/\s+/g, "-")
      };
      const response = await api.post(
        "/server_group/create_servergroup",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data?.data?.[0];
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to create server group"
      );
    }
  }
);
const fetchServerGroupPolicy = createAsyncThunk(
  "compute/server-group/policies",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/server_group/policy", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch server group policies"
      );
    }
  }
);
const deleteServerGroup = createAsyncThunk(
  "compute/server-group/delete",
  async (serverGroupId, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/server-groups/${serverGroupId}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      const deleted = response.data?.data?.[0];
      if (deleted?.id) {
        return { id: deleted.id };
      }
      return rejectWithValue("Invalid delete response");
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to delete server group"
      );
    }
  }
);
const serverGroupSlice = createSlice({
  name: "serverGroup",
  initialState,
  reducers: {
    resetServerGroupList: (state) => {
      state.items = [];
      state.listStatus = "idle";
      state.deleteStatus = "idle";
      state.error = null;
    },
    resetCreateStatus: (state) => {
      state.createStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchServerGroupList.pending, (state) => {
      state.listStatus = "loading";
    }).addCase(fetchServerGroupList.fulfilled, (state, action) => {
      state.listStatus = "succeeded";
      state.items = action.payload;
    }).addCase(fetchServerGroupList.rejected, (state, action) => {
      state.listStatus = "failed";
      state.error = action.payload || action.error.message || null;
    }).addCase(createServerGroup.pending, (state) => {
      state.createStatus = "loading";
    }).addCase(createServerGroup.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      if (action.payload) {
        state.items.unshift(action.payload);
      }
    }).addCase(createServerGroup.rejected, (state, action) => {
      state.createStatus = "failed";
      state.error = action.payload || action.error.message || null;
    }).addCase(fetchServerGroupPolicy.pending, (state) => {
      state.policiesStatus = "loading";
    }).addCase(fetchServerGroupPolicy.fulfilled, (state, action) => {
      state.policiesStatus = "succeeded";
      state.policies = action.payload;
    }).addCase(fetchServerGroupPolicy.rejected, (state, action) => {
      state.policiesStatus = "failed";
      state.error = action.payload || action.error.message || null;
    }).addCase(deleteServerGroup.pending, (state) => {
      state.deleteStatus = "loading";
    }).addCase(deleteServerGroup.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.items = state.items.filter(
        (item) => item.id !== action.payload.id
      );
    }).addCase(deleteServerGroup.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.error = action.payload || action.error.message || null;
    });
  }
});
const { resetServerGroupList, resetCreateStatus } = serverGroupSlice.actions;
const serverGroupListSlice = serverGroupSlice.reducer;

export { createServerGroup, serverGroupListSlice as default, deleteServerGroup, fetchServerGroupList, fetchServerGroupPolicy, resetCreateStatus, resetServerGroupList };
