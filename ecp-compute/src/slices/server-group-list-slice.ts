import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import api from "ecp-store/api";

/* -------------------- Types -------------------- */

interface DataItemType {
  refresh?: boolean;
}

export interface PolicyItem {
  name: string;
}

export interface NewServerGroup {
  name: string;
  policy: string;
  description?: string;
}

export interface ServerGroup {
  id?: string;
  name: string;
  policy: string;
  description?: string;
  user_id?: string;
  project_id?: string;
}

interface ServerGroupState {
  items: ServerGroup[];
  policies: PolicyItem[];

  listStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  createStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  deleteStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  policiesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';

  error: string | null;
}

/* -------------------- Initial State -------------------- */

const initialState: ServerGroupState = {
  items: [],
  policies: [],

  listStatus: 'idle',
  createStatus: 'idle',
  deleteStatus: 'idle',
  policiesStatus: 'idle',

  error: null,
};


export const fetchServerGroupList = createAsyncThunk<
  ServerGroup[],
   DataItemType | undefined,
  { rejectValue: string }
>(
  'compute/server-group/list',
  async (params, { rejectWithValue }) => {
    try {
      const url = params?.refresh ? 
        `/server_group/server_groups?refresh=${params.refresh}` : 
        '/server_group/server_groups';

      const response = await api.get(
        url,
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            accept: 'application/json;charset=utf-8',
          },
        }
      );

      return response.data?.data || [];
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || 'Failed to fetch server groups'
      );
    }
  }
);


export const createServerGroup = createAsyncThunk<
  ServerGroup,
  NewServerGroup,
  { rejectValue: string }
>(
  'compute/server-group/create',
  async (newGroup, { rejectWithValue }) => {
    try {
      const payload = {
        name: newGroup.name,
        policy: newGroup.policy.toLowerCase().replace(/\s+/g, "-"),
      };

      const response = await api.post(
        '/server_group/create_servergroup',
        payload,
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            accept: 'application/json;charset=utf-8',
          },
        }
      );

      return response.data?.data?.[0];
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || 'Failed to create server group'
      );
    }
  }
);


export const fetchServerGroupPolicy = createAsyncThunk<
  PolicyItem[],
  void,
  { rejectValue: string }
>(
  'compute/server-group/policies',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/server_group/policy', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8',
        },
      });

      return response.data?.data || [];
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || 'Failed to fetch server group policies'
      );
    }
  }
);


export const deleteServerGroup = createAsyncThunk<
  { id: string },
  string,
  { rejectValue: string }
>(
  'compute/server-group/delete',
  async (serverGroupId, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/server-groups/${serverGroupId}`,
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            accept: 'application/json;charset=utf-8',
          },
        }
      );

      const deleted = response.data?.data?.[0];
      if (deleted?.id) {
        return { id: deleted.id };
      }

      return rejectWithValue('Invalid delete response');
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || 'Failed to delete server group'
      );
    }
  }
);



const serverGroupSlice = createSlice({
  name: 'serverGroup',
  initialState,
  reducers: {
    resetServerGroupList: (state) => {
      state.items = [];
      state.listStatus = 'idle';
      state.deleteStatus = 'idle';
      state.error = null;
    },
    
    resetCreateStatus: (state) => {
      state.createStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      
      .addCase(fetchServerGroupList.pending, (state) => {
        state.listStatus = 'loading';
      })
      .addCase(fetchServerGroupList.fulfilled, (state, action: PayloadAction<ServerGroup[]>) => {
        state.listStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchServerGroupList.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.error = action.payload || action.error.message || null;
      })

      // ➕ Create
      .addCase(createServerGroup.pending, (state) => {
        state.createStatus = 'loading';
      })
      .addCase(createServerGroup.fulfilled, (state, action: PayloadAction<ServerGroup>) => {
        state.createStatus = 'succeeded';
        if (action.payload) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(createServerGroup.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.error = action.payload || action.error.message || null;
      })

      // 📄 Policies
      .addCase(fetchServerGroupPolicy.pending, (state) => {
        state.policiesStatus = 'loading';
      })
      .addCase(fetchServerGroupPolicy.fulfilled, (state, action: PayloadAction<PolicyItem[]>) => {
        state.policiesStatus = 'succeeded';
        state.policies = action.payload;
      })
      .addCase(fetchServerGroupPolicy.rejected, (state, action) => {
        state.policiesStatus = 'failed';
        state.error = action.payload || action.error.message || null;
      })

      // 🗑 Delete
      .addCase(deleteServerGroup.pending, (state) => {
        state.deleteStatus = 'loading';
      })
      .addCase(deleteServerGroup.fulfilled, (state, action: PayloadAction<{ id: string }>) => {
        state.deleteStatus = 'succeeded';
        state.items = state.items.filter(
          (item) => item.id !== action.payload.id
        );
      })
      .addCase(deleteServerGroup.rejected, (state, action) => {
        state.deleteStatus = 'failed';
        state.error = action.payload || action.error.message || null;
      });
  },
});


export const { resetServerGroupList ,resetCreateStatus} = serverGroupSlice.actions;
export default serverGroupSlice.reducer;
