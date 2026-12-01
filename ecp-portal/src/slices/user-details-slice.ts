import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface UserDetailParams {
  user_id: string;
}

export const fetchUserDetails = createAsyncThunk(
  'storage/VolumeGroupDetails',
  async ({ user_id }: UserDetailParams, { rejectWithValue }) => {
    try {
      const response = await api.get(`/identity/users/${user_id}/details`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const userDetailsSlice = createSlice({
  name: "userDetails",
  initialState: {
    items: null,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0
  },
  reducers: {
    resetUserDetails: (state) => {
      state.items = null;
      state.status = 'idle';
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserDetails.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUserDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchUserDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetUserDetails, setSliceMainTab
} = userDetailsSlice.actions;
export default userDetailsSlice.reducer;