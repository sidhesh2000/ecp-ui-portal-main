import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface SharesdetailsParams {
  sharesId: string;
}

export const fetchSharesDetail = createAsyncThunk(
  'storage/sharesDetails',
  async ({ sharesId }: SharesdetailsParams, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/${sharesId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const sharesDetailsSlice = createSlice({
  name: "shareDetails",
  initialState: {
    items: null,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0
  },
  reducers: {
    resetShareDetails: (state) => {
      state.items = null;
      state.status = 'idle';
      state.mainTab = 0;
      state.subTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSharesDetail.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchSharesDetail.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchSharesDetail.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetShareDetails,setSliceMainTab,setSliceSubTab
} = sharesDetailsSlice.actions;
export default sharesDetailsSlice.reducer;