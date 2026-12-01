import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface StackResourceDetailsParams {
  stackName: string;
  stackId: string;
  resourceName: string;
}

export interface StackResourceDetail {
  stack_resource_id: string;
  resource_id: string;
  stack_resource_type: string;
  description: string;
  status: string;
  status_reason: string;
  last_updated: string;
  resource_metadata: Record<string, any>;
}

export const fetchStackResourceDetails = createAsyncThunk(
  'orchestration/StackResourceDetails',
  async (params: StackResourceDetailsParams, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/orchestration/stacks/${params.stackName}/${params.stackId}/resources/${params.resourceName}`,
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json;charset=utf-8'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

interface StackResourceDetailsState {
  items: {
    data: StackResourceDetail | null;
  } | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: StackResourceDetailsState = {
  items: null,
  status: 'idle',
  error: null,
};

const StackResourceDetailsSlice = createSlice({
  name: "StackResourceDetails",
  initialState,
  reducers: {
    resetStackResourceDetails: (state) => {
      state.items = null;
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStackResourceDetails.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStackResourceDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchStackResourceDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as string;
      });
  }
});

export const { resetStackResourceDetails } = StackResourceDetailsSlice.actions;
export default StackResourceDetailsSlice.reducer;