import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault, c as createAsyncThunk, b as createSlice } from './redux-toolkit.modern-Dl-zQMYg.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchAwxDashboardSummary = createAsyncThunk(
  "awxDashboard/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      const [invRes, credRes] = await Promise.all([
        api.get("/awx/inventories", {
          params: { page: 1, page_size: 100 },
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }),
        api.get("/awx/credentials/openstack", {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        })
      ]);
      const inventories = invRes.data?.data || (Array.isArray(invRes.data) ? invRes.data : []);
      const credentials = credRes.data?.data || (Array.isArray(credRes.data) ? credRes.data : []);
      const sum = (items, key) => items.reduce((acc, item) => acc + (Number(item[key]) || 0), 0);
      const latest = (items, key) => items.length ? new Date(Math.max(...items.map((i) => new Date(i[key]).getTime()))).toISOString() : null;
      const withSources = inventories.filter((i) => i.has_inventory_sources).length;
      return {
        inventoriesCount: invRes.data?.meta?.total ?? inventories.length,
        organization: inventories[0]?.organization ?? null,
        inventoriesLastModified: latest(inventories, "modified"),
        credentialsCount: credRes.data?.meta?.total ?? credentials.length,
        credentialTypeId: credentials[0]?.credential_type ?? null,
        credentialsLastModified: latest(credentials, "modified"),
        sourcesWith: withSources,
        sourcesWithout: inventories.length - withSources,
        hostsCount: sum(inventories, "total_hosts"),
        groupsCount: sum(inventories, "total_groups")
      };
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to load dashboard summary";
      return rejectWithValue(msg);
    }
  }
);
const initialState = {
  summary: {
    inventoriesCount: 0,
    organization: null,
    inventoriesLastModified: null,
    credentialsCount: 0,
    credentialTypeId: null,
    credentialsLastModified: null,
    sourcesWith: 0,
    sourcesWithout: 0,
    hostsCount: 0,
    groupsCount: 0
  },
  status: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};
const awxDashboardSlice = createSlice({
  name: "awxDashboard",
  initialState,
  reducers: {
    resetDashboardState: (state) => {
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAwxDashboardSummary.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchAwxDashboardSummary.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.summary = action.payload;
    }).addCase(fetchAwxDashboardSummary.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error?.message;
    });
  }
});
const { resetDashboardState } = awxDashboardSlice.actions;
const awxDashboardSlice_default = awxDashboardSlice.reducer;

export { awxDashboardSlice_default as default, fetchAwxDashboardSummary, resetDashboardState };
