import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  bulkDeletedItems: null,
  bulkDeleteStatus: "idle",
  bulkDeleteError: null,
  deleteItems: null,
  deleteStatus: "idle",
  deleteError: null,
  editItems: null,
  editStatus: "idle",
  editError: null
};
const deleteShareSnapshotBulk = createAsyncThunk(
  "storage/shareSnapshot/DeleteBulk",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/snapshots/share_snapshots/delete",
        {
          snapshot_ids: data.shareSnapshotIds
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
const deleteShareSnapshot = createAsyncThunk(
  "storage/FileStorage/ShareSnapshot/deleteShareSnapshot",
  async (deleteShareSnapshot2, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `shares/snapshots/${deleteShareSnapshot2.snapshot_id}`,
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
const editShareSnapshot = createAsyncThunk(
  "storage/filestorage/ShareSnapshot/editShareSnapshot",
  async (newObjectData, { rejectWithValue }) => {
    try {
      const { snapshot_id, ...payloadData } = newObjectData;
      const response = await api.post(
        `/shares/snapshots/${snapshot_id}/edit`,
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
const shareSnapshotActionsSlice = createSlice({
  name: "shareSnapshotActions",
  initialState,
  reducers: {
    resetShareSnapshotBulkDelete: (state) => {
      state.bulkDeletedItems = null;
      state.bulkDeleteError = null;
      state.bulkDeleteStatus = "idle";
    },
    resetDeleteShareSnapshot: (state) => {
      state.deleteItems = [];
      state.deleteStatus = "idle";
      state.deleteError = null;
    },
    resetEditShareSnapshot: (state) => {
      state.editItems = [];
      state.editStatus = "idle";
      state.editError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(deleteShareSnapshotBulk.pending, (state) => {
      state.bulkDeleteStatus = "loading";
    }).addCase(deleteShareSnapshotBulk.fulfilled, (state, action) => {
      state.bulkDeleteStatus = "succeeded";
      state.bulkDeletedItems = action.payload;
    }).addCase(deleteShareSnapshotBulk.rejected, (state, action) => {
      state.bulkDeleteStatus = "failed";
      state.bulkDeleteError = action.payload || action.error.message;
    }).addCase(deleteShareSnapshot.pending, (state) => {
      state.deleteStatus = "loading";
    }).addCase(deleteShareSnapshot.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.deleteItems = action.payload;
    }).addCase(deleteShareSnapshot.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.deleteError = action.payload || action.error.message;
    }).addCase(editShareSnapshot.pending, (state) => {
      state.editStatus = "loading";
    }).addCase(editShareSnapshot.fulfilled, (state, action) => {
      state.editStatus = "succeeded";
      state.editItems = action.payload;
    }).addCase(editShareSnapshot.rejected, (state, action) => {
      state.editStatus = "failed";
      state.editError = action.payload || action.error.message;
    });
  }
});
const {
  resetEditShareSnapshot,
  resetDeleteShareSnapshot,
  resetShareSnapshotBulkDelete
} = shareSnapshotActionsSlice.actions;
const shareSnapshotActionsSlice_default = shareSnapshotActionsSlice.reducer;

export { shareSnapshotActionsSlice_default as default, deleteShareSnapshot, deleteShareSnapshotBulk, editShareSnapshot, resetDeleteShareSnapshot, resetEditShareSnapshot, resetShareSnapshotBulkDelete };
