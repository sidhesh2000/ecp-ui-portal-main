import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number,
  per_page?: number;
  sort?: string;
  refresh?: boolean;
  instance_name?: string;
}
export const fetchComputeList = createAsyncThunk(
  'compute/ComputeList', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== undefined ? dataItemType.refresh : false;
      // const response = await api.post(`/nova/servers?refresh=${refreshParam}`, dataItemType, {
      const response = await api.post(`/nova/instances?refresh=${refreshParam}`, dataItemType, {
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

export const fetchBaremetalComputeList = createAsyncThunk(
  'compute/BaremetalComputeList', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== undefined ? dataItemType.refresh : false;
      // If instance_name is not provided, default to "baremetal"; otherwise use provided value
      const payload = {
        ...dataItemType,
        tag: "baremetal"
      };

      const response = await api.post(`/nova/compute_servers?refresh=${refreshParam}&tag=baremetal`, payload, {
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

const computeListSlice = createSlice({
  name: "computeList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    baremetalItems: [],
    baremetalStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    baremetalError: null,
  },
  reducers: {
    resetInstanceList: (state) => {
      state.items = []
      state.status = 'idle'
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComputeList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchComputeList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchComputeList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      .addCase(fetchBaremetalComputeList.pending, (state) => {
        state.baremetalStatus = 'loading';
      })
      .addCase(fetchBaremetalComputeList.fulfilled, (state, action) => {
        state.baremetalStatus = 'succeeded';
        state.baremetalItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchBaremetalComputeList.rejected, (state, action) => {
        state.baremetalStatus = 'failed';
        state.baremetalError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetInstanceList
} = computeListSlice.actions;
export default computeListSlice.reducer;