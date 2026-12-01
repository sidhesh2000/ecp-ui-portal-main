import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface VolumeGroupDetailParams {
  groupId: string;
}

export const fetchVolumeGroupDetails = createAsyncThunk(
  'storage/VolumeGroupDetails',
  async ({ groupId }: VolumeGroupDetailParams, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/groups/${groupId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const volumeGroupDetailsSlice = createSlice({
  name: "volumeGroupDetails",
  initialState: {
    items: null,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0,
  },
  reducers: {
    resetVolumeGroupDetails: (state) => {
      state.items = null;
      state.status = 'idle';
      state.mainTab = 0;
      state.subTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVolumeGroupDetails.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchVolumeGroupDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchVolumeGroupDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetVolumeGroupDetails, setSliceMainTab,setSliceSubTab
} = volumeGroupDetailsSlice.actions;
export default volumeGroupDetailsSlice.reducer;