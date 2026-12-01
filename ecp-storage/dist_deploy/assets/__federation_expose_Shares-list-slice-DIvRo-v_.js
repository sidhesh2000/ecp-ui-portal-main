import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchSharesList = createAsyncThunk(
  "storage/SharesList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const createShare = createAsyncThunk(
  "storage/CreateShare",
  // Action type prefix
  async (createShareData, { rejectWithValue }) => {
    try {
      const response = await api.post("/shares", createShareData, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);
const updateShare = createAsyncThunk(
  "storage/UpdateShare",
  // Action type prefix
  async (updateShareData, { rejectWithValue }) => {
    try {
      const { shareId, ...payload } = updateShareData;
      const response = await api.post("/shares/" + shareId, payload, {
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
const deleteShare = createAsyncThunk(
  "storage/DeleteShare",
  // Action type prefix
  async (shareId, { rejectWithValue }) => {
    try {
      const response = await api.delete("/shares/" + shareId, {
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
const deleteShareBulk = createAsyncThunk(
  "storage/DeleteShareBulk",
  // Action type prefix
  async (shareIds, { rejectWithValue }) => {
    try {
      const response = await api.post("/shares/shares/delete", {
        share_ids: shareIds
      }, {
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
const fetchSharesProtocolList = createAsyncThunk(
  "storage/SharesProtocolList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/shares/protocols", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const fetchSharesAZList = createAsyncThunk(
  "storage/SharesAZList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/shares/availability_zones?refresh=true", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const fetchSharesTypeList = createAsyncThunk(
  "storage/SharesTypeList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/shares/share_types", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const fetchSharesGroupList = createAsyncThunk(
  "storage/SharesGroupList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/groups/share_groups?refresh=true", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const fetchSharesNetworkList = createAsyncThunk(
  "storage/SharesNetworkList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/networks/share_networks?refresh=true", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const fetchSharesSnapshotList = createAsyncThunk(
  "storage/SharesSnapshotList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/snapshots/share_snapshots?refresh=true", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const sharesListSlice = createSlice({
  name: "sharesList",
  initialState: {
    items: [],
    status: "idle",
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
    protocolStatus: "idle",
    protocolItems: [],
    protocolError: null,
    AZStatus: "idle",
    AZItems: [],
    AZError: null,
    shareGroupStatus: "idle",
    shareGroupItems: [],
    shareGroupError: null,
    shareNetworkStatus: "idle",
    shareNetworkItems: [],
    shareNetworkError: null,
    shareTypeStatus: "idle",
    shareTypeItems: [],
    shareTypeError: null,
    shareSnapshotStatus: "idle",
    shareSnapshotItems: [],
    shareSnapshotError: null
  },
  reducers: {
    resetSharesList: (state) => {
      state.items = [];
      state.status = "idle";
    },
    resetSharesGroupList: (state) => {
      state.shareGroupStatus = "idle";
      state.shareGroupItems = [];
    },
    resetCreateStatus: (state) => {
      state.createStatus = "idle";
      state.createError = null;
    },
    resetUpdateStatus: (state) => {
      state.updateError = null;
      state.updatedItems = null;
      state.updateStatus = "idle";
    },
    resetDeleteStatus: (state) => {
      state.deleteStatus = "idle";
      state.deleteError = null, state.deleteErrorBulk = null, state.deleteStatusBulk = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchSharesList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchSharesList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchSharesList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createShare.pending, (state) => {
      state.createStatus = "loading";
    }).addCase(createShare.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      state.createdItems = action.payload;
    }).addCase(createShare.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createdItems = action.payload;
      state.createError = action.payload;
    }).addCase(updateShare.pending, (state) => {
      state.updateStatus = "loading";
    }).addCase(updateShare.fulfilled, (state, action) => {
      state.updateStatus = "succeeded";
      state.updatedItems = action.payload;
    }).addCase(updateShare.rejected, (state, action) => {
      state.updateStatus = "failed";
      state.updatedItems = action.payload;
      state.updateError = action.payload;
    }).addCase(deleteShare.pending, (state) => {
      state.deleteStatus = "loading";
    }).addCase(deleteShare.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.deletedItems = action.payload;
    }).addCase(deleteShare.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.deleteError = action.payload || action.error.message;
    }).addCase(deleteShareBulk.pending, (state) => {
      state.deleteStatusBulk = "loading";
    }).addCase(deleteShareBulk.fulfilled, (state, action) => {
      state.deleteStatusBulk = "succeeded";
      state.deletedItemsBulk = action.payload;
    }).addCase(deleteShareBulk.rejected, (state, action) => {
      state.deleteStatusBulk = "failed";
      state.deleteErrorBulk = action.payload || action.error.message;
    }).addCase(fetchSharesProtocolList.pending, (state) => {
      state.protocolStatus = "loading";
    }).addCase(fetchSharesProtocolList.fulfilled, (state, action) => {
      state.protocolStatus = "succeeded";
      state.protocolItems = action.payload;
    }).addCase(fetchSharesProtocolList.rejected, (state, action) => {
      state.protocolStatus = "failed";
      state.protocolError = action.payload || action.error.message;
    }).addCase(fetchSharesAZList.pending, (state) => {
      state.AZStatus = "loading";
    }).addCase(fetchSharesAZList.fulfilled, (state, action) => {
      state.AZStatus = "succeeded";
      state.AZItems = action.payload;
    }).addCase(fetchSharesAZList.rejected, (state, action) => {
      state.AZStatus = "failed";
      state.AZError = action.payload || action.error.message;
    }).addCase(fetchSharesGroupList.pending, (state) => {
      state.shareGroupStatus = "loading";
    }).addCase(fetchSharesGroupList.fulfilled, (state, action) => {
      state.shareGroupStatus = "succeeded";
      state.shareGroupItems = action.payload;
    }).addCase(fetchSharesGroupList.rejected, (state, action) => {
      state.shareGroupStatus = "failed";
      state.shareGroupError = action.payload || action.error.message;
    }).addCase(fetchSharesNetworkList.pending, (state) => {
      state.shareNetworkStatus = "loading";
    }).addCase(fetchSharesNetworkList.fulfilled, (state, action) => {
      state.shareNetworkStatus = "succeeded";
      state.shareNetworkItems = action.payload;
    }).addCase(fetchSharesNetworkList.rejected, (state, action) => {
      state.shareNetworkStatus = "failed";
      state.shareNetworkError = action.payload || action.error.message;
    }).addCase(fetchSharesTypeList.pending, (state) => {
      state.shareTypeStatus = "loading";
    }).addCase(fetchSharesTypeList.fulfilled, (state, action) => {
      state.shareTypeStatus = "succeeded";
      state.shareTypeItems = action.payload;
    }).addCase(fetchSharesTypeList.rejected, (state, action) => {
      state.shareTypeStatus = "failed";
      state.shareTypeError = action.payload || action.error.message;
    }).addCase(fetchSharesSnapshotList.pending, (state) => {
      state.shareSnapshotStatus = "loading";
    }).addCase(fetchSharesSnapshotList.fulfilled, (state, action) => {
      state.shareSnapshotStatus = "succeeded";
      state.shareSnapshotItems = action.payload;
    }).addCase(fetchSharesSnapshotList.rejected, (state, action) => {
      state.shareSnapshotStatus = "failed";
      state.shareSnapshotError = action.payload || action.error.message;
    });
  }
});
const {
  resetSharesList,
  resetCreateStatus,
  resetUpdateStatus,
  resetDeleteStatus,
  resetSharesGroupList
} = sharesListSlice.actions;
const sharesListSlice_default = sharesListSlice.reducer;

export { createShare, sharesListSlice_default as default, deleteShare, deleteShareBulk, fetchSharesAZList, fetchSharesGroupList, fetchSharesList, fetchSharesNetworkList, fetchSharesProtocolList, fetchSharesSnapshotList, fetchSharesTypeList, resetCreateStatus, resetDeleteStatus, resetSharesGroupList, resetSharesList, resetUpdateStatus, updateShare };
