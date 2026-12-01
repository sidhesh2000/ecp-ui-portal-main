import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';

interface DataItemType {
  refresh?: boolean;
}

export const fetchAvailabilityZones = createAsyncThunk(
  'availability/fetchAvailabilityZones',
  async (dataItemType: DataItemType = { refresh: false }, { rejectWithValue }) => {
    try {
      const response = await api.get('/nova/availability_zones', {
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

const availabilityZonesSlice = createSlice({
  name: 'availabilityZones',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null as any,
  },
  reducers: {
    resetAvailabilityZonesState: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAvailabilityZones.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAvailabilityZones.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchAvailabilityZones.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const { resetAvailabilityZonesState } = availabilityZonesSlice.actions;
export default availabilityZonesSlice.reducer;
