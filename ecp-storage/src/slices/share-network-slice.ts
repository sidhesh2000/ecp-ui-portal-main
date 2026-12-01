// @ts-nocheck
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

export interface ShareNetworkType {
  share_network_id: string;
  id: string;
  name: string;
  description: string;
  neutron_net: string;
  neutron_net_id: string;
  neutron_net_name: string;
  neutron_subnet: string;
  neutron_subnet_id: string;
  neutron_subnet_name: string;
  ip_version: string;
  network_type: string;
  segmentation_id: string;
}

interface ShareNetworkDetailType {
  core: {
    id: string;
    name: string;
    description: string;
    neutron_net_id: string;
    neutron_net_name: string;
    neutron_subnet_id: string;
    neutron_subnet_name: string;
  };
  security_services: any[];
}

// Share Group Types
export interface ShareGroupType {
  share_group_id: string;
  id: string;
  name: string;
  description: string;
  share_network_id: string;
  share_network_name: string;
  share_types: Array<{
    id: string;
    name: string;
  }>;
  created_at: string;
  updated_at: string;
}

interface ShareGroupDetailType {
  core: {
    id: string;
    name: string;
    description: string;
    share_network_id: string;
    share_network_name: string;
    share_types: Array<{
      id: string;
      name: string;
    }>;
    created_at: string;
    updated_at: string;
  };
  shares: Array<{
    id: string;
    name: string;
    status: string;
  }>;
}

interface MetaType {
  total: number;
  cache: {
    last_updated: string;
  };
}

interface StatusType {
  code: number;
  message: string;
}

interface ShareNetworksResponse {
  data: ShareNetworkType[];
  meta: MetaType;
  status: StatusType;
  error: string | null;
}

interface ShareNetworkDetailResponse {
  data: ShareNetworkDetailType;
  status: StatusType;
  error: string | null;
}

interface ShareGroupsResponse {
  data: ShareGroupType[];
  meta: MetaType;
  status: StatusType;
  error: string | null;
}

interface ShareGroupDetailResponse {
  data: ShareGroupDetailType;
  status: StatusType;
  error: string | null;
}

// Share Networks API calls
export const fetchShareNetworks = createAsyncThunk(
  'shareNetworks/fetchShareNetworks',
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/networks/share_networks', {
        withCredentials: true,
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchShareNetworkById = createAsyncThunk(
  'shareNetworks/fetchShareNetworkById',
  async (shareNetworkId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/networks/${shareNetworkId}`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Share Groups API calls
export const fetchShareGroups = createAsyncThunk(
  'shareGroups/fetchShareGroups',
  async (dataItemType: { refresh?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/groups/share_groups', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchShareGroupById = createAsyncThunk(
  'shareGroups/fetchShareGroupById',
  async (shareGroupId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/groups/share_groups/${shareGroupId}`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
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
    status: 'idle',
    singleStatus: 'idle',
    shareGroupsStatus: 'idle',
    shareGroupSingleStatus: 'idle',
    error: null,
    singleError: null,
    shareGroupsError: null,
    shareGroupSingleError: null
  } as {
    items: ShareNetworkType[];
    selectedNetwork: ShareNetworkDetailType | null;
    shareGroups: ShareGroupType[];
    selectedShareGroup: ShareGroupDetailType | null;
    meta: MetaType | null;
    shareGroupsMeta: MetaType | null;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    singleStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
    shareGroupsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
    shareGroupSingleStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
    singleError: string | null;
    shareGroupsError: string | null;
    shareGroupSingleError: string | null;
  },
  reducers: {
    resetShareNetwork: (state) => {
      state.items = [];
      state.selectedNetwork = null;
      state.shareGroups = [];
      state.selectedShareGroup = null;
      state.meta = null;
      state.shareGroupsMeta = null;
      state.status = 'idle';
      state.singleStatus = 'idle';
      state.shareGroupsStatus = 'idle';
      state.shareGroupSingleStatus = 'idle';
      state.error = null;
      state.singleError = null;
      state.shareGroupsError = null;
      state.shareGroupSingleError = null;
    },
    clearSelectedNetwork: (state) => {
      state.selectedNetwork = null;
      state.singleStatus = 'idle';
      state.singleError = null;
    },
    clearSelectedShareGroup: (state) => {
      state.selectedShareGroup = null;
      state.shareGroupSingleStatus = 'idle';
      state.shareGroupSingleError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Share Networks
      .addCase(fetchShareNetworks.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchShareNetworks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.data.map((item: any) => ({
          ...item,
          id: item.share_network_id,
          neutron_net: item.neutron_net,
          neutron_subnet: item.neutron_subnet
        }));
        state.meta = action.payload.meta;
        state.error = action.payload.error;
      })
      .addCase(fetchShareNetworks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Failed to fetch share networks';
      })
      .addCase(fetchShareNetworkById.pending, (state) => {
        state.singleStatus = 'loading';
        state.singleError = null;
      })
      .addCase(fetchShareNetworkById.fulfilled, (state, action) => {
        state.singleStatus = 'succeeded';
        state.selectedNetwork = action.payload.data;
        state.singleError = action.payload.error;
      })
      .addCase(fetchShareNetworkById.rejected, (state, action) => {
        state.singleStatus = 'failed';
        state.singleError = (action.payload as string) || 'Failed to fetch share network';
        state.selectedNetwork = null;
      })
      // Share Groups
      .addCase(fetchShareGroups.pending, (state) => {
        state.shareGroupsStatus = 'loading';
        state.shareGroupsError = null;
      })
      .addCase(fetchShareGroups.fulfilled, (state, action) => {
        state.shareGroupsStatus = 'succeeded';
        state.shareGroups = action.payload.data.map((item: any) => ({
          ...item,
          id: item.id
        }));
        state.shareGroupsMeta = action.payload.meta;
        state.shareGroupsError = action.payload.error;
      })
      .addCase(fetchShareGroups.rejected, (state, action) => {
        state.shareGroupsStatus = 'failed';
        state.shareGroupsError = (action.payload as string) || 'Failed to fetch share groups';
      })
      .addCase(fetchShareGroupById.pending, (state) => {
        state.shareGroupSingleStatus = 'loading';
        state.shareGroupSingleError = null;
      })
      .addCase(fetchShareGroupById.fulfilled, (state, action) => {
        state.shareGroupSingleStatus = 'succeeded';
        state.selectedShareGroup = action.payload.data;
        state.shareGroupSingleError = action.payload.error;
      })
      .addCase(fetchShareGroupById.rejected, (state, action) => {
        state.shareGroupSingleStatus = 'failed';
        state.shareGroupSingleError = (action.payload as string) || 'Failed to fetch share group';
        state.selectedShareGroup = null;
      });
  }
});

