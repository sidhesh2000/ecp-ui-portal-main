import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Types
export interface ShareGroupTypeType {
  id: string;
  name: string;
}

export interface ShareGroupTypesResponse {
  data: ShareGroupTypeType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

// Async thunk for fetching share group types
export const fetchShareGroupTypes = createAsyncThunk(
  'shareGroupTypes/fetchShareGroupTypes',
  async (dataItemType: { refresh?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/groups/share_group_types', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Initial state
const initialState = {
  items: [] as ShareGroupTypeType[],
  status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
  error: null as string | null,
  meta: null as any
};

// Slice
const shareGroupTypesSlice = createSlice({
  name: 'shareGroupTypes',
  initialState,
  reducers: {
    clearShareGroupTypesErrors: (state) => {
      state.error = null;
    },
    resetShareGroupTypes: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
      state.meta = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Share Group Types
      .addCase(fetchShareGroupTypes.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchShareGroupTypes.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.data || [];
        state.meta = action.payload.meta || null;
      })
      .addCase(fetchShareGroupTypes.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  }
});

export const { clearShareGroupTypesErrors, resetShareGroupTypes } = shareGroupTypesSlice.actions;

export default shareGroupTypesSlice.reducer;