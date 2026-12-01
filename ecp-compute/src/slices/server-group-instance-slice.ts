import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface ServerGroupParam {
  groupId: string;
}

export const fetchServerGroupDetails = createAsyncThunk(
  'compute/fetchServerGroupDetails',
  async (params: ServerGroupParam, { rejectWithValue }) => {
    try {
      const response = await api.get(`/server_group/${params}`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {

      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

const computeServerGroupDetailSlice = createSlice({
  name: "computeServerGroupDetails",
  initialState: {
    items: [],
    status: 'idle',
    error: null,
  },
  reducers: {
    resetServerGroupDetails: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServerGroupDetails.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchServerGroupDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload?.data || []; // safely extract the array
      })
      .addCase(fetchServerGroupDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  },
});

export const { resetServerGroupDetails } = computeServerGroupDetailSlice.actions;
export default computeServerGroupDetailSlice.reducer;
