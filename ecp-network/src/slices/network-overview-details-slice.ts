import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface RouterdetailsParams {
  routerId: string;
}

export const fetchRouterDetail = createAsyncThunk(
  'network/routerDetails',
  async ({ routerId }: RouterdetailsParams, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/router/${routerId}/detail`, {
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

const RouterDetailsSlice = createSlice({
  name: "networkRouterDetails",
  initialState: {
    items: null,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0
  },
  reducers: {
    resetnetworkRouterDetails: (state) => {
      state.items = null;
      state.status = 'idle';
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRouterDetail.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchRouterDetail.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchRouterDetail.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetnetworkRouterDetails,
  setSliceMainTab
} = RouterDetailsSlice.actions;
export default RouterDetailsSlice.reducer;