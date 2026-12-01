import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number,
  per_page?: number;
  sort?: string;
  refresh?: boolean;
  name?: string;
  status?: string;
  workload_type?: string;
}

export const fetchWorkloadList = createAsyncThunk(
  'storage/WorkloadList',
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== undefined ? dataItemType.refresh : false;
      const response = await api.get(`/workload/sampleList?refresh=${refreshParam}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

const workloadListSlice = createSlice({
  name: "workloadList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetWorkloadList: (state) => {
      state.items = []
      state.status = 'idle'
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkloadList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchWorkloadList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchWorkloadList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetWorkloadList
} = workloadListSlice.actions;
export default workloadListSlice.reducer;