import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  details: {},
  status: "idle",
  editStatus: "idle",
  singleShareGroupSnapshotDeleteStatus: "idle",
  bulkShareGroupSnapshotDeleteStatus: "idle",
  error: null
};
const fetchShareGroupSnapshotList = createAsyncThunk(
  "shareGroupSnapshot/fetchShareGroupSnapshotList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/group_snapshots/share_group_snapshots`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Share Group Snapshot data");
    }
  }
);
const detailsShareGroupSnapshotList = createAsyncThunk(
  "shareGroupSnapshot/detailsShareGroupSnapshotList",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/group_snapshots/share_group_snapshots/${id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to read Share Group Snapshot details");
    }
  }
);
const editShareGroupSnapshot = createAsyncThunk(
  "shareGroupSnapshot/editShareGroupSnapshot",
  async ({ id, name, description }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/group_snapshots/share_group_snapshots/${id}`, {
        name: name.trim(),
        description: description?.trim() || ""
      }, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("Edit API Response:", response.data);
      return { data: response.data, editedId: id };
    } catch (error) {
      console.error("Edit API Error:", error);
      const errorMessage = error.response?.data?.detail || error.response?.data?.message || error.message || "Failed to update share group snapshot";
      return rejectWithValue(errorMessage);
    }
  }
);
const singleDeleteShareGroupSnapshot = createAsyncThunk(
  "shareGroupSnapshot/deleteShareGroupSnapshot",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/shares/group_snapshots/share_group_snapshots/${id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("Delete API Response:", response.data);
      return { data: response.data, deletedId: id };
    } catch (error) {
      console.error("Delete API Error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const bulkDeleteShareGroupSnapshot = createAsyncThunk(
  "shareGroupSnapshot/bulkDeleteShareGroupSnapshot",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/shares/share_group_snapshots/delete", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to Delete Share Group snapshot");
    }
  }
);
const shareGroupSnapshotListSlice = createSlice({
  name: "ShareGroupSnapshotList",
  initialState,
  reducers: {
    resetShareGroupSnapshotList: (state) => {
      state.items = null;
      state.status = "idle";
    },
    resetShareGroupSnapshotActStatus: (state) => {
      state.editStatus = "idle";
      state.singleShareGroupSnapshotDeleteStatus = "idle";
      state.bulkShareGroupSnapshotDeleteStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchShareGroupSnapshotList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchShareGroupSnapshotList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchShareGroupSnapshotList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(detailsShareGroupSnapshotList.pending, (state) => {
      state.status = "loading";
    }).addCase(detailsShareGroupSnapshotList.fulfilled, (state, action) => {
      state.status = "succeeded";
      const id = action.meta.arg;
      state.details[id] = {
        data: action.payload.data,
        status: action.payload.status,
        error: action.payload.error ?? null
      };
    }).addCase(detailsShareGroupSnapshotList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(editShareGroupSnapshot.pending, (state) => {
      state.editStatus = "loading";
    }).addCase(editShareGroupSnapshot.fulfilled, (state, action) => {
      state.editStatus = "succeeded";
      const { editedId, data } = action.payload;
      if (state.items?.data) {
        const index = state.items.data.findIndex((item) => item.id === editedId);
        if (index !== -1 && data.data) {
          state.items.data[index] = {
            ...state.items.data[index],
            name: data.data.name,
            description: data.data.description
          };
        }
      }
      state.error = null;
    }).addCase(editShareGroupSnapshot.rejected, (state, action) => {
      state.editStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(singleDeleteShareGroupSnapshot.pending, (state) => {
      state.singleShareGroupSnapshotDeleteStatus = "loading";
    }).addCase(singleDeleteShareGroupSnapshot.fulfilled, (state, action) => {
      state.singleShareGroupSnapshotDeleteStatus = "succeeded";
      const { deletedId } = action.payload;
      if (state.items?.data) {
        state.items.data = state.items.data.filter(
          (item) => item.id !== deletedId
        );
      }
      state.error = null;
    }).addCase(singleDeleteShareGroupSnapshot.rejected, (state, action) => {
      state.singleShareGroupSnapshotDeleteStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(bulkDeleteShareGroupSnapshot.pending, (state) => {
      state.bulkShareGroupSnapshotDeleteStatus = "idle";
    }).addCase(bulkDeleteShareGroupSnapshot.fulfilled, (state) => {
      state.bulkShareGroupSnapshotDeleteStatus = "succeeded";
    }).addCase(bulkDeleteShareGroupSnapshot.rejected, (state, action) => {
      state.bulkShareGroupSnapshotDeleteStatus = "failed";
      state.error = action.payload;
    });
  }
});
const {
  resetShareGroupSnapshotList,
  resetShareGroupSnapshotActStatus
} = shareGroupSnapshotListSlice.actions;
const shareGroupSnapshotList = shareGroupSnapshotListSlice.reducer;

export { bulkDeleteShareGroupSnapshot, shareGroupSnapshotList as default, detailsShareGroupSnapshotList, editShareGroupSnapshot, fetchShareGroupSnapshotList, resetShareGroupSnapshotActStatus, resetShareGroupSnapshotList, singleDeleteShareGroupSnapshot };
