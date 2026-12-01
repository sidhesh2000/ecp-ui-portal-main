import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchListenerPools = createAsyncThunk(
  "loadbalancer/fetchListenerPools",
  async ({ listenerId, dataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/listeners/${listenerId}/pools`, {
        params: {
          ...dataItemType
        },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchListenerListeners = createAsyncThunk(
  "loadbalancer/fetchListenerListeners",
  async ({ listenerId, dataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/loadbalancers/${listenerId}/listeners`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchListenerL7Policies = createAsyncThunk(
  "loadbalancer/fetchListenerL7Policies",
  async ({ listenerId, dataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/listeners/${listenerId}/l7policies`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchL7PolicyRules = createAsyncThunk(
  "loadbalancer/fetchL7PolicyRules",
  async ({
    policyId,
    dataItemType,
    refresh = false
  }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/neutron/l7policies/${policyId}/rules`,
        {
          params: {
            ...dataItemType,
            refresh
          },
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchPoolHealthMonitor = createAsyncThunk(
  "loadbalancer/fetchPoolHealthMonitor",
  async ({ poolId, dataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/pools/${poolId}/healthmonitor`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchPoolMembers = createAsyncThunk(
  "loadbalancer/fetchPoolMembers",
  async ({ poolId, dataItemType }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/pools/${poolId}/members`, {
        params: {
          ...dataItemType,
          refresh: false
        },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const listenerPoolsSlice = createSlice({
  name: "listenerPools",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    listenerListeners: [],
    listenerListenersStatus: "idle",
    listenerListenersError: null,
    listenerL7Policies: [],
    listenerL7PoliciesStatus: "idle",
    listenerL7PoliciesError: null,
    // New state for L7 policy rules
    l7PolicyRules: [],
    l7PolicyRulesStatus: "idle",
    l7PolicyRulesError: null,
    // New state for health monitor
    poolHealthMonitor: null,
    poolHealthMonitorStatus: "idle",
    poolHealthMonitorError: null,
    // New state for members
    poolMembers: [],
    poolMembersStatus: "idle",
    poolMembersError: null
  },
  reducers: {
    resetListenerPools: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    },
    resetListenerListeners: (state) => {
      state.listenerListeners = [];
      state.listenerListenersStatus = "idle";
      state.listenerListenersError = null;
    },
    resetListenerL7Policies: (state) => {
      state.listenerL7Policies = [];
      state.listenerL7PoliciesStatus = "idle";
      state.listenerL7PoliciesError = null;
    },
    // New reset action for L7 policy rules
    resetL7PolicyRules: (state) => {
      state.l7PolicyRules = [];
      state.l7PolicyRulesStatus = "idle";
      state.l7PolicyRulesError = null;
    },
    // New reset actions for health monitor and members
    resetPoolHealthMonitor: (state) => {
      state.poolHealthMonitor = null;
      state.poolHealthMonitorStatus = "idle";
      state.poolHealthMonitorError = null;
    },
    resetPoolMembers: (state) => {
      state.poolMembers = [];
      state.poolMembersStatus = "idle";
      state.poolMembersError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchListenerPools.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchListenerPools.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchListenerPools.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    }).addCase(fetchListenerListeners.pending, (state) => {
      state.listenerListenersStatus = "loading";
    }).addCase(fetchListenerListeners.fulfilled, (state, action) => {
      state.listenerListenersStatus = "succeeded";
      state.listenerListeners = action.payload;
    }).addCase(fetchListenerListeners.rejected, (state, action) => {
      state.listenerListenersStatus = "failed";
      state.listenerListenersError = action.payload;
    }).addCase(fetchListenerL7Policies.pending, (state) => {
      state.listenerL7PoliciesStatus = "loading";
    }).addCase(fetchListenerL7Policies.fulfilled, (state, action) => {
      state.listenerL7PoliciesStatus = "succeeded";
      state.listenerL7Policies = action.payload;
    }).addCase(fetchListenerL7Policies.rejected, (state, action) => {
      state.listenerL7PoliciesStatus = "failed";
      state.listenerL7PoliciesError = action.payload;
    }).addCase(fetchL7PolicyRules.pending, (state) => {
      state.l7PolicyRulesStatus = "loading";
    }).addCase(fetchL7PolicyRules.fulfilled, (state, action) => {
      state.l7PolicyRulesStatus = "succeeded";
      state.l7PolicyRules = action.payload;
    }).addCase(fetchL7PolicyRules.rejected, (state, action) => {
      state.l7PolicyRulesStatus = "failed";
      state.l7PolicyRulesError = action.payload;
    }).addCase(fetchPoolHealthMonitor.pending, (state) => {
      state.poolHealthMonitorStatus = "loading";
    }).addCase(fetchPoolHealthMonitor.fulfilled, (state, action) => {
      state.poolHealthMonitorStatus = "succeeded";
      state.poolHealthMonitor = action.payload;
    }).addCase(fetchPoolHealthMonitor.rejected, (state, action) => {
      state.poolHealthMonitorStatus = "failed";
      state.poolHealthMonitorError = action.payload;
    }).addCase(fetchPoolMembers.pending, (state) => {
      state.poolMembersStatus = "loading";
    }).addCase(fetchPoolMembers.fulfilled, (state, action) => {
      state.poolMembersStatus = "succeeded";
      state.poolMembers = action.payload;
    }).addCase(fetchPoolMembers.rejected, (state, action) => {
      state.poolMembersStatus = "failed";
      state.poolMembersError = action.payload;
    });
  }
});
const {
  resetListenerPools,
  resetListenerListeners,
  resetListenerL7Policies,
  resetL7PolicyRules,
  resetPoolHealthMonitor,
  resetPoolMembers
} = listenerPoolsSlice.actions;
const loadbalancerListenerDetailsSlice = listenerPoolsSlice.reducer;

export { loadbalancerListenerDetailsSlice as default, fetchL7PolicyRules, fetchListenerL7Policies, fetchListenerListeners, fetchListenerPools, fetchPoolHealthMonitor, fetchPoolMembers, resetL7PolicyRules, resetListenerL7Policies, resetListenerListeners, resetListenerPools, resetPoolHealthMonitor, resetPoolMembers };
