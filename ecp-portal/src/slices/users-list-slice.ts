import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


export const fetchUsersList = createAsyncThunk(
  'identity/userslist', // Action type prefix
  async (_, {rejectWithValue}) => {
    try {
      const response = await api.get(`/identity/users`)
      return response.data?.data ?? [];
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);

export const fetchGroupsList = createAsyncThunk(
  'identity/groupslist', // Action type prefix
  async (_, {rejectWithValue}) => {
    try {
      const response = await api.get(`/identity/groups`)
      return response.data?.data ?? [];
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);

const usersListSlice = createSlice({
  name: "users",
  initialState: {
    //Users
    items: [],
    usersStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    usersError: null,

    //Groups
    groups: [],
    groupsStatus: "idle",
    groupsError: null,
  },
  reducers: {
    resetUsers: (state) => {
      state.items = []
      state.usersStatus = 'idle'
    }    
  },
  extraReducers: (builder) => {
    builder
     // ==================== USERS ====================
      .addCase(fetchUsersList.pending, (state) => {
        state.usersStatus = 'loading';
      })
      .addCase(fetchUsersList.fulfilled, (state, action) => {
        state.usersStatus = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchUsersList.rejected, (state, action) => {
        state.usersStatus = 'failed';
        state.usersError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })

       // ==================== GROUPS ====================
       .addCase(fetchGroupsList.pending, (state) => {
        state.groupsStatus = 'loading';
      })
      .addCase(fetchGroupsList.fulfilled, (state, action) => {
        state.groupsStatus = 'succeeded';
        state.groups = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchGroupsList.rejected, (state, action) => {
        state.groupsStatus = 'failed';
        state.groupsError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetUsers
} = usersListSlice.actions;
export default usersListSlice.reducer;

