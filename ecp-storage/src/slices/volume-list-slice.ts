import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number,
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

export const fetchVolumeList = createAsyncThunk(
  'storage/VolumeList',
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== undefined ? dataItemType.refresh : false;
      const response = await api.post(`/cinder/volumes?refresh=${refreshParam}`, dataItemType, {

        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

const volumeListSlice = createSlice({
  name: "volumeList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetVolumeList: (state) => {
      state.items = []
      state.status = 'idle'
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVolumeList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchVolumeList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchVolumeList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetVolumeList
} = volumeListSlice.actions;
export default volumeListSlice.reducer;