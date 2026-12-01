import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Types
export interface CreateShareGroupPayload {
   name: string;
  description?: string;
  source_type: 'empty' | 'snapshot';
  // Fields for 'empty' source type
  availability_zone?: string;
  share_group_type_id?: string;
  share_type_ids?: string[];
  share_network_id?: string;
  // Field for 'snapshot' source type
  share_group_snapshot_id?: string;
}

export interface ShareGroupCreateResponse {
  data: {
    id: string;
    name: string;
    description: string;
    status: string;
    availability_zone: string;
    share_group_type_id: string;
    share_type_ids: string[];
    share_network_id: string;
    share_network_name?: string;
    source_type: string;
    share_group_snapshot_id?: string;
    created_at: string;
  };
  status: {
    code: number;
    message: string;
  };
  error: string | null;
}

interface ShareGroupCreateState {
  createStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  createError: string | null;
  createdShareGroup: ShareGroupCreateResponse['data'] | null;
}

// Initial state
const initialState: ShareGroupCreateState = {
  createStatus: 'idle',
  createError: null,
  createdShareGroup: null,
};


// Async thunk for creating share group
export const createShareGroup = createAsyncThunk(
  'shareGroupCreate/createShareGroup',
  async (payload: CreateShareGroupPayload, { rejectWithValue }) => {
    try {
      const response = await api.post('/shares/groups/share_groups', payload, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data as ShareGroupCreateResponse;
    } catch (error: any) {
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
      return rejectWithValue(error.message || 'Failed to create share group');
    }
  }
);




// Slice
const shareGroupCreateSlice = createSlice({
  name: 'shareGroupCreate',
  initialState,
  reducers: {
    clearCreateShareGroupErrors: (state) => {
      state.createError = null;
    },
    resetCreateShareGroup: (state) => {
      state.createStatus = 'idle';
      state.createError = null;
      state.createdShareGroup = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create Share Group
      .addCase(createShareGroup.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createShareGroup.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createdShareGroup = action.payload.data;
      })
      .addCase(createShareGroup.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload as string;
      })
  }
});

export const { clearCreateShareGroupErrors, resetCreateShareGroup } = shareGroupCreateSlice.actions;

// Selectors
export const selectCreateShareGroupStatus = (state: { shareGroupCreateReducer: typeof initialState }) =>
  state.shareGroupCreateReducer.createStatus;

export const selectCreateShareGroupError = (state: { shareGroupCreateReducer: typeof initialState }) =>
  state.shareGroupCreateReducer.createError;

export const selectCreatedShareGroup = (state: { shareGroupCreateReducer: typeof initialState }) =>
  state.shareGroupCreateReducer.createdShareGroup;

export default shareGroupCreateSlice.reducer;
