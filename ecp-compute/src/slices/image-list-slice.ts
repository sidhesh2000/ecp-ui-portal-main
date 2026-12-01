import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";
import type {
  BulkDeleteImgPayload,
  DataItemType,
  EditImagePayload,
  ImageState,
  UpdateImgMetadataPayload,
} from "../pages/images/type/types";

// Initial State
const initialState: ImageState = {
  items: null,
  imageDetails: null,
  OSTypeSummary: null,
  bootAssetItem: null,
  imageChoiceItem: null,
  imgDetailstatus: "idle",
  status: "idle",
  OSTypeSummaryStatus: "idle",
  unsavedFormInfo:null,
  apiStatus: {
    bootAsset: "idle",
    imageChoice: "idle",
    createImage: "idle",
    editImage: "idle",
    updateMetaDataImage: "idle",
    deleteImg: "idle",
    bulkDeleteImg: "idle",
  },
  error: null,
  mainTab: 0,
  subTab: 0,
  pageNumber: 1,
  rowsPerPage: 10,
};

// To read image data from API
export const fetchImageList = createAsyncThunk(
  "image/fetchImageList",
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/glance/images`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image data"
      );
    }
  }
);

// To get image details by ID
export const fetchImageDetails = createAsyncThunk(
  "image/fetchImageDetails",
  async (imageId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/glance/${imageId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image details"
      );
    }
  }
);

// To get OSTypeSummay
export const fetchOSTypeSummary = createAsyncThunk(
  "image/fetchOSTypeSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(`glance/images/os_type_summary`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image OS Type"
      );
    }
  }
);

// To get boot asset image
export const fetchBootAssets = createAsyncThunk(
  "image/fetchBootAssets",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/glance/images/boot-assets", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image Boot Assets"
      );
    }
  }
);

// To get boot asset image
export const fetchImgChoices = createAsyncThunk(
  "image/fetchImgChoices",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/glance/images/choices", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Image Choices"
      );
    }
  }
);

//create image
export const createImage = createAsyncThunk(
  "image/createImage",
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post("/glance/create_image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to create Image");
    }
  }
);

//edit image
export const editImage = createAsyncThunk(
  "image/editImage",
  async ({ image_id, payload }: EditImagePayload, { rejectWithValue }) => {
    try {
      const response = await api.post(`/glance/${image_id}/edit`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to edit Image");
    }
  }
);

//update image meta data
export const updateImageMetaData = createAsyncThunk(
  "image/updateImageMetaData",
  async ({ image_id, payload }: UpdateImgMetadataPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(`/glance/${image_id}/metadata`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to edit Image meta data");
    }
  }
);

// single delete image
export const deleteImage = createAsyncThunk(
  "image/deleteImage",
  async (imageId: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/glance/${imageId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to delete Image");
    }
  }
);

// bulk delete image
export const bulkDeleteImages = createAsyncThunk(
  "image/bulkDeleteImages",
  async (payload: BulkDeleteImgPayload, { rejectWithValue }) => {
    try {
      const response = await api.post("/glance/images/delete", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to delete Images"
      );
    }
  }
);

const imageListSlice = createSlice({
  name: "ImageList",
  initialState: initialState,
  reducers: {
    resetImageList: (state) => {
      state.status = "idle";
      state.items = null;
      state.OSTypeSummary = null;
      state.mainTab = 0;
      state.subTab = 0;
      state.pageNumber= 1;
      state.rowsPerPage= 10;
    },
    resetImgDetails: (state) => {
      (state.imgDetailstatus = "idle"), (state.imageDetails = null);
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
    builder
      // Fetch List
      .addCase(fetchImageList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchImageList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchImageList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Fetch Details
      .addCase(fetchImageDetails.pending, (state) => {
        state.imgDetailstatus = "loading";
      })
      .addCase(fetchImageDetails.fulfilled, (state, action) => {
        state.imgDetailstatus = "succeeded";
        state.imageDetails = action.payload; // Store the details response
      })
      .addCase(fetchImageDetails.rejected, (state, action) => {
        state.imgDetailstatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Fetch OSTypeSummary
      .addCase(fetchOSTypeSummary.pending, (state) => {
        state.OSTypeSummaryStatus = "loading";
      })
      .addCase(fetchOSTypeSummary.fulfilled, (state, action) => {
        state.OSTypeSummaryStatus = "succeeded";
        state.OSTypeSummary = action.payload; // Store the details response
      })
      .addCase(fetchOSTypeSummary.rejected, (state, action) => {
        state.OSTypeSummaryStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Fetch fetchBootAssets
      .addCase(fetchBootAssets.pending, (state) => {
        state.apiStatus.bootAsset = "loading";
      })
      .addCase(fetchBootAssets.fulfilled, (state, action) => {
        state.bootAssetItem = action.payload; // Store the details response
        state.apiStatus.bootAsset = "succeeded";
      })
      .addCase(fetchBootAssets.rejected, (state, action) => {
        state.apiStatus.bootAsset = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Fetch fetchImgChoices
      .addCase(fetchImgChoices.pending, (state) => {
        state.apiStatus.imageChoice = "loading";
      })
      .addCase(fetchImgChoices.fulfilled, (state, action) => {
        state.imageChoiceItem = action.payload; // Store the details response
        state.apiStatus.imageChoice = "succeeded";
      })
      .addCase(fetchImgChoices.rejected, (state, action) => {
        state.apiStatus.imageChoice = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // create image
      .addCase(createImage.pending, (state) => {
        state.apiStatus.createImage = "loading";
      })
      .addCase(createImage.fulfilled, (state) => {
        state.apiStatus.createImage = "succeeded";
      })
      .addCase(createImage.rejected, (state, action) => {
        state.apiStatus.createImage = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // edit image
      .addCase(editImage.pending, (state) => {
        state.apiStatus.editImage = "loading";
      })
      .addCase(editImage.fulfilled, (state) => {
        state.apiStatus.editImage = "succeeded";
      })
      .addCase(editImage.rejected, (state, action) => {
        state.apiStatus.editImage = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // edit image
      .addCase(updateImageMetaData.pending, (state) => {
        state.apiStatus.updateMetaDataImage = "loading";
      })
      .addCase(updateImageMetaData.fulfilled, (state) => {
        state.apiStatus.updateMetaDataImage = "succeeded";
      })
      .addCase(updateImageMetaData.rejected, (state, action) => {
        state.apiStatus.updateMetaDataImage = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Delete Image
      .addCase(deleteImage.pending, (state) => {
        state.apiStatus.deleteImg = "loading";
      })
      .addCase(deleteImage.fulfilled, (state) => {
        state.apiStatus.deleteImg = "succeeded";
      })
      .addCase(deleteImage.rejected, (state, action) => {
        state.apiStatus.deleteImg = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Bulk Delete Images
      .addCase(bulkDeleteImages.pending, (state) => {
        state.apiStatus.bulkDeleteImg = "loading";
      })
      .addCase(bulkDeleteImages.fulfilled, (state) => {
        state.apiStatus.bulkDeleteImg = "succeeded";
      })
      .addCase(bulkDeleteImages.rejected, (state, action) => {
        state.apiStatus.bulkDeleteImg = "failed";
        state.error = (action.payload || action.error.message) as string;
      });
  },
});

export const { setUnsavedImgFormInfo,resetUnsavedImgFormInfo,resetImageList, resetImgDetails, setSliceMainTab, setSliceSubTab} = imageListSlice.actions;

export default imageListSlice.reducer;
