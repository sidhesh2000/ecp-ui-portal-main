import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
  loadbalancersId: string
}
export const fetchPoolsList = createAsyncThunk(
  'network/poolsList', // Action type prefix
  async (dataItem: dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/loadbalancers/${dataItem?.loadbalancersId}/pools`, {
        withCredentials: true,
        headers: {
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

const networkLoadbalancersPoolsListSlice = createSlice({
  name: "networkLoadbalancersPoolsList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetPoolsList: (state) => {
      state.items = []
      state.status = 'idle'
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPoolsList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchPoolsList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchPoolsList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});


export const {
  resetPoolsList
} = networkLoadbalancersPoolsListSlice.actions
export default networkLoadbalancersPoolsListSlice.reducer;