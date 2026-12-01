import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface VolumeDetailsParams {
  volumeId: string;
}

export const fetchVolumeDetails = createAsyncThunk(
  'storage/VolumeDetails',
  async (params: VolumeDetailsParams, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/volumes/${params.volumeId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const fetchVolumeEncryptionDetails = createAsyncThunk(
  'storage/VolumeEncryptionDetails',
  async (params: VolumeDetailsParams, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/volumes/${params.volumeId}/encryption-details`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const volumeDetailsSlice = createSlice({
  name: 'volumeDetails',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    encryptionDetails: [],
    encryptionStatus: 'idle',
    encryptionError: null,
    mainTab: 0,
    subTab: 0,
  },
  reducers: {
    resetVolumeDetails: (state) => {
      state.items = []
      state.status = 'idle'
      state.encryptionDetails = []
      state.encryptionStatus = 'idle'
      state.mainTab = 0
      state.subTab = 0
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
      .addCase(fetchVolumeDetails.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchVolumeDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchVolumeDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(fetchVolumeEncryptionDetails.pending, (state) => {
        state.encryptionStatus = 'loading';
      })
      .addCase(fetchVolumeEncryptionDetails.fulfilled, (state, action) => {
        state.encryptionStatus = 'succeeded';
        state.encryptionDetails = action.payload;
      })
      .addCase(fetchVolumeEncryptionDetails.rejected, (state, action) => {
        state.encryptionStatus = 'failed';
        state.encryptionError = (action.payload || action.error.message) as any;
      });
  }
});

export const { resetVolumeDetails, setSliceMainTab, setSliceSubTab } = volumeDetailsSlice.actions;
export default volumeDetailsSlice.reducer;