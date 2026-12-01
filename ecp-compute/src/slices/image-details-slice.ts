import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Define the detailed image response structure
interface ImageDetailsType {
  image: {
    id: string;
    name: string;
    type: string;
    status: string;
    active: string;
    size: string;
    min_disk: string;
    min_ram: string;
    disk_format: string;
    container_format: string;
    created_at: string;
    updated_at: string;
  };
  security: {
    owner: string;
    filename: string;
    visibility: string;
    protected: string;
    checksum: string;
  };
  custom_properties: {
    virtual_size: string;
    owner_specified_openstack_md5: string;
    owner_specified_openstack_object: string;
    owner_specified_openstack_sha256: string;
    stores: string;
    direct_url: string;
    hw_disk_bus: string;
    hw_vif_model: string;
    os_hidden: string;
    os_hash_algo: string;
    os_hash_value: string;
    kernel_id: string;
    ramdisk_id: string;
    locations: Array<{
      url: string;
      metadata: {
        store: string;
      };
    }>;
    tags: string[];
    file: string;
    schema: string;
    metadata: {
      [key: string]: any;
    };
  };
}

interface ImageDetailsApiResponse {
  data: ImageDetailsType[];
  status: { code: number; message: string };
  error: string | null;
}

interface ImageDetailsState {
  items: ImageDetailsApiResponse | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

// Initial State
const initialState: ImageDetailsState = {
  items: null,
  status: "idle",
  error: null
}

// Fetch image details by ID
export const fetchImageDetails = createAsyncThunk(
  "imageDetails/fetchImageDetails",
  async (imageId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/glance/${imageId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Image details")
    }
  }
);

const imageDetailsSlice = createSlice({
  name: "ImageDetails",
  initialState: initialState,
  reducers: {
    resetImageDetails: (state) => {
      state.items = null;
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchImageDetails.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchImageDetails.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchImageDetails.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
  }
});

export const {
  resetImageDetails
} = imageDetailsSlice.actions;

export default imageDetailsSlice.reducer;