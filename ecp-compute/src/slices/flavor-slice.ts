import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';

interface DataItemType {
  refresh?: boolean;
}

export const fetchFlavorList = createAsyncThunk(
  'flavor/fetchFlavorList',
  async (dataItemType: DataItemType = { refresh: false }, { rejectWithValue }) => {
    try {
      const response = await api.get('/flavors/flavors', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

const flavorSlice = createSlice({
  name: 'flavors',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null as any,
  },
  reducers: {
    resetFlavorState: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFlavorList.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchFlavorList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchFlavorList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const { resetFlavorState } = flavorSlice.actions;
export default flavorSlice.reducer;
