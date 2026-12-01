import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface RouterListParams {
  refresh?: boolean;
}

export const fetchRouterList = createAsyncThunk(
  'network/router',
  async (params: RouterListParams, { rejectWithValue }) => {
    try {
      const response = await api.get('/neutron/router', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        },
        params
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const RouterListSlice = createSlice({
  name: "NetworkRouterList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetNetworkRouterList: (state) => {
      state.items = [];
      state.status = 'idle';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRouterList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchRouterList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchRouterList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetNetworkRouterList
} = RouterListSlice.actions;
export default RouterListSlice.reducer;