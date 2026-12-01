import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}
interface ShareType {
  name: string;
  description: string;
  share_protocol: string;
  size_gib: number;
  share_type_id: string;
  availability_zone: string;
  share_group_id: string;
  share_network_id: string;
  metadata: Array<{
    key: string;
    value: string;
  }>;
  make_visible_for_all: boolean;
  share_source: string;
  snapshot_id: string;
}

export const fetchSharesList = createAsyncThunk(
  'storage/SharesList', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);

export const createShare = createAsyncThunk(
  'storage/CreateShare', // Action type prefix
  async (createShareData: ShareType, { rejectWithValue }) => {
    try {
      const response = await api.post('/shares', createShareData, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);
export const updateShare = createAsyncThunk(
  'storage/UpdateShare', // Action type prefix
  async (updateShareData: ShareType & { shareId: string }, { rejectWithValue }) => {
    try {
      const { shareId, ...payload } = updateShareData; // Extract shareId from payload
      const response = await api.post('/shares/' + shareId, payload, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteShare = createAsyncThunk(
  'storage/DeleteShare', // Action type prefix
  async (shareId: string, { rejectWithValue }) => {
    try {
      const response = await api.delete('/shares/' + shareId, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteShareBulk = createAsyncThunk(
  'storage/DeleteShareBulk', // Action type prefix
  async (shareIds: string[], { rejectWithValue }) => {
    try {
      const response = await api.post('/shares/shares/delete', {
        share_ids: shareIds
      }, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchSharesProtocolList = createAsyncThunk(
  'storage/SharesProtocolList', // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/shares/protocols', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);
export const fetchSharesAZList = createAsyncThunk(
  'storage/SharesAZList', // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/shares/availability_zones?refresh=true', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);
export const fetchSharesTypeList = createAsyncThunk(
  'storage/SharesTypeList', // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/shares/share_types', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);
export const fetchSharesGroupList = createAsyncThunk(
  'storage/SharesGroupList', // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/groups/share_groups?refresh=true', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);
export const fetchSharesNetworkList = createAsyncThunk(
  'storage/SharesNetworkList', // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/networks/share_networks?refresh=true', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);
export const fetchSharesSnapshotList = createAsyncThunk(
  'storage/SharesSnapshotList', // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/snapshots/share_snapshots?refresh=true', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);

const sharesListSlice = createSlice({
  name: "sharesList",
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    createdItems: null,
    createStatus: "idle",
    createError: null,
    updatedItems: null,
    updateStatus: "idle",
    updateError: null,
    deletedItemsBulk: null,
    deleteStatusBulk: "idle",
    deleteErrorBulk: null,
    deletedItems: null,
    deleteStatus: "idle",
    deleteError: null,
    protocolStatus: 'idle',
    protocolItems: [],
    protocolError: null,
    AZStatus: 'idle',
    AZItems: [],
    AZError: null,
    shareGroupStatus: 'idle',
    shareGroupItems: [],
    shareGroupError: null,
    shareNetworkStatus: 'idle',
    shareNetworkItems: [],
    shareNetworkError: null,
    shareTypeStatus: 'idle',
    shareTypeItems: [],
    shareTypeError: null,
    shareSnapshotStatus: 'idle',
    shareSnapshotItems: [],
    shareSnapshotError: null,
  },
  reducers: {

    resetSharesList: (state) => {
      state.items = []
      state.status = 'idle'
    },
    resetSharesGroupList: (state) => {
      state.shareGroupStatus = 'idle'
      state.shareGroupItems = []
    },
    resetCreateStatus: (state) => {
      state.createStatus = 'idle'
      state.createError = null
    },
    resetUpdateStatus: (state) => {
      state.updateError = null
      state.updatedItems = null
      state.updateStatus = "idle"
    },
    resetDeleteStatus: (state) => {
      state.deleteStatus = 'idle'
      state.deleteError = null,
        state.deleteErrorBulk = null,
        state.deleteStatusBulk = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSharesList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchSharesList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSharesList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      // Create Share
      .addCase(createShare.pending, (state) => {
        state.createStatus = 'loading';
      })
      .addCase(createShare.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createdItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(createShare.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createdItems = action.payload as any
        state.createError = (action.payload) as any;
      })
      // Update Share
      .addCase(updateShare.pending, (state) => {
        state.updateStatus = 'loading';
      })
      .addCase(updateShare.fulfilled, (state, action) => {
        state.updateStatus = 'succeeded';
        state.updatedItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(updateShare.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.updatedItems = action.payload as any
        state.updateError = (action.payload) as any;
      })
      // Delete Share
      .addCase(deleteShare.pending, (state) => {
        state.deleteStatus = 'loading';
      })
      .addCase(deleteShare.fulfilled, (state, action) => {
        state.deleteStatus = 'succeeded';
        state.deletedItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(deleteShare.rejected, (state, action) => {
        state.deleteStatus = 'failed';
        state.deleteError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      // Bulk Delete Share
      .addCase(deleteShareBulk.pending, (state) => {
        state.deleteStatusBulk = 'loading';
      })
      .addCase(deleteShareBulk.fulfilled, (state, action) => {
        state.deleteStatusBulk = 'succeeded';
        state.deletedItemsBulk = action.payload; // The data returned by the payloadCreator
      })
      .addCase(deleteShareBulk.rejected, (state, action) => {
        state.deleteStatusBulk = 'failed';
        state.deleteErrorBulk = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      //Fetch Protocol
      .addCase(fetchSharesProtocolList.pending, (state) => {
        state.protocolStatus = 'loading';
      })
      .addCase(fetchSharesProtocolList.fulfilled, (state, action) => {
        state.protocolStatus = 'succeeded';
        state.protocolItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSharesProtocolList.rejected, (state, action) => {
        state.protocolStatus = 'failed';
        state.protocolError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      //Fetch AZ
      .addCase(fetchSharesAZList.pending, (state) => {
        state.AZStatus = 'loading';
      })
      .addCase(fetchSharesAZList.fulfilled, (state, action) => {
        state.AZStatus = 'succeeded';
        state.AZItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSharesAZList.rejected, (state, action) => {
        state.AZStatus = 'failed';
        state.AZError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      //Fetch Share Groups
      .addCase(fetchSharesGroupList.pending, (state) => {
        state.shareGroupStatus = 'loading';
      })
      .addCase(fetchSharesGroupList.fulfilled, (state, action) => {
        state.shareGroupStatus = 'succeeded';
        state.shareGroupItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSharesGroupList.rejected, (state, action) => {
        state.shareGroupStatus = 'failed';
        state.shareGroupError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      //Fetch Share Network
      .addCase(fetchSharesNetworkList.pending, (state) => {
        state.shareNetworkStatus = 'loading';
      })
      .addCase(fetchSharesNetworkList.fulfilled, (state, action) => {
        state.shareNetworkStatus = 'succeeded';
        state.shareNetworkItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSharesNetworkList.rejected, (state, action) => {
        state.shareNetworkStatus = 'failed';
        state.shareNetworkError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      //Fetch Share Type
      .addCase(fetchSharesTypeList.pending, (state) => {
        state.shareTypeStatus = 'loading';
      })
      .addCase(fetchSharesTypeList.fulfilled, (state, action) => {
        state.shareTypeStatus = 'succeeded';
        state.shareTypeItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSharesTypeList.rejected, (state, action) => {
        state.shareTypeStatus = 'failed';
        state.shareTypeError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      //Fetch Share Type
      .addCase(fetchSharesSnapshotList.pending, (state) => {
        state.shareSnapshotStatus = 'loading';
      })
      .addCase(fetchSharesSnapshotList.fulfilled, (state, action) => {
        state.shareSnapshotStatus = 'succeeded';
        state.shareSnapshotItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSharesSnapshotList.rejected, (state, action) => {
        state.shareSnapshotStatus = 'failed';
        state.shareSnapshotError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetSharesList, resetCreateStatus
  , resetUpdateStatus, resetDeleteStatus, resetSharesGroupList } = sharesListSlice.actions;
export default sharesListSlice.reducer;
