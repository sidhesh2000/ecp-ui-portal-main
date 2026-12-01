import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault, c as createAsyncThunk, b as createSlice } from './redux-toolkit.modern-Dl-zQMYg.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchAwxInventorySources = createAsyncThunk(
  "awxSourceHost/fetchSources",
  async (inventoryId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/inventories/${inventoryId}/sources`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      return Array.isArray(items) ? items : [];
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch inventory sources";
      return rejectWithValue(msg);
    }
  }
);
const createAwxInventorySource = createAsyncThunk(
  "awxSourceHost/createSource",
  async ({
    inventoryId,
    payload
  }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/awx/inventories/${inventoryId}/sources/openstack`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to create inventory source";
      return rejectWithValue(msg);
    }
  }
);
const syncAwxInventorySource = createAsyncThunk(
  "awxSourceHost/syncSource",
  async ({ inventoryId, sourceId }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/awx/inventories/${inventoryId}/sources/${sourceId}/sync`, {}, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to trigger inventory sync";
      return rejectWithValue(msg);
    }
  }
);
const fetchAwxSyncStatus = createAsyncThunk(
  "awxSourceHost/fetchSyncStatus",
  async ({
    inventoryId,
    sourceId,
    updateId
  }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/awx/inventories/${inventoryId}/sources/${sourceId}/sync/${updateId}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch sync status";
      return rejectWithValue(msg);
    }
  }
);
const fetchAwxInventoryHosts = createAsyncThunk(
  "awxSourceHost/fetchHosts",
  async ({
    inventoryId,
    page = 1,
    pageSize = 50
  }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/inventories/${inventoryId}/hosts`, {
        params: { page, page_size: pageSize },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      const parsed = items.map((h) => {
        let vars = {};
        if (typeof h.variables === "string") {
          try {
            vars = JSON.parse(h.variables);
          } catch {
            vars = {};
          }
        }
        return { ...h, parsedVariables: vars };
      });
      return { items: Array.isArray(parsed) ? parsed : [], total: total || 0 };
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch inventory hosts";
      return rejectWithValue(msg);
    }
  }
);
const initialState = {
  items: {
    sourcesList: [],
    hostsList: [],
    totalHosts: 0,
    lastSyncResult: null
  },
  status: {
    sourcesListStatus: "idle",
    createSourceStatus: "idle",
    syncSourceStatus: "idle",
    syncStatusStatus: "idle",
    hostsListStatus: "idle"
  },
  error: null
};
const awxSourceHostSlice = createSlice({
  name: "awxSourceHost",
  initialState,
  reducers: {
    resetSourceHostStatus: (state) => {
      state.status.createSourceStatus = "idle";
      state.status.syncSourceStatus = "idle";
      state.status.syncStatusStatus = "idle";
      state.error = null;
    },
    resetAllSourceHostState: (state) => {
      state.status = {
        sourcesListStatus: "idle",
        createSourceStatus: "idle",
        syncSourceStatus: "idle",
        syncStatusStatus: "idle",
        hostsListStatus: "idle"
      };
      state.items.sourcesList = [];
      state.items.hostsList = [];
      state.items.totalHosts = 0;
      state.items.lastSyncResult = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAwxInventorySources.pending, (state) => {
      state.status.sourcesListStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxInventorySources.fulfilled, (state, action) => {
      state.status.sourcesListStatus = "succeeded";
      state.items.sourcesList = action.payload || [];
    }).addCase(fetchAwxInventorySources.rejected, (state, action) => {
      state.status.sourcesListStatus = "failed";
      state.items.sourcesList = [];
      state.error = action.payload || action.error?.message;
    }).addCase(createAwxInventorySource.pending, (state) => {
      state.status.createSourceStatus = "loading";
      state.error = null;
    }).addCase(createAwxInventorySource.fulfilled, (state, action) => {
      state.status.createSourceStatus = "succeeded";
      if (action.payload) {
        state.items.sourcesList.push(action.payload);
      }
    }).addCase(createAwxInventorySource.rejected, (state, action) => {
      state.status.createSourceStatus = "failed";
      state.error = action.payload || action.error?.message;
    }).addCase(syncAwxInventorySource.pending, (state) => {
      state.status.syncSourceStatus = "loading";
      state.error = null;
    }).addCase(syncAwxInventorySource.fulfilled, (state, action) => {
      state.status.syncSourceStatus = "succeeded";
    }).addCase(syncAwxInventorySource.rejected, (state, action) => {
      state.status.syncSourceStatus = "failed";
      state.error = action.payload || action.error?.message;
    }).addCase(fetchAwxSyncStatus.pending, (state) => {
      state.status.syncStatusStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxSyncStatus.fulfilled, (state, action) => {
      state.status.syncStatusStatus = "succeeded";
      state.items.lastSyncResult = action.payload;
    }).addCase(fetchAwxSyncStatus.rejected, (state, action) => {
      state.status.syncStatusStatus = "failed";
      state.error = action.payload || action.error?.message;
    }).addCase(fetchAwxInventoryHosts.pending, (state) => {
      state.status.hostsListStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxInventoryHosts.fulfilled, (state, action) => {
      state.status.hostsListStatus = "succeeded";
      state.items.hostsList = action.payload.items || [];
      state.items.totalHosts = action.payload.total || 0;
    }).addCase(fetchAwxInventoryHosts.rejected, (state, action) => {
      state.status.hostsListStatus = "failed";
      state.items.hostsList = [];
      state.items.totalHosts = 0;
      state.error = action.payload || action.error?.message;
    });
  }
});
const { resetSourceHostStatus, resetAllSourceHostState } = awxSourceHostSlice.actions;
const awxSourceHostSlice_default = awxSourceHostSlice.reducer;

export { createAwxInventorySource, awxSourceHostSlice_default as default, fetchAwxInventoryHosts, fetchAwxInventorySources, fetchAwxSyncStatus, resetAllSourceHostState, resetSourceHostStatus, syncAwxInventorySource };
