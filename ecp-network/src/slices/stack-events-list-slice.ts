import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
  stackId: string
}
export const fetchStackEventList = createAsyncThunk(
  'orchestration/stackEvents', // Action type prefix
  async (dataItem: dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orchestration/stacks/${dataItem?.stackId}/events`, {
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

const StackEventsListSlice = createSlice({
  name: "stackEventsList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetStackEventsList: (state) => {
      state.items = []
      state.status = 'idle'
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStackEventList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchStackEventList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchStackEventList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});


export const {
  resetStackEventsList
} = StackEventsListSlice.actions
export default StackEventsListSlice.reducer;