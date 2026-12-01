// @ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

export interface ProjectOrganization {
  keystone_project_id: string;
  awx_organization_id: number;
  awx_organization_name: string;
  exists: boolean;
}

export interface AwxInventory {
  id: number;
  name: string;
  awx_name: string;
  description: string;
  organization: number;
  organization_name: string;
  kind?: string;
  total_hosts: number;
  total_groups: number;
  has_inventory_sources: boolean;
  created: string;
  modified: string;
  sources_count?: number;
}

// ─── ASYNC THUNKS ─────────────────────────────────────────────────────────────

// GET /awx/project-organization
export const fetchAwxProjectOrganization = createAsyncThunk(
  "awxInventory/fetchProjectOrganization",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/project-organization", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch AWX project organization";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/inventories?page=1&page_size=50
export const fetchAwxInventoriesList = createAsyncThunk(
  "awxInventory/fetchList",
  async (params: { page?: number; page_size?: number; refresh?: boolean } = {}, { rejectWithValue }) => {
    try {
      const page = params.page || 1;
      const pageSize = params.page_size || 25;
      const response = await api.get("/awx/inventories", {
        params: { page, page_size: pageSize },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      return { items: Array.isArray(items) ? items : [], total: total || 0 };
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch AWX inventories";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/inventories/{inventory_id}
export const fetchAwxInventoryDetail = createAsyncThunk(
  "awxInventory/fetchDetail",
  async (inventoryId: number | string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/inventories/${inventoryId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch inventory details";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/inventories
export const createAwxInventory = createAsyncThunk(
  "awxInventory/create",
  async (payload: { name: string; description: string }, { rejectWithValue }) => {
    try {
      const response = await api.post("/awx/inventories", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to create inventory";
      return rejectWithValue(msg);
    }
  }
);

// PATCH /awx/inventories/{inventory_id}
export const patchAwxInventory = createAsyncThunk(
  "awxInventory/patch",
  async (
    {
      inventoryId,
      payload,
    }: { inventoryId: number | string; payload: { name?: string; description?: string } },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patch(`/awx/inventories/${inventoryId}`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || { id: inventoryId, ...payload };
      return data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to update inventory";
      return rejectWithValue(msg);
    }
  }
);

// DELETE /awx/inventories/{inventory_id}
export const deleteAwxInventory = createAsyncThunk(
  "awxInventory/delete",
  async (inventoryId: number | string, { rejectWithValue }) => {
    try {
      await api.delete(`/awx/inventories/${inventoryId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return inventoryId;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to delete inventory";
      return rejectWithValue(msg);
    }
  }
);

// Initial State
const initialState = {
  items: {
    projectOrganization: null as ProjectOrganization | null,
    inventoriesList: [] as AwxInventory[],
    totalInventories: 0,
    selectedInventory: null as AwxInventory | null,
  },
  status: {
    projectOrgStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    inventoriesListStatus: "idle",
    inventoryDetailStatus: "idle",
    createInventoryStatus: "idle",
    patchInventoryStatus: "idle",
    deleteInventoryStatus: "idle",
  },
  error: null as any,
};

const awxInventorySlice = createSlice({
  name: "awxInventory",
  initialState,
  reducers: {
    resetInventoryPageStatus: (state) => {
      state.status.createInventoryStatus = "idle";
      state.status.patchInventoryStatus = "idle";
      state.status.deleteInventoryStatus = "idle";
      state.status.inventoryDetailStatus = "idle";
      state.error = null;
    },
    resetAllInventoryState: (state) => {
      state.status = {
        projectOrgStatus: "idle",
        inventoriesListStatus: "idle",
        inventoryDetailStatus: "idle",
        createInventoryStatus: "idle",
        patchInventoryStatus: "idle",
        deleteInventoryStatus: "idle",
      };
      state.items.inventoriesList = [];
      state.items.totalInventories = 0;
      state.items.selectedInventory = null;
      state.items.projectOrganization = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Project Organization
      .addCase(fetchAwxProjectOrganization.pending, (state) => {
        state.status.projectOrgStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxProjectOrganization.fulfilled, (state, action) => {
        state.status.projectOrgStatus = "succeeded";
        state.items.projectOrganization = action.payload;
      })
      .addCase(fetchAwxProjectOrganization.rejected, (state, action) => {
        state.status.projectOrgStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Inventories List
      .addCase(fetchAwxInventoriesList.pending, (state) => {
        state.status.inventoriesListStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxInventoriesList.fulfilled, (state, action) => {
        state.status.inventoriesListStatus = "succeeded";
        state.items.inventoriesList = action.payload.items || [];
        state.items.totalInventories = action.payload.total || 0;
      })
      .addCase(fetchAwxInventoriesList.rejected, (state, action) => {
        state.status.inventoriesListStatus = "failed";
        state.items.inventoriesList = [];
        state.items.totalInventories = 0;
        state.error = action.payload || action.error?.message;
      })

      // Inventory Detail
      .addCase(fetchAwxInventoryDetail.pending, (state) => {
        state.status.inventoryDetailStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxInventoryDetail.fulfilled, (state, action) => {
        state.status.inventoryDetailStatus = "succeeded";
        state.items.selectedInventory = action.payload;
      })
      .addCase(fetchAwxInventoryDetail.rejected, (state, action) => {
        state.status.inventoryDetailStatus = "failed";
        state.items.selectedInventory = null;
        state.error = action.payload || action.error?.message;
      })

      // Create Inventory
      .addCase(createAwxInventory.pending, (state) => {
        state.status.createInventoryStatus = "loading";
        state.error = null;
      })
      .addCase(createAwxInventory.fulfilled, (state, action) => {
        state.status.createInventoryStatus = "succeeded";
        if (action.payload) {
          state.items.inventoriesList.unshift(action.payload);
          state.items.totalInventories += 1;
        }
      })
      .addCase(createAwxInventory.rejected, (state, action) => {
        state.status.createInventoryStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Patch Inventory
      .addCase(patchAwxInventory.pending, (state) => {
        state.status.patchInventoryStatus = "loading";
        state.error = null;
      })
      .addCase(patchAwxInventory.fulfilled, (state, action) => {
        state.status.patchInventoryStatus = "succeeded";
        if (action.payload) {
          const idx = state.items.inventoriesList.findIndex(
            (inv) => String(inv.id) === String(action.payload.id)
          );
          if (idx !== -1) {
            state.items.inventoriesList[idx] = {
              ...state.items.inventoriesList[idx],
              ...action.payload,
            };
          }
          if (state.items.selectedInventory && String(state.items.selectedInventory.id) === String(action.payload.id)) {
            state.items.selectedInventory = {
              ...state.items.selectedInventory,
              ...action.payload,
            };
          }
        }
      })
      .addCase(patchAwxInventory.rejected, (state, action) => {
        state.status.patchInventoryStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Delete Inventory
      .addCase(deleteAwxInventory.pending, (state) => {
        state.status.deleteInventoryStatus = "loading";
        state.error = null;
      })
      .addCase(deleteAwxInventory.fulfilled, (state, action) => {
        state.status.deleteInventoryStatus = "succeeded";
        state.items.inventoriesList = state.items.inventoriesList.filter(
          (inv) => String(inv.id) !== String(action.payload)
        );
        state.items.totalInventories = Math.max(0, state.items.totalInventories - 1);
      })
      .addCase(deleteAwxInventory.rejected, (state, action) => {
        state.status.deleteInventoryStatus = "failed";
        state.error = action.payload || action.error?.message;
      });
  },
});

export const { resetInventoryPageStatus, resetAllInventoryState } = awxInventorySlice.actions;
export default awxInventorySlice.reducer;
