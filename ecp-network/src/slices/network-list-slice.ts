import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number,
  per_page?: number;
  sort?: string,
  refresh?: boolean;
}
export const fetchNetworkList = createAsyncThunk(
  'network/NetworkList', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      //const response = await api.post('/neutron/networks?refresh=false', dataItemType, {
      const response = await api.get('/neutron/networks?refresh=' + dataItemType?.refresh,
        dataItemType, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response.data);
    }
  }
);

const networkListSlice = createSlice({
  name: "networkList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetNetworkList: (state) => {
      state.items = []
      state.status = 'idle'
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNetworkList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchNetworkList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchNetworkList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetNetworkList
} = networkListSlice.actions;
export default networkListSlice.reducer;