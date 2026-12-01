import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


export const fetchWorkLoadDetails = createAsyncThunk(
  'backup/workLoadDetails', // Action type prefix
  async (workloadId:string , {rejectWithValue}) => {
    try {
      const response = await api.get(`/backup/workloads/${workloadId}`)
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);

const workLoadsDetailsSlice = createSlice({
  name: "workLoadsDetails",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0
  },
  reducers: {
    resetWorkLoadDetails: (state) => {
      state.items = []
      state.status = 'idle'
    },
    resetDetailsTab: (state) => {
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
      .addCase(fetchWorkLoadDetails.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchWorkLoadDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchWorkLoadDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetWorkLoadDetails,
  resetDetailsTab,
  setSliceMainTab,
  setSliceSubTab
} = workLoadsDetailsSlice.actions;
export default workLoadsDetailsSlice.reducer;

