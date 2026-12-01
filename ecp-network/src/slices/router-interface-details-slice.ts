import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
  RouterId: string
}
export const fetchRouterInterfaceList = createAsyncThunk(
  'network/RouterInterface', // Action type prefix
  async (dataItem: dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/neutron/router/' + dataItem?.RouterId + '/interfaces', {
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

const NetworkRouterInterfaceListSlice = createSlice({
  name: "networkRouterInterface",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetRouterInterfaceDetail: (state) => {
      state.items = []
      state.status = 'idle'
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRouterInterfaceList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchRouterInterfaceList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchRouterInterfaceList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});


export const {
  resetRouterInterfaceDetail
} = NetworkRouterInterfaceListSlice.actions
export default NetworkRouterInterfaceListSlice.reducer;