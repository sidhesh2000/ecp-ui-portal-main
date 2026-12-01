// @ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

export interface AwxSource {
  id: number;
  name: string;
  description: string;
  inventory: number;
  source: string;
  status: string;
  last_job?: any;
  last_job_run?: any;
  update_on_launch: boolean;
}

export interface AwxHost {
  id: number;
  name: string;
  description?: string;
  inventory: number;
  enabled: boolean;
  instance_id?: string;
  variables?: string;
  parsedVariables?: any;
  modified?: string;
  ip_address?: string;
}

export interface AvailableInstance {
  instance_id: string;
  name: string;
  status: string;
  ip_addresses: Array<{
    ip_address: string;
    network: string;
    type: string;
  }>;
  ip_address: string;
}

export interface SyncStatus {
  id: number;
  status: string;
  failed: boolean;
  started?: string;
  finished?: string;
  elapsed?: number;
  inventory_id: number;
  source_id: number;
}

// ─── ASYNC THUNKS ─────────────────────────────────────────────────────────────

// GET /awx/inventories/{inventory_id}/sources
export const fetchAwxInventorySources = createAsyncThunk(
  "awxSourceHost/fetchSources",
  async (inventoryId: number | string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/inventories/${inventoryId}/sources`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      return Array.isArray(items) ? items : [];
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch inventory sources";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/inventories/{inventory_id}/sources/openstack
export const createAwxInventorySource = createAsyncThunk(
  "awxSourceHost/createSource",
  async (
    {
      inventoryId,
      payload,
    }: {
      inventoryId: number | string;
      payload: { name: string; description: string; credential_id: number };
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(`/awx/inventories/${inventoryId}/sources/openstack`, payload, {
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
        "Failed to create inventory source";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/inventories/{inventory_id}/sources/{source_id}/sync
export const syncAwxInventorySource = createAsyncThunk(
  "awxSourceHost/syncSource",
  async (
    { inventoryId, sourceId }: { inventoryId: number | string; sourceId: number | string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(`/awx/inventories/${inventoryId}/sources/${sourceId}/sync`, {}, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to trigger inventory sync";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/inventories/{inventory_id}/sources/{source_id}/sync/{update_id}
export const fetchAwxSyncStatus = createAsyncThunk(
  "awxSourceHost/fetchSyncStatus",
  async (
    {
      inventoryId,
      sourceId,
      updateId,
    }: { inventoryId: number | string; sourceId: number | string; updateId: number | string },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get(
        `/awx/inventories/${inventoryId}/sources/${sourceId}/sync/${updateId}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch sync status";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/inventories/{inventory_id}/hosts
export const fetchAwxInventoryHosts = createAsyncThunk(
  "awxSourceHost/fetchHosts",
  async (
    {
      inventoryId,
      page = 1,
      pageSize = 25,
    }: { inventoryId: number | string; page?: number; pageSize?: number },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get(`/awx/inventories/${inventoryId}/hosts`, {
        params: { page, page_size: pageSize },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const items: AwxHost[] = response.data?.data || (Array.isArray(response.data) ? response.data : []);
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
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch inventory hosts";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/available-instances
export const fetchAvailableInstances = createAsyncThunk(
  "awxSourceHost/fetchAvailableInstances",
  async (
    {
      page = 1,
      page_size = 25,
      refresh = false,
    }: { page?: number; page_size?: number; refresh?: boolean },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get("/awx/available-instances", {
        params: { page, page_size, refresh },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const items: AvailableInstance[] = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      return { items: Array.isArray(items) ? items : [], total: total || 0 };
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch available instances";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/inventories/{inventory_id}/hosts/from-instances
export const addHostsFromInstances = createAsyncThunk(
  "awxSourceHost/addHostsFromInstances",
  async (
    {
      inventoryId,
      instanceIds,
    }: { inventoryId: number | string; instanceIds: string[] },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        `/awx/inventories/${inventoryId}/hosts/from-instances`,
        { instance_ids: instanceIds },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to add hosts from instances";
      return rejectWithValue(msg);
    }
  }
);

// PATCH /awx/inventories/{inventory_id}/hosts/{host_id}
export const patchAwxHost = createAsyncThunk(
  "awxSourceHost/patchHost",
  async (
    {
      inventoryId,
      hostId,
      payload,
    }: { inventoryId: number | string; hostId: number; payload: { enabled?: boolean; ip_address?: string } },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patch(`/awx/inventories/${inventoryId}/hosts/${hostId}`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to update host";
      return rejectWithValue(msg);
    }
  }
);

// DELETE /awx/inventories/{inventory_id}/hosts/{host_id}
export const deleteAwxHost = createAsyncThunk(
  "awxSourceHost/deleteHost",
  async (
    { inventoryId, hostId }: { inventoryId: number | string; hostId: number },
    { rejectWithValue }
  ) => {
    try {
      await api.delete(`/awx/inventories/${inventoryId}/hosts/${hostId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return hostId;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to delete host";
      return rejectWithValue(msg);
    }
  }
);

// Initial State
const initialState = {
  items: {
    sourcesList: [] as AwxSource[],
    hostsList: [] as AwxHost[],
    totalHosts: 0,
    lastSyncResult: null as SyncStatus | null,
    availableInstances: [] as AvailableInstance[],
    totalAvailableInstances: 0,
  },
  status: {
    sourcesListStatus: "idle",
    createSourceStatus: "idle",
    syncSourceStatus: "idle",
    syncStatusStatus: "idle",
    hostsListStatus: "idle",
    availableInstancesStatus: "idle",
    addHostsFromInstancesStatus: "idle",
    patchHostStatus: "idle",
    deleteHostStatus: "idle",
  },
  error: null as any,
};

const awxSourceHostSlice = createSlice({
  name: "awxSourceHost",
  initialState,
  reducers: {
    resetSourceHostStatus: (state) => {
      state.status.createSourceStatus = "idle";
      state.status.syncSourceStatus = "idle";
      state.status.syncStatusStatus = "idle";
      state.status.addHostsFromInstancesStatus = "idle";
      state.status.patchHostStatus = "idle";
      state.status.deleteHostStatus = "idle";
      state.error = null;
    },
    resetAllSourceHostState: (state) => {
      state.status = {
        sourcesListStatus: "idle",
        createSourceStatus: "idle",
        syncSourceStatus: "idle",
        syncStatusStatus: "idle",
        hostsListStatus: "idle",
        availableInstancesStatus: "idle",
        addHostsFromInstancesStatus: "idle",
        patchHostStatus: "idle",
        deleteHostStatus: "idle",
      };
      state.items.sourcesList = [];
      state.items.hostsList = [];
      state.items.totalHosts = 0;
      state.items.lastSyncResult = null;
      state.items.availableInstances = [];
      state.items.totalAvailableInstances = 0;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Sources
      .addCase(fetchAwxInventorySources.pending, (state) => {
        state.status.sourcesListStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxInventorySources.fulfilled, (state, action) => {
        state.status.sourcesListStatus = "succeeded";
        state.items.sourcesList = action.payload || [];
      })
      .addCase(fetchAwxInventorySources.rejected, (state, action) => {
        state.status.sourcesListStatus = "failed";
        state.items.sourcesList = [];
        state.error = action.payload || action.error?.message;
      })

      // Create Source
      .addCase(createAwxInventorySource.pending, (state) => {
        state.status.createSourceStatus = "loading";
        state.error = null;
      })
      .addCase(createAwxInventorySource.fulfilled, (state, action) => {
        state.status.createSourceStatus = "succeeded";
        if (action.payload) {
          state.items.sourcesList.push(action.payload);
        }
      })
      .addCase(createAwxInventorySource.rejected, (state, action) => {
        state.status.createSourceStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Sync Source
      .addCase(syncAwxInventorySource.pending, (state) => {
        state.status.syncSourceStatus = "loading";
        state.error = null;
      })
      .addCase(syncAwxInventorySource.fulfilled, (state, action) => {
        state.status.syncSourceStatus = "succeeded";
      })
      .addCase(syncAwxInventorySource.rejected, (state, action) => {
        state.status.syncSourceStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Sync Status
      .addCase(fetchAwxSyncStatus.pending, (state) => {
        state.status.syncStatusStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxSyncStatus.fulfilled, (state, action) => {
        state.status.syncStatusStatus = "succeeded";
        state.items.lastSyncResult = action.payload;
      })
      .addCase(fetchAwxSyncStatus.rejected, (state, action) => {
        state.status.syncStatusStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Hosts
      .addCase(fetchAwxInventoryHosts.pending, (state) => {
        state.status.hostsListStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxInventoryHosts.fulfilled, (state, action) => {
        state.status.hostsListStatus = "succeeded";
        state.items.hostsList = action.payload.items || [];
        state.items.totalHosts = action.payload.total || 0;
      })
      .addCase(fetchAwxInventoryHosts.rejected, (state, action) => {
        state.status.hostsListStatus = "failed";
        state.items.hostsList = [];
        state.items.totalHosts = 0;
        state.error = action.payload || action.error?.message;
      })

      // Fetch Available Instances
      .addCase(fetchAvailableInstances.pending, (state) => {
        state.status.availableInstancesStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAvailableInstances.fulfilled, (state, action) => {
        state.status.availableInstancesStatus = "succeeded";
        state.items.availableInstances = action.payload.items || [];
        state.items.totalAvailableInstances = action.payload.total || 0;
      })
      .addCase(fetchAvailableInstances.rejected, (state, action) => {
        state.status.availableInstancesStatus = "failed";
        state.items.availableInstances = [];
        state.items.totalAvailableInstances = 0;
        state.error = action.payload || action.error?.message;
      })

      // Add Hosts From Instances
      .addCase(addHostsFromInstances.pending, (state) => {
        state.status.addHostsFromInstancesStatus = "loading";
        state.error = null;
      })
      .addCase(addHostsFromInstances.fulfilled, (state) => {
        state.status.addHostsFromInstancesStatus = "succeeded";
      })
      .addCase(addHostsFromInstances.rejected, (state, action) => {
        state.status.addHostsFromInstancesStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Patch Host
      .addCase(patchAwxHost.pending, (state) => {
        state.status.patchHostStatus = "loading";
        state.error = null;
      })
      .addCase(patchAwxHost.fulfilled, (state) => {
        state.status.patchHostStatus = "succeeded";
      })
      .addCase(patchAwxHost.rejected, (state, action) => {
        state.status.patchHostStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Delete Host
      .addCase(deleteAwxHost.pending, (state) => {
        state.status.deleteHostStatus = "loading";
        state.error = null;
      })
      .addCase(deleteAwxHost.fulfilled, (state, action) => {
        state.status.deleteHostStatus = "succeeded";
        state.items.hostsList = state.items.hostsList.filter((h) => h.id !== action.payload);
        state.items.totalHosts = Math.max(0, state.items.totalHosts - 1);
      })
      .addCase(deleteAwxHost.rejected, (state, action) => {
        state.status.deleteHostStatus = "failed";
        state.error = action.payload || action.error?.message;
      });
  },
});

export const { resetSourceHostStatus, resetAllSourceHostState } = awxSourceHostSlice.actions;
export default awxSourceHostSlice.reducer;
