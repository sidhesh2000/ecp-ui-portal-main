import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault, c as createAsyncThunk, b as createSlice } from './redux-toolkit.modern-Dl-zQMYg.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchAwxProjectOrganization = createAsyncThunk(
  "awxInventory/fetchProjectOrganization",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/project-organization", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch AWX project organization";
      return rejectWithValue(msg);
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
        params: { page, page_size: pageSize },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      return { items: Array.isArray(items) ? items : [], total: total || 0 };
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch AWX inventories";
      return rejectWithValue(msg);
    }
  }
);
const fetchAwxInventoryDetail = createAsyncThunk(
  "awxInventory/fetchDetail",
  async (inventoryId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/inventories/${inventoryId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch inventory details";
      return rejectWithValue(msg);
    }
  }
);
const createAwxInventory = createAsyncThunk(
  "awxInventory/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/awx/inventories", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to create inventory";
      return rejectWithValue(msg);
    }
  }
);
const initialState = {
  items: {
    projectOrganization: null,
    inventoriesList: [],
    totalInventories: 0,
    selectedInventory: null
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
      state.items.inventoriesList = [];
      state.items.totalInventories = 0;
      state.items.selectedInventory = null;
      state.items.projectOrganization = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAwxProjectOrganization.pending, (state) => {
      state.status.projectOrgStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxProjectOrganization.fulfilled, (state, action) => {
      state.status.projectOrgStatus = "succeeded";
      state.items.projectOrganization = action.payload;
    }).addCase(fetchAwxProjectOrganization.rejected, (state, action) => {
      state.status.projectOrgStatus = "failed";
      state.error = action.payload || action.error?.message;
    }).addCase(fetchAwxInventoriesList.pending, (state) => {
      state.status.inventoriesListStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxInventoriesList.fulfilled, (state, action) => {
      state.status.inventoriesListStatus = "succeeded";
      state.items.inventoriesList = action.payload.items || [];
      state.items.totalInventories = action.payload.total || 0;
    }).addCase(fetchAwxInventoriesList.rejected, (state, action) => {
      state.status.inventoriesListStatus = "failed";
      state.items.inventoriesList = [];
      state.items.totalInventories = 0;
      state.error = action.payload || action.error?.message;
    }).addCase(fetchAwxInventoryDetail.pending, (state) => {
      state.status.inventoryDetailStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxInventoryDetail.fulfilled, (state, action) => {
      state.status.inventoryDetailStatus = "succeeded";
      state.items.selectedInventory = action.payload;
    }).addCase(fetchAwxInventoryDetail.rejected, (state, action) => {
      state.status.inventoryDetailStatus = "failed";
      state.items.selectedInventory = null;
      state.error = action.payload || action.error?.message;
    }).addCase(createAwxInventory.pending, (state) => {
      state.status.createInventoryStatus = "loading";
      state.error = null;
    }).addCase(createAwxInventory.fulfilled, (state, action) => {
      state.status.createInventoryStatus = "succeeded";
      if (action.payload) {
        state.items.inventoriesList.unshift(action.payload);
        state.items.totalInventories += 1;
      }
    }).addCase(createAwxInventory.rejected, (state, action) => {
      state.status.createInventoryStatus = "failed";
      state.error = action.payload || action.error?.message;
    });
  }
});
const { resetInventoryPageStatus, resetAllInventoryState } = awxInventorySlice.actions;
const awxInventorySlice_default = awxInventorySlice.reducer;

export { createAwxInventory, awxInventorySlice_default as default, fetchAwxInventoriesList, fetchAwxInventoryDetail, fetchAwxProjectOrganization, resetAllInventoryState, resetInventoryPageStatus };
