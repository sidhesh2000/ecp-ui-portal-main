
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';


// Define API response structure
interface ImageFormatApiResponse {
  data: { label: string; value: string }[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface ImageFormatState {
  items: ImageFormatApiResponse | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: ImageFormatState = {
  items: null,
  status: 'idle',
  error: null,
};

// To fetch image formats from API
export const fetchImageFormats = createAsyncThunk(
  'imageFormat/fetchImageFormats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/glance/mock/image_formats', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || 'Failed to fetch image formats');
    }
  }
);


const imageFormatSlice = createSlice({
  name: 'imageFormat',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchImageFormats.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchImageFormats.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchImageFormats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error?.message) as string;
      });
  },
});

export default imageFormatSlice.reducer;
