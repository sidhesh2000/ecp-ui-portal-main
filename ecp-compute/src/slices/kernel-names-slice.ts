import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';


// Define API response structure
interface KernelNamesApiResponse {
  data: { label: string; value: string }[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface KernelNamesState {
  items: KernelNamesApiResponse | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: KernelNamesState = {
  items: null,
  status: 'idle',
  error: null,
};

// To fetch kernel names from API
export const fetchKernelNames = createAsyncThunk(
  'kernelNames/fetchKernelNames',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/glance/mock/kernels', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || 'Failed to fetch kernel names');
    }
  }
);


const kernelNamesSlice = createSlice({
  name: 'kernelNames',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchKernelNames.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchKernelNames.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchKernelNames.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error?.message) as string;
      });
  },
});

export default kernelNamesSlice.reducer;