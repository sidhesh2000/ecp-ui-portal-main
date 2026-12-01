import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
  networkId: string
}
export const fetchOverviewDetailsList = createAsyncThunk(
  'network/overviewList', // Action type prefix
  async (dataItem: dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/neutron/networks/' + dataItem?.networkId, {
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

const networkOverviewDetailsSlice = createSlice({
  name: "networkOverviewDetails",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
  },
  reducers: {
    resetOverviewDetail: (state) => {
      state.items = []
      state.status = 'idle'
      state.error = null
      state.mainTab = 0
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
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
  setSliceMainTab
} = networkOverviewDetailsSlice.actions

export default networkOverviewDetailsSlice.reducer;