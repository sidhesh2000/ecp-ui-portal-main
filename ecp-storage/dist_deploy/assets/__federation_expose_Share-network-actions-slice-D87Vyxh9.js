import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  createItems: null,
  createStatus: "idle",
  createError: null,
  editItems: null,
  editStatus: "idle",
  editError: null,
  deleteItems: null,
  deleteStatus: "idle",
  deleteError: null,
  bulkDeletedItems: null,
  bulkDeleteStatus: "idle",
  bulkDeleteError: null
};
const EditShareNetwork = createAsyncThunk(
  "storage/FileStorage/editShareNetwork",
  async (EditShareNetworkObj, { rejectWithValue }) => {
    try {
      const { share_network_id, ...payloadData } = EditShareNetworkObj;
      const response = await api.post(
        `/shares/networks/share_networks/${share_network_id}`,
        payloadData,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const deleteShareNetwork = createAsyncThunk(
  "storage/FileStorage/ShareNetwork/deleteShareNetwork",
  async (obj, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `shares/networks/share_networks/${obj.share_network_id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const createShareNetwork = createAsyncThunk(
  "storage/FileStorage/createShareNetwork",
  async (CreateShareNetworkObj, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/networks/share_networks",
        CreateShareNetworkObj,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const deleteShareNetworkBulk = createAsyncThunk(
  "storage/shareNetwork/DeleteBulk",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/networks/share_network/delete",
        {
          share_network_ids: data.shareNetworkIds
        },
        {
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
const shareNetworkActionsSlice = createSlice({
  name: "shareNetworkActions",
  initialState,
  reducers: {
    resetCreateShareNetwork: (state) => {
      state.createItems = [];
      state.createStatus = "idle";
      state.createError = null;
    },
    resetEditShareNetwork: (state) => {
      state.editItems = [];
      state.editStatus = "idle";
      state.editError = null;
    },
    resetDeleteShareNetwork: (state) => {
      state.deleteItems = [];
      state.deleteStatus = "idle";
      state.deleteError = null;
    },
    resetShareNetworkBulkDelete: (state) => {
      state.bulkDeletedItems = null;
      state.bulkDeleteError = null;
      state.bulkDeleteStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(EditShareNetwork.pending, (state) => {
      state.editStatus = "loading";
    }).addCase(EditShareNetwork.fulfilled, (state, action) => {
      state.editStatus = "succeeded";
      state.editItems = action.payload;
    }).addCase(EditShareNetwork.rejected, (state, action) => {
      state.editStatus = "failed";
      state.editError = action.payload || action.error.message;
    }).addCase(deleteShareNetwork.pending, (state) => {
      state.deleteStatus = "loading";
    }).addCase(deleteShareNetwork.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.deleteItems = action.payload;
    }).addCase(deleteShareNetwork.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.deleteError = action.payload || action.error.message;
    }).addCase(createShareNetwork.pending, (state) => {
      state.createStatus = "loading";
    }).addCase(createShareNetwork.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      state.createItems = action.payload;
    }).addCase(createShareNetwork.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createError = action.payload || action.error.message;
    }).addCase(deleteShareNetworkBulk.pending, (state) => {
      state.bulkDeleteStatus = "loading";
    }).addCase(deleteShareNetworkBulk.fulfilled, (state, action) => {
      state.bulkDeleteStatus = "succeeded";
      state.bulkDeletedItems = action.payload;
    }).addCase(deleteShareNetworkBulk.rejected, (state, action) => {
      state.bulkDeleteStatus = "failed";
      state.bulkDeleteError = action.payload || action.error.message;
    });
  }
});
const {
  resetCreateShareNetwork,
  resetEditShareNetwork,
  resetDeleteShareNetwork,
  resetShareNetworkBulkDelete
} = shareNetworkActionsSlice.actions;
const shareNetworkActionsSlice_default = shareNetworkActionsSlice.reducer;

export { EditShareNetwork, createShareNetwork, shareNetworkActionsSlice_default as default, deleteShareNetwork, deleteShareNetworkBulk, resetCreateShareNetwork, resetDeleteShareNetwork, resetEditShareNetwork, resetShareNetworkBulkDelete };
