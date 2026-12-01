import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


export const fetchFileSearchList = createAsyncThunk(
  'backup/workload/vmlist', // Action type prefix
  async (workloadId:string, {rejectWithValue}) => {
    try {
      const response = await api.get(`/backup/workloads/${workloadId}/vmlist`)
      console.log("response>> ", response.data)
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);

const workLoadsFileSearchSlice = createSlice({
  name: "fileSearch",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetFileSearch: (state) => {
      state.items = []
      state.status = 'idle'
    }    
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFileSearchList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchFileSearchList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchFileSearchList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetFileSearch
} = workLoadsFileSearchSlice.actions;
export default workLoadsFileSearchSlice.reducer;

