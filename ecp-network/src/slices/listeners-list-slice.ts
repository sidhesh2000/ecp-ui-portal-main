import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
  loadbalancersId: string
}
export const fetchListenersList = createAsyncThunk(
  'compute/interfaceList', // Action type prefix
  async (dataItem: dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/loadbalancers/${dataItem?.loadbalancersId}/listeners`, {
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

const networkLoadbalancersListenersListSlice = createSlice({
  name: "networkLoadbalancersListenersList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetListenersList: (state) => {
      state.items = []
      state.status = 'idle'
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchListenersList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchListenersList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchListenersList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});


export const {
  resetListenersList
} = networkLoadbalancersListenersListSlice.actions
export default networkLoadbalancersListenersListSlice.reducer;