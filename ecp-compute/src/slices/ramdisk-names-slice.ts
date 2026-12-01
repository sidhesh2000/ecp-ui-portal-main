import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';


// Define API response structure
interface RamdiskNamesApiResponse {
  data: { label: string; value: string }[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface RamdiskNamesState {
  items: RamdiskNamesApiResponse | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: RamdiskNamesState = {
  items: null,
  status: 'idle',
  error: null,
};

// To fetch ramdisk names from API
export const fetchRamdiskNames = createAsyncThunk(
  'ramdiskNames/fetchRamdiskNames',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/glance/mock/ramdisks', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || 'Failed to fetch ramdisk names');
    }
  }
);


const ramdiskNamesSlice = createSlice({
  name: 'ramdiskNames',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRamdiskNames.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchRamdiskNames.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchRamdiskNames.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error?.message) as string;
      });
  },
});

export default ramdiskNamesSlice.reducer;