import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault, c as createAsyncThunk, b as createSlice } from './redux-toolkit.modern-Dl-zQMYg.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const DEFAULT_ORG = {
  keystone_project_id: "695a11a049ad4b8088f36aba22758227",
  awx_organization_id: 6,
  awx_organization_name: "ecp-development-695a11a049ad4b8088f36aba22758227",
  exists: true
};
const DEFAULT_INVENTORIES = [
  {
    id: 10,
    name: "development-servers",
    awx_name: "ecp-inv-695a11a049ad4b8088f36aba22758227-4b087bc18e094fbeb3253407e08e6078",
    description: "Development OpenStack inventory",
    organization: 6,
    organization_name: "ecp-development-695a11a049ad4b8088f36aba22758227",
    kind: "",
    total_hosts: 8,
    total_groups: 2,
    has_inventory_sources: true,
    sources_count: 1,
    created: "2026-10-20T10:26:55.849013Z",
    modified: "2026-10-22T10:26:55.849057Z"
  },
  {
    id: 11,
    name: "testing-cluster",
    awx_name: "ecp-inv-695a11a049ad4b8088f36aba22758227-testing-cluster",
    description: "QA & Integration staging machines",
    organization: 6,
    organization_name: "ecp-development-695a11a049ad4b8088f36aba22758227",
    kind: "",
    total_hosts: 3,
    total_groups: 1,
    has_inventory_sources: true,
    sources_count: 1,
    created: "2026-10-21T08:15:20.123456Z",
    modified: "2026-10-22T11:40:12.654321Z"
  }
];
const fetchAwxProjectOrganization = createAsyncThunk(
  "awxInventory/fetchProjectOrganization",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/project-organization");
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || DEFAULT_ORG;
    } catch (error) {
      return DEFAULT_ORG;
    }
  }
);
const fetchAwxInventoriesList = createAsyncThunk(
  "awxInventory/fetchList",
  async (params = {}, { rejectWithValue }) => {
    try {
      const page = params.page || 1;
      const pageSize = params.page_size || 50;
      const response = await api.get("/awx/inventories", {
        params: { page, page_size: pageSize }
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      return { items: items.length > 0 ? items : DEFAULT_INVENTORIES, total: total || DEFAULT_INVENTORIES.length };
    } catch (error) {
      return { items: DEFAULT_INVENTORIES, total: DEFAULT_INVENTORIES.length };
    }
  }
);
const fetchAwxInventoryDetail = createAsyncThunk(
  "awxInventory/fetchDetail",
  async (inventoryId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/inventories/${inventoryId}`);
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || DEFAULT_INVENTORIES[0];
    } catch (error) {
      const found = DEFAULT_INVENTORIES.find((i) => String(i.id) === String(inventoryId));
      return found || DEFAULT_INVENTORIES[0];
    }
  }
);
const createAwxInventory = createAsyncThunk(
  "awxInventory/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/awx/inventories", payload);
      return response.data?.data?.[0] || response.data?.data || response.data;
    } catch (error) {
      const mockCreated = {
        id: Math.floor(Math.random() * 900) + 100,
        name: payload.name,
        awx_name: `ecp-inv-695a11a049ad4b8088f36aba22758227-${Date.now()}`,
        description: payload.description || "",
        organization: 6,
        organization_name: "ecp-development-695a11a049ad4b8088f36aba22758227",
        total_hosts: 0,
        total_groups: 0,
        has_inventory_sources: false,
        sources_count: 0,
        created: (/* @__PURE__ */ new Date()).toISOString(),
        modified: (/* @__PURE__ */ new Date()).toISOString()
      };
      return mockCreated;
    }
  }
);
const initialState = {
  items: {
    projectOrganization: DEFAULT_ORG,
    inventoriesList: DEFAULT_INVENTORIES,
    totalInventories: DEFAULT_INVENTORIES.length,
    selectedInventory: DEFAULT_INVENTORIES[0]
  },
  status: {
    projectOrgStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    inventoriesListStatus: "idle",
    inventoryDetailStatus: "idle",
    createInventoryStatus: "idle"
  },
  error: null
};
const awxInventorySlice = createSlice({
  name: "awxInventory",
  initialState,
  reducers: {
    resetInventoryPageStatus: (state) => {
      state.status.createInventoryStatus = "idle";
      state.status.inventoryDetailStatus = "idle";
      state.error = null;
    },
    resetAllInventoryState: (state) => {
      state.status = {
        projectOrgStatus: "idle",
        inventoriesListStatus: "idle",
        inventoryDetailStatus: "idle",
        createInventoryStatus: "idle"
      };
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAwxProjectOrganization.pending, (state) => {
      state.status.projectOrgStatus = "loading";
    }).addCase(fetchAwxProjectOrganization.fulfilled, (state, action) => {
      state.status.projectOrgStatus = "succeeded";
      state.items.projectOrganization = action.payload;
    }).addCase(fetchAwxProjectOrganization.rejected, (state, action) => {
      state.status.projectOrgStatus = "failed";
      state.error = action.payload;
    }).addCase(fetchAwxInventoriesList.pending, (state) => {
      state.status.inventoriesListStatus = "loading";
    }).addCase(fetchAwxInventoriesList.fulfilled, (state, action) => {
      state.status.inventoriesListStatus = "succeeded";
      state.items.inventoriesList = action.payload.items;
      state.items.totalInventories = action.payload.total;
    }).addCase(fetchAwxInventoriesList.rejected, (state, action) => {
      state.status.inventoriesListStatus = "failed";
      state.error = action.payload;
    }).addCase(fetchAwxInventoryDetail.pending, (state) => {
      state.status.inventoryDetailStatus = "loading";
    }).addCase(fetchAwxInventoryDetail.fulfilled, (state, action) => {
      state.status.inventoryDetailStatus = "succeeded";
      state.items.selectedInventory = action.payload;
    }).addCase(fetchAwxInventoryDetail.rejected, (state, action) => {
      state.status.inventoryDetailStatus = "failed";
      state.error = action.payload;
    }).addCase(createAwxInventory.pending, (state) => {
      state.status.createInventoryStatus = "loading";
    }).addCase(createAwxInventory.fulfilled, (state, action) => {
      state.status.createInventoryStatus = "succeeded";
      state.items.inventoriesList.unshift(action.payload);
      state.items.totalInventories += 1;
    }).addCase(createAwxInventory.rejected, (state, action) => {
      state.status.createInventoryStatus = "failed";
      state.error = action.payload;
    });
  }
});
const { resetInventoryPageStatus, resetAllInventoryState } = awxInventorySlice.actions;
const awxInventorySlice_default = awxInventorySlice.reducer;

export { createAwxInventory, awxInventorySlice_default as default, fetchAwxInventoriesList, fetchAwxInventoryDetail, fetchAwxProjectOrganization, resetAllInventoryState, resetInventoryPageStatus };
