import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const editVolume = createAsyncThunk(
  "storage/editVolume",
  async ({ editVolumePayload, volume_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/volumes/${volume_id}/edit`,
        editVolumePayload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const extendVolume = createAsyncThunk(
  "storage/extendVolume",
  async ({ extendVolumePayload, volume_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/volumes/${volume_id}/extend`,
        extendVolumePayload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const volumeDelete = createAsyncThunk(
  "storage/volume/delete",
  async (volume_id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/cinder/volumes/${volume_id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to delete Security Service"
      );
    }
  }
);
const attachmentsList = createAsyncThunk(
  "stoage/volume/attachmentsList",
  // Action type prefix
  async (volume_id, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/cinder/volumes/${volume_id}/attachments`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Attachments List"
      );
    }
  }
);
const detachVolume = createAsyncThunk(
  "storage/volume/detach",
  async ({ detachVolumePayload, volume_id }, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/cinder/volumes/${volume_id}/attachments`,
        {
          data: detachVolumePayload
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to Detach Volume"
      );
    }
  }
);
const attachVolume = createAsyncThunk(
  "storage/volume/attach",
  async ({ attachVolumePayload, volume_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/volumes/${volume_id}/attachments`,
        attachVolumePayload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to Attach Volume"
      );
    }
  }
);
const serverList = createAsyncThunk(
  "stoage/volume/serverList",
  // Action type prefix
  async (volume_id, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/cinder/volumes/${volume_id}/attachable-servers`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Attachments List"
      );
    }
  }
);
const createVolumeType = createAsyncThunk(
  "storage/volume/createVolumeType",
  async ({ createVolumeTypePayload, volume_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/volumes/${volume_id}/actions/retype`,
        createVolumeTypePayload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to Attach Volume"
      );
    }
  }
);
const diskFormatList = createAsyncThunk(
  "stoage/volume/disFormatList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/disk-formats`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Attachments List"
      );
    }
  }
);
const uploadVolumeToImage = createAsyncThunk(
  "storage/volume/uploadVolumeToImage",
  async ({ uploadVolumeToImagePayload, volume_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/volumes/${volume_id}/actions/upload_image`,
        uploadVolumeToImagePayload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to Attach Volume"
      );
    }
  }
);
const createVolumeSnapshot = createAsyncThunk(
  "storage/volume/createVolumeSnapshot",
  async ({ snapshotPayload, volume_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/volumes/${volume_id}/actions/create_snapshot`,
        snapshotPayload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to Attach Volume"
      );
    }
  }
);
const snapshotChartSummary = createAsyncThunk(
  "stoage/volume/snapshotSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/snapshot_summary`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Attachments List"
      );
    }
  }
);
const updateVolMetaData = createAsyncThunk(
  "stoage/volume/updateMetadata",
  async ({ volume_id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/volumes/${volume_id}/metadata`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to update volume snapshot meta data");
    }
  }
);
const initialState = {
  items: {
    attachmentsList: null,
    serverAttachmentList: null,
    diskFormatList: null,
    snapshotSummary: null
  },
  status: {
    editVolumeStatus: "idle",
    extendVolumeStatus: "idle",
    deleteVolumeStatus: "idle",
    attachmentsListStatus: "idle",
    detachVolumeStatus: "idle",
    attachVolumeStatus: "idle",
    serverAttachListStatus: "idle",
    createVolumeTypeStatus: "idle",
    diskFormatListStatus: "idle",
    uploadVolumeToImageStatus: "idle",
    ceateVolumeSnapshotStatus: "idle",
    snapshotSummaryStatus: "idle",
    updateMetaDataStatus: "idle"
  },
  error: null
};
const volumeActionsSlice = createSlice({
  name: "volumeActions",
  initialState,
  reducers: {
    restEditVolume: (state) => {
      state.status.editVolumeStatus = "idle";
      state.error = null;
    },
    restExtendVolume: (state) => {
      state.status.extendVolumeStatus = "idle";
      state.error = null;
    },
    restDeleteVolume: (state) => {
      state.status.deleteVolumeStatus = "idle";
      state.error = null;
    },
    restAttachmentsList: (state) => {
      state.items.attachmentsList = null;
      state.status.deleteVolumeStatus = "idle";
      state.error = null;
    },
    restSnapshotSummary: (state) => {
      state.items.snapshotSummary = null;
      state.status.snapshotSummaryStatus = "idle";
      state.error = null;
    },
    restDiskFormatList: (state) => {
      state.items.diskFormatList = null;
      state.status.diskFormatListStatus = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(editVolume.pending, (state) => {
      state.status.editVolumeStatus = "loading";
    }).addCase(editVolume.fulfilled, (state) => {
      state.status.editVolumeStatus = "succeeded";
    }).addCase(editVolume.rejected, (state, action) => {
      state.status.editVolumeStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(extendVolume.pending, (state) => {
      state.status.extendVolumeStatus = "loading";
    }).addCase(extendVolume.fulfilled, (state) => {
      state.status.extendVolumeStatus = "succeeded";
    }).addCase(extendVolume.rejected, (state, action) => {
      state.status.extendVolumeStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(volumeDelete.pending, (state) => {
      state.status.deleteVolumeStatus = "loading";
    }).addCase(volumeDelete.fulfilled, (state) => {
      state.status.deleteVolumeStatus = "succeeded";
    }).addCase(volumeDelete.rejected, (state, action) => {
      state.status.deleteVolumeStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(attachmentsList.pending, (state) => {
      state.status.attachmentsListStatus = "loading";
    }).addCase(attachmentsList.fulfilled, (state, action) => {
      state.status.attachmentsListStatus = "succeeded";
      state.items.attachmentsList = action.payload;
    }).addCase(attachmentsList.rejected, (state, action) => {
      state.status.attachmentsListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(detachVolume.pending, (state) => {
      state.status.detachVolumeStatus = "loading";
    }).addCase(detachVolume.fulfilled, (state) => {
      state.status.detachVolumeStatus = "succeeded";
    }).addCase(detachVolume.rejected, (state, action) => {
      state.status.detachVolumeStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(attachVolume.pending, (state) => {
      state.status.attachVolumeStatus = "loading";
    }).addCase(attachVolume.fulfilled, (state) => {
      state.status.attachVolumeStatus = "succeeded";
    }).addCase(attachVolume.rejected, (state, action) => {
      state.status.attachVolumeStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(serverList.pending, (state) => {
      state.status.serverAttachListStatus = "loading";
    }).addCase(serverList.fulfilled, (state, action) => {
      state.status.serverAttachListStatus = "succeeded";
      state.items.serverAttachmentList = action.payload;
    }).addCase(serverList.rejected, (state, action) => {
      state.status.serverAttachListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createVolumeType.pending, (state) => {
      state.status.createVolumeTypeStatus = "loading";
    }).addCase(createVolumeType.fulfilled, (state) => {
      state.status.createVolumeTypeStatus = "succeeded";
    }).addCase(createVolumeType.rejected, (state, action) => {
      state.status.createVolumeTypeStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(diskFormatList.pending, (state) => {
      state.status.diskFormatListStatus = "loading";
    }).addCase(diskFormatList.fulfilled, (state, action) => {
      state.status.diskFormatListStatus = "succeeded";
      state.items.diskFormatList = action.payload;
    }).addCase(diskFormatList.rejected, (state, action) => {
      state.status.diskFormatListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(uploadVolumeToImage.pending, (state) => {
      state.status.uploadVolumeToImageStatus = "loading";
    }).addCase(uploadVolumeToImage.fulfilled, (state) => {
      state.status.uploadVolumeToImageStatus = "succeeded";
    }).addCase(uploadVolumeToImage.rejected, (state, action) => {
      state.status.uploadVolumeToImageStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createVolumeSnapshot.pending, (state) => {
      state.status.ceateVolumeSnapshotStatus = "loading";
    }).addCase(createVolumeSnapshot.fulfilled, (state) => {
      state.status.ceateVolumeSnapshotStatus = "succeeded";
    }).addCase(createVolumeSnapshot.rejected, (state, action) => {
      state.status.ceateVolumeSnapshotStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(snapshotChartSummary.pending, (state) => {
      state.status.snapshotSummaryStatus = "loading";
    }).addCase(snapshotChartSummary.fulfilled, (state, action) => {
      state.status.snapshotSummaryStatus = "succeeded";
      state.items.snapshotSummary = action.payload;
    }).addCase(snapshotChartSummary.rejected, (state, action) => {
      state.status.snapshotSummaryStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(updateVolMetaData.pending, (state) => {
      state.status.updateMetaDataStatus = "loading";
    }).addCase(updateVolMetaData.fulfilled, (state) => {
      state.status.updateMetaDataStatus = "succeeded";
    }).addCase(updateVolMetaData.rejected, (state, action) => {
      state.status.updateMetaDataStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  restEditVolume,
  restExtendVolume,
  restDeleteVolume,
  restAttachmentsList,
  restSnapshotSummary,
  restDiskFormatList
} = volumeActionsSlice.actions;
const volumeActionSlice = volumeActionsSlice.reducer;

export { attachVolume, attachmentsList, createVolumeSnapshot, createVolumeType, volumeActionSlice as default, detachVolume, diskFormatList, editVolume, extendVolume, restAttachmentsList, restDeleteVolume, restDiskFormatList, restEditVolume, restExtendVolume, restSnapshotSummary, serverList, snapshotChartSummary, updateVolMetaData, uploadVolumeToImage, volumeDelete };
