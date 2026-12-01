import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Types
export interface CreateShareGroupSnapshotPayload {
  name: string;
  description?: string;
  share_group_id: string;
}

export interface ShareGroupSnapshotCreateResponse {
  data: {
    id: string;
    name: string;
    description: string;
    status: string;
    created_at: string;
    share_group_id: string;
  };
  status: {
    code: number;
    message: string;
  };
  error: string | null;
}

interface ShareGroupSnapshotCreateState {
  createStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  createError: string | null;
  createdShareGroupSnapshot: ShareGroupSnapshotCreateResponse['data'] | null;
}

// Initial state
const initialState: ShareGroupSnapshotCreateState = {
  createStatus: 'idle',
  createError: null,
  createdShareGroupSnapshot: null,
};

// Async thunk for creating share group snapshot
export const createShareGroupSnapshot = createAsyncThunk(
  'shareGroupSnapshotCreate/createShareGroupSnapshot',
  async (payload: CreateShareGroupSnapshotPayload, { rejectWithValue }) => {
    try {
      console.log('Create Share Group Snapshot API Request:', payload);
      
      const response = await api.post('/shares/group_snapshots/share_group_snapshots', payload, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      
      console.log('Create Share Group Snapshot API Response:', response.data);
      return response.data as ShareGroupSnapshotCreateResponse;
    } catch (error: any) {
      console.error('Create Share Group Snapshot API Error:', error);
      const errorData = error.response?.data;
      
      // Handle the API error response structure properly
      if (errorData) {
        // Extract the meaningful error message from nested structure
        if (errorData.error?.details) {
          return rejectWithValue(errorData.error.details);
        }
        if (errorData.details) {
          return rejectWithValue(errorData.details);
        }
        if (errorData.status?.message) {
          return rejectWithValue(errorData.status.message);
        }
        // If it's an object, convert to JSON string as fallback
        if (typeof errorData === 'object') {
          return rejectWithValue(JSON.stringify(errorData));
        }
        // If it's already a string
        return rejectWithValue(errorData);
      }
      
      // Fallback to error message
      return rejectWithValue(error.message || 'Failed to create share group snapshot');
    }
  }
);

// Slice
const shareGroupSnapshotCreateSlice = createSlice({
  name: 'shareGroupSnapshotCreate',
  initialState,
  reducers: {
    clearCreateShareGroupSnapshotErrors: (state) => {
      state.createError = null;
    },
    resetCreateShareGroupSnapshot: (state) => {
      state.createStatus = 'idle';
      state.createError = null;
      state.createdShareGroupSnapshot = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create Share Group Snapshot
      .addCase(createShareGroupSnapshot.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createShareGroupSnapshot.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createdShareGroupSnapshot = action.payload.data;
      })
      .addCase(createShareGroupSnapshot.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload as string;
      });
  }
});

export const { clearCreateShareGroupSnapshotErrors, resetCreateShareGroupSnapshot } = shareGroupSnapshotCreateSlice.actions;

// Selectors
export const selectCreateShareGroupSnapshotStatus = (state: { shareGroupSnapshotCreateReducer: typeof initialState }) =>
  state.shareGroupSnapshotCreateReducer.createStatus;

export const selectCreateShareGroupSnapshotError = (state: { shareGroupSnapshotCreateReducer: typeof initialState }) =>
  state.shareGroupSnapshotCreateReducer.createError;

export const selectCreatedShareGroupSnapshot = (state: { shareGroupSnapshotCreateReducer: typeof initialState }) =>
  state.shareGroupSnapshotCreateReducer.createdShareGroupSnapshot;

export default shareGroupSnapshotCreateSlice.reducer;
