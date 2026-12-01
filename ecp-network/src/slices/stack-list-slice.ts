import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  refresh?: boolean;
}

export const fetchStackList = createAsyncThunk(
  'orchestration/stacks', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/orchestration/stacks?refresh=' + dataItemType?.refresh,
        dataItemType, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const stackListSlice = createSlice({
  name: "StackList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetStackList: (state) => {
      state.items = []
      state.status = 'idle'
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStackList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchStackList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchStackList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetStackList
} = stackListSlice.actions;
export default stackListSlice.reducer;