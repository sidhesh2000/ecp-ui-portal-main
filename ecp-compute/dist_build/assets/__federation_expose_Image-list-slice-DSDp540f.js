import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  imageDetails: null,
  OSTypeSummary: null,
  bootAssetItem: null,
  imageChoiceItem: null,
  imgDetailstatus: "idle",
  status: "idle",
  OSTypeSummaryStatus: "idle",
  unsavedFormInfo: null,
  apiStatus: {
    bootAsset: "idle",
    imageChoice: "idle",
    createImage: "idle",
    editImage: "idle",
    updateMetaDataImage: "idle",
    deleteImg: "idle",
    bulkDeleteImg: "idle"
  },
  error: null,
  mainTab: 0,
  subTab: 0,
  pageNumber: 1,
  rowsPerPage: 10
};
const fetchImageList = createAsyncThunk(
  "image/fetchImageList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/glance/images`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image data"
      );
    }
  }
);
const fetchImageDetails = createAsyncThunk(
  "image/fetchImageDetails",
  async (imageId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/glance/${imageId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image details"
      );
    }
  }
);
const fetchOSTypeSummary = createAsyncThunk(
  "image/fetchOSTypeSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(`glance/images/os_type_summary`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image OS Type"
      );
    }
  }
);
const fetchBootAssets = createAsyncThunk(
  "image/fetchBootAssets",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/glance/images/boot-assets", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image Boot Assets"
      );
    }
  }
);
const fetchImgChoices = createAsyncThunk(
  "image/fetchImgChoices",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/glance/images/choices", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image Choices"
      );
    }
  }
);
const createImage = createAsyncThunk(
  "image/createImage",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post("/glance/create_image", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to create Image");
    }
  }
);
const editImage = createAsyncThunk(
  "image/editImage",
  async ({ image_id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/glance/${image_id}/edit`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to edit Image");
    }
  }
);
const updateImageMetaData = createAsyncThunk(
  "image/updateImageMetaData",
  async ({ image_id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/glance/${image_id}/metadata`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to edit Image meta data");
    }
  }
);
const deleteImage = createAsyncThunk(
  "image/deleteImage",
  async (imageId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/glance/${imageId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to delete Image");
    }
  }
);
const bulkDeleteImages = createAsyncThunk(
  "image/bulkDeleteImages",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/glance/images/delete", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to delete Images"
      );
    }
  }
);
const imageListSlice = createSlice({
  name: "ImageList",
  initialState,
  reducers: {
    resetImageList: (state) => {
      state.status = "idle";
      state.items = null;
      state.OSTypeSummary = null;
      state.mainTab = 0;
      state.subTab = 0;
      state.pageNumber = 1;
      state.rowsPerPage = 10;
    },
    resetImgDetails: (state) => {
      state.imgDetailstatus = "idle", state.imageDetails = null;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    },
    setUnsavedImgFormInfo: (state, action) => {
      state.unsavedFormInfo = action.payload;
    },
    resetUnsavedImgFormInfo: (state) => {
      state.unsavedFormInfo = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchImageList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchImageList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchImageList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchImageDetails.pending, (state) => {
      state.imgDetailstatus = "loading";
    }).addCase(fetchImageDetails.fulfilled, (state, action) => {
      state.imgDetailstatus = "succeeded";
      state.imageDetails = action.payload;
    }).addCase(fetchImageDetails.rejected, (state, action) => {
      state.imgDetailstatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchOSTypeSummary.pending, (state) => {
      state.OSTypeSummaryStatus = "loading";
    }).addCase(fetchOSTypeSummary.fulfilled, (state, action) => {
      state.OSTypeSummaryStatus = "succeeded";
      state.OSTypeSummary = action.payload;
    }).addCase(fetchOSTypeSummary.rejected, (state, action) => {
      state.OSTypeSummaryStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchBootAssets.pending, (state) => {
      state.apiStatus.bootAsset = "loading";
    }).addCase(fetchBootAssets.fulfilled, (state, action) => {
      state.bootAssetItem = action.payload;
      state.apiStatus.bootAsset = "succeeded";
    }).addCase(fetchBootAssets.rejected, (state, action) => {
      state.apiStatus.bootAsset = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchImgChoices.pending, (state) => {
      state.apiStatus.imageChoice = "loading";
    }).addCase(fetchImgChoices.fulfilled, (state, action) => {
      state.imageChoiceItem = action.payload;
      state.apiStatus.imageChoice = "succeeded";
    }).addCase(fetchImgChoices.rejected, (state, action) => {
      state.apiStatus.imageChoice = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createImage.pending, (state) => {
      state.apiStatus.createImage = "loading";
    }).addCase(createImage.fulfilled, (state) => {
      state.apiStatus.createImage = "succeeded";
    }).addCase(createImage.rejected, (state, action) => {
      state.apiStatus.createImage = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(editImage.pending, (state) => {
      state.apiStatus.editImage = "loading";
    }).addCase(editImage.fulfilled, (state) => {
      state.apiStatus.editImage = "succeeded";
    }).addCase(editImage.rejected, (state, action) => {
      state.apiStatus.editImage = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(updateImageMetaData.pending, (state) => {
      state.apiStatus.updateMetaDataImage = "loading";
    }).addCase(updateImageMetaData.fulfilled, (state) => {
      state.apiStatus.updateMetaDataImage = "succeeded";
    }).addCase(updateImageMetaData.rejected, (state, action) => {
      state.apiStatus.updateMetaDataImage = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(deleteImage.pending, (state) => {
      state.apiStatus.deleteImg = "loading";
    }).addCase(deleteImage.fulfilled, (state) => {
      state.apiStatus.deleteImg = "succeeded";
    }).addCase(deleteImage.rejected, (state, action) => {
      state.apiStatus.deleteImg = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(bulkDeleteImages.pending, (state) => {
      state.apiStatus.bulkDeleteImg = "loading";
    }).addCase(bulkDeleteImages.fulfilled, (state) => {
      state.apiStatus.bulkDeleteImg = "succeeded";
    }).addCase(bulkDeleteImages.rejected, (state, action) => {
      state.apiStatus.bulkDeleteImg = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { setUnsavedImgFormInfo, resetUnsavedImgFormInfo, resetImageList, resetImgDetails, setSliceMainTab, setSliceSubTab } = imageListSlice.actions;
const imageListSlice_default = imageListSlice.reducer;

export { bulkDeleteImages, createImage, imageListSlice_default as default, deleteImage, editImage, fetchBootAssets, fetchImageDetails, fetchImageList, fetchImgChoices, fetchOSTypeSummary, resetImageList, resetImgDetails, resetUnsavedImgFormInfo, setSliceMainTab, setSliceSubTab, setUnsavedImgFormInfo, updateImageMetaData };
