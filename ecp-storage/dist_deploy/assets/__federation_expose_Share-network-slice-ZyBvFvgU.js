import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchShareNetworks = createAsyncThunk(
  "shareNetworks/fetchShareNetworks",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/networks/share_networks", {
        withCredentials: true,
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchShareNetworkById = createAsyncThunk(
  "shareNetworks/fetchShareNetworkById",
  async (shareNetworkId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/networks/${shareNetworkId}`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchShareGroups = createAsyncThunk(
  "shareGroups/fetchShareGroups",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/groups/share_groups", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchShareGroupById = createAsyncThunk(
  "shareGroups/fetchShareGroupById",
  async (shareGroupId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/groups/share_groups/${shareGroupId}`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const shareNetworkSlice = createSlice({
  name: "shareNetworks",
  initialState: {
    items: [],
    selectedNetwork: null,
    shareGroups: [],
    selectedShareGroup: null,
    meta: null,
    shareGroupsMeta: null,
    status: "idle",
    singleStatus: "idle",
    shareGroupsStatus: "idle",
    shareGroupSingleStatus: "idle",
    error: null,
    singleError: null,
    shareGroupsError: null,
    shareGroupSingleError: null
  },
  reducers: {
    resetShareNetwork: (state) => {
      state.items = [];
      state.selectedNetwork = null;
      state.shareGroups = [];
      state.selectedShareGroup = null;
      state.meta = null;
      state.shareGroupsMeta = null;
      state.status = "idle";
      state.singleStatus = "idle";
      state.shareGroupsStatus = "idle";
      state.shareGroupSingleStatus = "idle";
      state.error = null;
      state.singleError = null;
      state.shareGroupsError = null;
      state.shareGroupSingleError = null;
    },
    clearSelectedNetwork: (state) => {
      state.selectedNetwork = null;
      state.singleStatus = "idle";
      state.singleError = null;
    },
    clearSelectedShareGroup: (state) => {
      state.selectedShareGroup = null;
      state.shareGroupSingleStatus = "idle";
      state.shareGroupSingleError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchShareNetworks.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchShareNetworks.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload.data.map((item) => ({
        ...item,
        id: item.share_network_id,
        neutron_net: item.neutron_net,
        neutron_subnet: item.neutron_subnet
      }));
      state.meta = action.payload.meta;
      state.error = action.payload.error;
    }).addCase(fetchShareNetworks.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || "Failed to fetch share networks";
    }).addCase(fetchShareNetworkById.pending, (state) => {
      state.singleStatus = "loading";
      state.singleError = null;
    }).addCase(fetchShareNetworkById.fulfilled, (state, action) => {
      state.singleStatus = "succeeded";
      state.selectedNetwork = action.payload.data;
      state.singleError = action.payload.error;
    }).addCase(fetchShareNetworkById.rejected, (state, action) => {
      state.singleStatus = "failed";
      state.singleError = action.payload || "Failed to fetch share network";
      state.selectedNetwork = null;
    }).addCase(fetchShareGroups.pending, (state) => {
      state.shareGroupsStatus = "loading";
      state.shareGroupsError = null;
    }).addCase(fetchShareGroups.fulfilled, (state, action) => {
      state.shareGroupsStatus = "succeeded";
      state.shareGroups = action.payload.data.map((item) => ({
        ...item,
        id: item.id
      }));
      state.shareGroupsMeta = action.payload.meta;
      state.shareGroupsError = action.payload.error;
    }).addCase(fetchShareGroups.rejected, (state, action) => {
      state.shareGroupsStatus = "failed";
      state.shareGroupsError = action.payload || "Failed to fetch share groups";
    }).addCase(fetchShareGroupById.pending, (state) => {
      state.shareGroupSingleStatus = "loading";
      state.shareGroupSingleError = null;
    }).addCase(fetchShareGroupById.fulfilled, (state, action) => {
      state.shareGroupSingleStatus = "succeeded";
      state.selectedShareGroup = action.payload.data;
      state.shareGroupSingleError = action.payload.error;
    }).addCase(fetchShareGroupById.rejected, (state, action) => {
      state.shareGroupSingleStatus = "failed";
      state.shareGroupSingleError = action.payload || "Failed to fetch share group";
      state.selectedShareGroup = null;
    });
  }
});
const {
  resetShareNetwork,
  clearSelectedNetwork,
  clearSelectedShareGroup
} = shareNetworkSlice.actions;
const selectAllShareNetworks = (state) => state.shareNetworks.items;
const selectShareNetworkById = (state, id) => state.shareNetworks.items.find((network) => network.id === id);
const selectSelectedShareNetwork = (state) => state.shareNetworks?.selectedNetwork;
const selectShareNetworksStatus = (state) => state.shareNetworks.status;
const selectShareNetworkSingleStatus = (state) => state.shareNetworks?.singleStatus;
const selectShareNetworksError = (state) => state.shareNetworks.error;
const selectShareNetworkSingleError = (state) => state.shareNetworks?.singleError;
const selectShareNetworksMeta = (state) => state.shareNetworks.meta;
const selectAllShareGroups = (state) => state.shareNetworks.shareGroups;
const selectShareGroupById = (state, id) => state.shareNetworks.shareGroups.find((group) => group.id === id);
const selectSelectedShareGroup = (state) => state.shareNetworks?.selectedShareGroup;
const selectShareGroupsStatus = (state) => state.shareNetworks.shareGroupsStatus;
const selectShareGroupSingleStatus = (state) => state.shareNetworks?.shareGroupSingleStatus;
const selectShareGroupsError = (state) => state.shareNetworks.shareGroupsError;
const selectShareGroupSingleError = (state) => state.shareNetworks?.shareGroupSingleError;
const selectShareGroupsMeta = (state) => state.shareNetworks.shareGroupsMeta;
const shareNetworksReducer = shareNetworkSlice.reducer;
const shareNetworkSlice_default = shareNetworkSlice.reducer;

export { clearSelectedNetwork, clearSelectedShareGroup, shareNetworkSlice_default as default, fetchShareGroupById, fetchShareGroups, fetchShareNetworkById, fetchShareNetworks, resetShareNetwork, selectAllShareGroups, selectAllShareNetworks, selectSelectedShareGroup, selectSelectedShareNetwork, selectShareGroupById, selectShareGroupSingleError, selectShareGroupSingleStatus, selectShareGroupsError, selectShareGroupsMeta, selectShareGroupsStatus, selectShareNetworkById, selectShareNetworkSingleError, selectShareNetworkSingleStatus, selectShareNetworksError, selectShareNetworksMeta, selectShareNetworksStatus, shareNetworksReducer };
