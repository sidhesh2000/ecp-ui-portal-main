import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  details: {},
  status: "idle",
  error: null,
  detailsStatus: "idle",
  detailsError: null,
  createStatus: "idle",
  createError: null,
  deleteStatus: "idle",
  deleteError: null,
  mainTab: 0,
  subTab: 0
};
const fetchGroupSnapshotList = createAsyncThunk(
  "groupSnapshot/fetchgroupSnapshotList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/cinder/group_snapshots", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch group snapshot data");
    }
  }
);
const fetchGroupSnapshotDetails = createAsyncThunk(
  "groupSnapshot/fetchDetail",
  async (snapshotId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/group_snapshots/${snapshotId}`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch group snapshot details");
    }
  }
);
const createGroupSnapshot = createAsyncThunk(
  "groupSnapshot/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/group_snapshots/create_group`,
        {
          group_snapshot_id: payload.group_snapshot_id,
          name: payload.name,
          description: payload.description || ""
        },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error?.response?.data?.error || "Failed to create group from snapshot"
      );
    }
  }
);
const deleteGroupSnapshot = createAsyncThunk(
  "groupSnapshot/delete",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/cinder/group_snapshots/${payload.group_snapshot_id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return {
        ...response.data,
        deletedId: payload.group_snapshot_id
      };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || error?.response?.data?.error || "Failed to delete group snapshot"
      );
    }
  }
);
const groupSnapshotSlice = createSlice({
  name: "groupSnapshotList",
  initialState,
  reducers: {
    resetGroupSnapshotList: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    },
    resetGroupSnapshotDetails: (state) => {
      state.details = {};
      state.detailsStatus = "idle";
      state.detailsError = null;
      state.mainTab = 0;
      state.subTab = 0;
    },
    resetCreateGroupSnapshot: (state) => {
      state.createStatus = "idle";
      state.createError = null;
    },
    resetDeleteGroupSnapshot: (state) => {
      state.deleteStatus = "idle";
      state.deleteError = null;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchGroupSnapshotList.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchGroupSnapshotList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchGroupSnapshotList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchGroupSnapshotDetails.pending, (state) => {
      state.detailsStatus = "loading";
    }).addCase(fetchGroupSnapshotDetails.fulfilled, (state, action) => {
      state.detailsStatus = "succeeded";
      state.details = action.payload;
    }).addCase(fetchGroupSnapshotDetails.rejected, (state, action) => {
      state.detailsStatus = "failed";
      state.detailsError = action.payload;
    }).addCase(createGroupSnapshot.pending, (state) => {
      state.createStatus = "loading";
      state.createError = null;
    }).addCase(createGroupSnapshot.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      state.createError = null;
      if (state.items?.data && action.payload?.data) {
        state.items.data.unshift(action.payload.data);
      }
    }).addCase(createGroupSnapshot.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createError = action.payload;
    }).addCase(deleteGroupSnapshot.pending, (state) => {
      state.deleteStatus = "loading";
      state.deleteError = null;
    }).addCase(deleteGroupSnapshot.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.deleteError = null;
      if (state.items?.data && action.payload?.deletedId) {
        state.items.data = state.items.data.filter(
          (item) => item.id !== action.payload.deletedId
        );
      }
    }).addCase(deleteGroupSnapshot.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.deleteError = action.payload;
    });
  }
});
const {
  resetGroupSnapshotList,
  resetGroupSnapshotDetails,
  resetCreateGroupSnapshot,
  resetDeleteGroupSnapshot,
  setSliceMainTab,
  setSliceSubTab
} = groupSnapshotSlice.actions;
const groupSnapshotSlice_default = groupSnapshotSlice.reducer;

export { createGroupSnapshot, groupSnapshotSlice_default as default, deleteGroupSnapshot, fetchGroupSnapshotDetails, fetchGroupSnapshotList, resetCreateGroupSnapshot, resetDeleteGroupSnapshot, resetGroupSnapshotDetails, resetGroupSnapshotList, setSliceMainTab, setSliceSubTab };
