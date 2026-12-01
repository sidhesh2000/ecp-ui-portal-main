import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from './shared-axios';

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

interface ImageType {
  id: string;
  name: string;
  type: string;
  status: string;
  visibility: string;
  protected: string;
  disk_format: string;
  size: string;
  min_disk: string;
  min_ram: string;
  updated_at: string;
}

// Define API response structure
interface ImageApiResponse {
  data: ImageType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface ImageState {
  items: ImageApiResponse | null;
  imageDetails: any | null; // Add imageDetails to store the detailed response
  OSTypeSummary: any | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  OSTypeSummaryStatus: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

// Initial State
const initialState: ImageState = {
  items: null,
  imageDetails: null,
  OSTypeSummary: null,
  status: "idle",
  OSTypeSummaryStatus: "idle",
  error: null
}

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
      return rejectWithValue(error?.response?.data || "Failed to fetch Image data")
    }
  }
);


const glanceSlice = createSlice({
  name: "glanceSlice",
  initialState: initialState,
  reducers: {
    resetImageList: (state) => {
      state.status = 'idle'
      state.items = null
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
  }
});

export const {
  resetImageList
} = glanceSlice.actions;

export default glanceSlice.reducer;