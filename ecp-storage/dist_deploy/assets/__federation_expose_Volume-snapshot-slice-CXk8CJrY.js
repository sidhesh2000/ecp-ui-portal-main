import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  details: {},
  status: {
    volSnapshotListStatus: "idle",
    volSnapShotDetailsStatus: "idle",
    volSnapShotEditStatus: "idle",
    volSnapShotUpdateMetadata: "idle",
    volSnapShotSingleDeleteStatus: "idle",
    volSnapShotBulkDeleteStatus: "idle"
  },
  error: null,
  subTab: 0
};
const fetchVolumeSnapshotList = createAsyncThunk(
  "volumeSnapshot/fetchVolumeSnapshotList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/volume_snapshots`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Key Pair data");
    }
  }
);
const fetchVolumeSnapshotDetails = createAsyncThunk(
  "volumeSnapshot/fetchDetail",
  // Action type prefix
  async (snapshotId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/volume_snapshots/${snapshotId}`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot details");
    }
  }
);
const editVolumeSnapshot = createAsyncThunk(
  "volumeSnapshot/edit",
  // Action type prefix
  async ({ snapshotId, editPayload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/volume_snapshots/${snapshotId}/edit`, editPayload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to update volume snapshot");
    }
  }
);
const updateVolSnapshotMetaData = createAsyncThunk(
  "volumeSnapshot/updateMetadata",
  async ({ snapshot_id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/volume_snapshots/${snapshot_id}/metadata`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to update volume snapshot meta data");
    }
  }
);
const singleDeleteVolumeSnapshot = createAsyncThunk(
  "volumeSnapshot/singleDelete",
  // Action type prefix
  async (snapshotId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/cinder/volume_snapshots/${snapshotId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot details");
    }
  }
);
const bulkDeleteVolumeSnapshot = createAsyncThunk(
  "volumeSnapshot/bulkDelete",
  // Action type prefix
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/cinder/volume_snapshots/delete_snapshots", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot details");
    }
  }
);
const volumeSnapshotSlice = createSlice({
  name: "VolumeSnapshotList",
  initialState,
  reducers: {
    resetVolumeSnapshotList: (state) => {
      state.items = null;
      state.status.volSnapshotListStatus = "idle";
    },
    resetVolumeSnapshotDetails: (state) => {
      state.details = {};
      state.status.volSnapShotDetailsStatus = "idle";
      state.subTab = 0;
    },
    resetVolumeSnapshotStatus: (state) => {
      state.status.volSnapShotEditStatus = "idle";
      state.status.volSnapShotSingleDeleteStatus = "idle";
      state.status.volSnapShotBulkDeleteStatus = "idle";
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchVolumeSnapshotList.pending, (state) => {
      state.status.volSnapshotListStatus = "loading";
    }).addCase(fetchVolumeSnapshotList.fulfilled, (state, action) => {
      state.items = action.payload;
      state.status.volSnapshotListStatus = "succeeded";
    }).addCase(fetchVolumeSnapshotList.rejected, (state, action) => {
      state.status.volSnapshotListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchVolumeSnapshotDetails.pending, (state) => {
      state.status.volSnapShotDetailsStatus = "loading";
    }).addCase(fetchVolumeSnapshotDetails.fulfilled, (state, action) => {
      state.status.volSnapShotDetailsStatus = "succeeded";
      state.details = action.payload;
    }).addCase(fetchVolumeSnapshotDetails.rejected, (state, action) => {
      state.status.volSnapShotDetailsStatus = "failed";
      state.error = action.payload;
    }).addCase(editVolumeSnapshot.pending, (state) => {
      state.status.volSnapShotEditStatus = "idle";
    }).addCase(editVolumeSnapshot.fulfilled, (state) => {
      state.status.volSnapShotEditStatus = "succeeded";
    }).addCase(editVolumeSnapshot.rejected, (state, action) => {
      state.status.volSnapShotEditStatus = "failed";
      state.error = action.payload;
    }).addCase(updateVolSnapshotMetaData.pending, (state) => {
      state.status.volSnapShotUpdateMetadata = "idle";
    }).addCase(updateVolSnapshotMetaData.fulfilled, (state) => {
      state.status.volSnapShotUpdateMetadata = "succeeded";
    }).addCase(updateVolSnapshotMetaData.rejected, (state, action) => {
      state.status.volSnapShotUpdateMetadata = "failed";
      state.error = action.payload;
    }).addCase(singleDeleteVolumeSnapshot.pending, (state) => {
      state.status.volSnapShotSingleDeleteStatus = "idle";
    }).addCase(singleDeleteVolumeSnapshot.fulfilled, (state) => {
      state.status.volSnapShotSingleDeleteStatus = "succeeded";
    }).addCase(singleDeleteVolumeSnapshot.rejected, (state, action) => {
      state.status.volSnapShotSingleDeleteStatus = "failed";
      state.error = action.payload;
    }).addCase(bulkDeleteVolumeSnapshot.pending, (state) => {
      state.status.volSnapShotBulkDeleteStatus = "idle";
    }).addCase(bulkDeleteVolumeSnapshot.fulfilled, (state) => {
      state.status.volSnapShotBulkDeleteStatus = "succeeded";
    }).addCase(bulkDeleteVolumeSnapshot.rejected, (state, action) => {
      state.status.volSnapShotBulkDeleteStatus = "failed";
      state.error = action.payload;
    });
  }
});
const {
  resetVolumeSnapshotList,
  resetVolumeSnapshotDetails,
  resetVolumeSnapshotStatus,
  setSliceSubTab
} = volumeSnapshotSlice.actions;
const volumeSnapshotSlice_default = volumeSnapshotSlice.reducer;

export { bulkDeleteVolumeSnapshot, volumeSnapshotSlice_default as default, editVolumeSnapshot, fetchVolumeSnapshotDetails, fetchVolumeSnapshotList, resetVolumeSnapshotDetails, resetVolumeSnapshotList, resetVolumeSnapshotStatus, setSliceSubTab, singleDeleteVolumeSnapshot, updateVolSnapshotMetaData };
