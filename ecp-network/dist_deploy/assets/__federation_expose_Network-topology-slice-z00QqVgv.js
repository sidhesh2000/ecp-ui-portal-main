import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchNeutronRouterList = createAsyncThunk(
  "netron/topology/routers",
  async (params, { rejectWithValue }) => {
    try {
      const headerParam = { refresh: params?.refresh ?? true };
      const response = await api.get("/neutron/topology/routers/summary", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        },
        headerParam
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchUnlinkedNetworkList = createAsyncThunk(
  "neutron/topology/unlinked-networks",
  async (params, { rejectWithValue }) => {
    try {
      const headerParam = { refresh: params?.refresh ?? true };
      const response = await api.get("/neutron/topology/networks/unlinked", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        },
        headerParam
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchInterfacesByRouterId = createAsyncThunk(
  "neutron/topology/router_id/interfaces",
  async (params, { rejectWithValue }) => {
    try {
      const headerParam = { refresh: params?.refresh ?? true };
      const response = await api.get("/neutron/topology/routers/" + params?.router_id + "/interfaces", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        },
        headerParam
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchNetworkDetails = createAsyncThunk(
  "neutron/topology/network-details",
  async (params, { rejectWithValue }) => {
    try {
      const headerParam = { refresh: params?.refresh ?? true };
      const response = await api.get("/neutron/networks/" + params?.network_id, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        },
        headerParam
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchSubnetList = createAsyncThunk(
  "neutron/topology/subnet-list",
  async (params, { rejectWithValue }) => {
    try {
      const headerParam = { refresh: params?.refresh ?? true };
      const response = await api.get("/neutron/subnets/" + params?.network_id, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        },
        headerParam
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchNetworkPortsList = createAsyncThunk(
  "neutron/topology/port-list",
  async (params, { rejectWithValue }) => {
    try {
      const headerParam = { refresh: params?.refresh ?? true };
      const response = await api.get("/neutron/ports/" + params?.network_id, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        },
        headerParam
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const NetworkTopologySlice = createSlice({
  name: "NetworkTopology",
  initialState: {
    routers: [],
    routerApiStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    routerApiError: null,
    unlinkNetworks: [],
    unlinkedNetApiStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    unlinkedNetApiError: null,
    routerInterfaces: {},
    routerInterfacesApiStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    routerInterfacesApiError: null,
    networkDetails: {},
    networkDetailsApiStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    networkDetailsApiError: null,
    subnetList: [],
    subnetListApiStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    subnetListApiError: null,
    networkPortsList: [],
    networkPortsListApiStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    networkPortsListApiError: null
  },
  reducers: {
    resetNetworkRouterList: (state) => {
      state.routers = [];
      state.routerApiStatus = "idle";
    },
    resetUnlinkedNetworkList: (state) => {
      state.unlinkNetworks = [];
      state.unlinkedNetApiStatus = "idle";
    },
    resetRouterInterfacesList: (state) => {
      state.routerInterfaces = {};
      state.routerInterfacesApiStatus = "idle";
    },
    resetNetworkDetails: (state) => {
      state.networkDetails = {};
      state.networkDetailsApiStatus = "idle";
    },
    resetSubnetList(state) {
      state.subnetList = [];
      state.subnetListApiStatus = "idle";
    },
    resetNetworkPortsList(state) {
      state.networkPortsList = [];
      state.networkPortsListApiStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNeutronRouterList.pending, (state) => {
      state.routerApiStatus = "loading";
    }).addCase(fetchNeutronRouterList.fulfilled, (state, action) => {
      state.routerApiStatus = "succeeded";
      state.routers = action.payload;
    }).addCase(fetchNeutronRouterList.rejected, (state, action) => {
      state.routerApiStatus = "failed";
      state.routerApiError = action.payload || action.error.message;
    }).addCase(fetchUnlinkedNetworkList.pending, (state) => {
      state.unlinkedNetApiStatus = "loading";
    }).addCase(fetchUnlinkedNetworkList.fulfilled, (state, action) => {
      state.unlinkedNetApiStatus = "succeeded";
      state.unlinkNetworks = action.payload;
    }).addCase(fetchUnlinkedNetworkList.rejected, (state, action) => {
      state.unlinkedNetApiStatus = "failed";
      state.unlinkedNetApiError = action.payload || action.error.message;
    }).addCase(fetchInterfacesByRouterId.pending, (state) => {
      state.routerInterfacesApiStatus = "loading";
    }).addCase(fetchInterfacesByRouterId.fulfilled, (state, action) => {
      state.routerInterfacesApiStatus = "succeeded";
      state.routerInterfaces = action.payload;
    }).addCase(fetchInterfacesByRouterId.rejected, (state, action) => {
      state.routerInterfacesApiStatus = "failed";
      state.routerInterfacesApiError = action.payload || action.error.message;
    }).addCase(fetchNetworkDetails.pending, (state) => {
      state.networkDetailsApiStatus = "loading";
    }).addCase(fetchNetworkDetails.fulfilled, (state, action) => {
      state.networkDetailsApiStatus = "succeeded";
      state.networkDetails = action.payload;
    }).addCase(fetchNetworkDetails.rejected, (state, action) => {
      state.networkDetailsApiStatus = "failed";
      state.networkDetailsApiError = action.payload || action.error.message;
    }).addCase(fetchSubnetList.pending, (state) => {
      state.subnetListApiStatus = "loading";
    }).addCase(fetchSubnetList.fulfilled, (state, action) => {
      state.subnetListApiStatus = "succeeded";
      state.subnetList = action.payload;
    }).addCase(fetchSubnetList.rejected, (state, action) => {
      state.subnetListApiStatus = "failed";
      state.subnetListApiError = action.payload || action.error.message;
    }).addCase(fetchNetworkPortsList.pending, (state) => {
      state.networkPortsListApiStatus = "loading";
    }).addCase(fetchNetworkPortsList.fulfilled, (state, action) => {
      state.networkPortsListApiStatus = "succeeded";
      state.networkPortsList = action.payload;
    }).addCase(fetchNetworkPortsList.rejected, (state, action) => {
      state.networkPortsListApiStatus = "failed";
      state.networkPortsListApiError = action.payload || action.error.message;
    });
  }
});
const {
  resetNetworkRouterList,
  resetUnlinkedNetworkList,
  resetRouterInterfacesList,
  resetNetworkDetails,
  resetSubnetList,
  resetNetworkPortsList
} = NetworkTopologySlice.actions;
const networkTopologySlice = NetworkTopologySlice.reducer;

export { networkTopologySlice as default, fetchInterfacesByRouterId, fetchNetworkDetails, fetchNetworkPortsList, fetchNeutronRouterList, fetchSubnetList, fetchUnlinkedNetworkList, resetNetworkDetails, resetNetworkPortsList, resetNetworkRouterList, resetRouterInterfacesList, resetSubnetList, resetUnlinkedNetworkList };
