import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
  instanceId: string
}
export const fetchOverviewDetailsList = createAsyncThunk(
  'compute/overviewList', // Action type prefix
  async (dataItem: dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/nova/servers/' + dataItem?.instanceId, {
        withCredentials: true,
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response.data);
    }
  }
);

const computeOverviewDetailsSlice = createSlice({
  name: "computeOverviewDetials",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0,
  },
  reducers: {
    resetOverviewDetail: (state) => {
      state.items = []
      state.status = 'idle'
      state.error = null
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
      .addCase(fetchOverviewDetailsList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchOverviewDetailsList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchOverviewDetailsList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetOverviewDetail,
  setSliceMainTab,
  setSliceSubTab,
} = computeOverviewDetailsSlice.actions

export default computeOverviewDetailsSlice.reducer;