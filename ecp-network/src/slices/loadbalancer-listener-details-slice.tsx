import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface PoolDataItemType {
  page?: number,
  per_page?: number;
  sort?: string;
}

// Original API calls
export const fetchListenerPools = createAsyncThunk(
  'loadbalancer/fetchListenerPools',
  async ({ listenerId, dataItemType }: { listenerId: string; dataItemType?: PoolDataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/listeners/${listenerId}/pools`, {
        params: {
          ...dataItemType,
        },
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchListenerListeners = createAsyncThunk(
  'loadbalancer/fetchListenerListeners',
  async ({ listenerId, dataItemType }: { listenerId: string; dataItemType?: PoolDataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/loadbalancers/${listenerId}/listeners`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchListenerL7Policies = createAsyncThunk(
  'loadbalancer/fetchListenerL7Policies',
  async ({ listenerId, dataItemType }: { listenerId: string; dataItemType?: PoolDataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/listeners/${listenerId}/l7policies`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// New API call for L7 policy rules
export const fetchL7PolicyRules = createAsyncThunk(
  'loadbalancer/fetchL7PolicyRules',
  async (
    {
      policyId,
      dataItemType,
      refresh = false, 
    }: {
      policyId: string;
      dataItemType?: PoolDataItemType;
      refresh?: boolean;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get(
        `/neutron/l7policies/${policyId}/rules`,
        {
          params: {
            ...dataItemType,
            refresh,
          },
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            accept: 'application/json;charset=utf-8',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);


// New API calls for health monitor and members
export const fetchPoolHealthMonitor = createAsyncThunk(
  'loadbalancer/fetchPoolHealthMonitor',
  async ({ poolId, dataItemType }: { poolId: string; dataItemType?: PoolDataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/pools/${poolId}/healthmonitor`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchPoolMembers = createAsyncThunk(
  'loadbalancer/fetchPoolMembers',
  async ({ poolId, dataItemType }: { poolId: string; dataItemType?: PoolDataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/pools/${poolId}/members`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const listenerPoolsSlice = createSlice({
  name: "listenerPools",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    listenerListeners: [],
    listenerListenersStatus: 'idle',
    listenerListenersError: null,
    listenerL7Policies: [],
    listenerL7PoliciesStatus: 'idle',
    listenerL7PoliciesError: null,
    // New state for L7 policy rules
    l7PolicyRules: [],
    l7PolicyRulesStatus: 'idle',
    l7PolicyRulesError: null,
    // New state for health monitor
    poolHealthMonitor: null,
    poolHealthMonitorStatus: 'idle',
    poolHealthMonitorError: null,
    // New state for members
    poolMembers: [],
    poolMembersStatus: 'idle',
    poolMembersError: null,
  },
  reducers: {
    resetListenerPools: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    },
    resetListenerListeners: (state) => {
      state.listenerListeners = [];
      state.listenerListenersStatus = 'idle';
      state.listenerListenersError = null;
    },
    resetListenerL7Policies: (state) => {
      state.listenerL7Policies = [];
      state.listenerL7PoliciesStatus = 'idle';
      state.listenerL7PoliciesError = null;
    },
    // New reset action for L7 policy rules
    resetL7PolicyRules: (state) => {
      state.l7PolicyRules = [];
      state.l7PolicyRulesStatus = 'idle';
      state.l7PolicyRulesError = null;
    },
    // New reset actions for health monitor and members
    resetPoolHealthMonitor: (state) => {
      state.poolHealthMonitor = null;
      state.poolHealthMonitorStatus = 'idle';
      state.poolHealthMonitorError = null;
    },
    resetPoolMembers: (state) => {
      state.poolMembers = [];
      state.poolMembersStatus = 'idle';
      state.poolMembersError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Pools
      .addCase(fetchListenerPools.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchListenerPools.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // Store the entire response which includes data array, meta, and status
        state.items = action.payload;
      })
      .addCase(fetchListenerPools.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as any;
      })
      // Listeners
      .addCase(fetchListenerListeners.pending, (state) => {
        state.listenerListenersStatus = 'loading';
      })
      .addCase(fetchListenerListeners.fulfilled, (state, action) => {
        state.listenerListenersStatus = 'succeeded';
        state.listenerListeners = action.payload;
      })
      .addCase(fetchListenerListeners.rejected, (state, action) => {
        state.listenerListenersStatus = 'failed';
        state.listenerListenersError = action.payload as any;
      })
      // L7 Policies
      .addCase(fetchListenerL7Policies.pending, (state) => {
        state.listenerL7PoliciesStatus = 'loading';
      })
      .addCase(fetchListenerL7Policies.fulfilled, (state, action) => {
        state.listenerL7PoliciesStatus = 'succeeded';
        state.listenerL7Policies = action.payload;
      })
      .addCase(fetchListenerL7Policies.rejected, (state, action) => {
        state.listenerL7PoliciesStatus = 'failed';
        state.listenerL7PoliciesError = action.payload as any;
      })
      // L7 Policy Rules
      .addCase(fetchL7PolicyRules.pending, (state) => {
        state.l7PolicyRulesStatus = 'loading';
      })
      .addCase(fetchL7PolicyRules.fulfilled, (state, action) => {
        state.l7PolicyRulesStatus = 'succeeded';
        state.l7PolicyRules = action.payload;
      })
      .addCase(fetchL7PolicyRules.rejected, (state, action) => {
        state.l7PolicyRulesStatus = 'failed';
        state.l7PolicyRulesError = action.payload as any;
      })
      // Health Monitor
      .addCase(fetchPoolHealthMonitor.pending, (state) => {
        state.poolHealthMonitorStatus = 'loading';
      })
      .addCase(fetchPoolHealthMonitor.fulfilled, (state, action) => {
        state.poolHealthMonitorStatus = 'succeeded';
        state.poolHealthMonitor = action.payload;
      })
      .addCase(fetchPoolHealthMonitor.rejected, (state, action) => {
        state.poolHealthMonitorStatus = 'failed';
        state.poolHealthMonitorError = action.payload as any;
      })
      // Members
      .addCase(fetchPoolMembers.pending, (state) => {
        state.poolMembersStatus = 'loading';
      })
      .addCase(fetchPoolMembers.fulfilled, (state, action) => {
        state.poolMembersStatus = 'succeeded';
        state.poolMembers = action.payload;
      })
      .addCase(fetchPoolMembers.rejected, (state, action) => {
        state.poolMembersStatus = 'failed';
        state.poolMembersError = action.payload as any;
      });
      
  }
});

export const {
  resetListenerPools,
  resetListenerListeners,
  resetListenerL7Policies,
  resetL7PolicyRules,
  resetPoolHealthMonitor,
  resetPoolMembers
} = listenerPoolsSlice.actions;
export default listenerPoolsSlice.reducer;