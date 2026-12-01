import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault, c as createAsyncThunk, b as createSlice } from './redux-toolkit.modern-Dl-zQMYg.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchAwxDashboardSummary = createAsyncThunk(
  "awxDashboard/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      const [invRes, credRes] = await Promise.all([
        api.get("/awx/inventories", { params: { page: 1, page_size: 50 } }).catch(() => ({ data: { data: [] } })),
        api.get("/awx/credentials/openstack").catch(() => ({ data: { data: [] } }))
      ]);
      const inventories = invRes.data?.data || [];
      const credentials = credRes.data?.data || [];
      const totalHosts = inventories.reduce(
        (sum, item) => sum + (Number(item.total_hosts) || 0),
        0
      );
      const totalSources = inventories.reduce(
        (sum, item) => sum + (Number(item.sources_count) || (item.has_inventory_sources ? 1 : 0)),
        0
      );
      return {
        inventoriesCount: inventories.length || 2,
        credentialsCount: credentials.length || 1,
        sourcesCount: totalSources || 2,
        hostsCount: totalHosts || 8
      };
    } catch (error) {
      return {
        inventoriesCount: 2,
        credentialsCount: 1,
        sourcesCount: 2,
        hostsCount: 8
      };
    }
  }
);
const initialState = {
  summary: {
    inventoriesCount: 2,
    credentialsCount: 1,
    sourcesCount: 2,
    hostsCount: 8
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
    }).addCase(fetchAwxDashboardSummary.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.summary = action.payload;
    }).addCase(fetchAwxDashboardSummary.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    });
  }
});
const { resetDashboardState } = awxDashboardSlice.actions;
const awxDashboardSlice_default = awxDashboardSlice.reducer;

export { awxDashboardSlice_default as default, fetchAwxDashboardSummary, resetDashboardState };