export const { 
  resetShareNetwork, 
  clearSelectedNetwork, 
  clearSelectedShareGroup 
} = shareNetworkSlice.actions;

// Share Networks Selectors
export const selectAllShareNetworks = (state: { shareNetworks: { items: ShareNetworkType[] } }) =>
  state.shareNetworks.items;

export const selectShareNetworkById = (
  state: { shareNetworks: { items: ShareNetworkType[] } },
  id: string
) => state.shareNetworks.items.find(network => network.id === id);

export const selectSelectedShareNetwork = (
  state: { shareNetworks: { selectedNetwork: ShareNetworkDetailType | null } }
) => state.shareNetworks?.selectedNetwork;

export const selectShareNetworksStatus = (
  state: { shareNetworks: { status: string } }
) => state.shareNetworks.status;

export const selectShareNetworkSingleStatus = (
  state: { shareNetworks: { singleStatus: string } }
) => state.shareNetworks?.singleStatus;

export const selectShareNetworksError = (
  state: { shareNetworks: { error: string | null } }
) => state.shareNetworks.error;

export const selectShareNetworkSingleError = (
  state: { shareNetworks: { singleError: string | null } }
) => state.shareNetworks?.singleError;

export const selectShareNetworksMeta = (
  state: { shareNetworks: { meta: MetaType | null } }
) => state.shareNetworks.meta;

// Share Groups Selectors
export const selectAllShareGroups = (state: { shareNetworks: { shareGroups: ShareGroupType[] } }) =>
  state.shareNetworks.shareGroups;

export const selectShareGroupById = (
  state: { shareNetworks: { shareGroups: ShareGroupType[] } },
  id: string
) => state.shareNetworks.shareGroups.find(group => group.id === id);

export const selectSelectedShareGroup = (
  state: { shareNetworks: { selectedShareGroup: ShareGroupDetailType | null } }
) => state.shareNetworks?.selectedShareGroup;

export const selectShareGroupsStatus = (
  state: { shareNetworks: { shareGroupsStatus: string } }
) => state.shareNetworks.shareGroupsStatus;

export const selectShareGroupSingleStatus = (
  state: { shareNetworks: { shareGroupSingleStatus: string } }
) => state.shareNetworks?.shareGroupSingleStatus;

export const selectShareGroupsError = (
  state: { shareNetworks: { shareGroupsError: string | null } }
) => state.shareNetworks.shareGroupsError;

export const selectShareGroupSingleError = (
  state: { shareNetworks: { shareGroupSingleError: string | null } }
) => state.shareNetworks?.shareGroupSingleError;

export const selectShareGroupsMeta = (
  state: { shareNetworks: { shareGroupsMeta: MetaType | null } }
) => state.shareNetworks.shareGroupsMeta;

export const shareNetworksReducer = shareNetworkSlice.reducer;

export default shareNetworkSlice.reducer;