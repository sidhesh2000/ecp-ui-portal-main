import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';


// Define API response structure
interface OSNamesApiResponse {
  data: { label: string; value: string }[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface OSNamesState {
  items: OSNamesApiResponse | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: OSNamesState = {
  items: null,
  status: 'idle',
  error: null,
};

// To fetch OS names from API
export const fetchOSNames = createAsyncThunk(
  'osNames/fetchOSNames',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/glance/mock/os_names', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || 'Failed to fetch OS names');
    }
  }
);


const osNamesSlice = createSlice({
  name: 'osNames',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOSNames.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchOSNames.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchOSNames.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error?.message) as string;
      });
  },
});

export default osNamesSlice.reducer;