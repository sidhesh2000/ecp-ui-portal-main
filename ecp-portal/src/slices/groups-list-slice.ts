import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

interface CreateGroupPayload {
  name: string;
  description?: string;
}

interface DeleteGroupPayload {
  groupId: string;
}

interface DeleteAllGroupsPayload {
  groupIds: string[];
}

interface FetchGroupMembersPayload {
  groupId: string;
  refresh?: boolean;
}

interface AddUsersToGroupPayload {
  groupId: string;
  userIds: string[];
}

interface RemoveUsersFromGroupPayload {
  groupId: string;
  userIds: string[];
}

export const fetchGroupsList = createAsyncThunk(
  'groups/groupsList',
  async (dataItemType: DataItemType | undefined, { rejectWithValue }) => {
    try {
      const response = await api.get('/identity/groups', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

export const createGroup = createAsyncThunk(
  'groups/createGroup',
  async (dataItemType: CreateGroupPayload, { rejectWithValue }) => {
    try {
      const response = await api.post('/identity/groups', dataItemType, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

export const deleteGroup = createAsyncThunk(
  'groups/deleteGroup',
  async (dataItemType: DeleteGroupPayload, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/identity/groups/${dataItemType.groupId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

export const deleteAllGroups = createAsyncThunk(
  'groups/deleteAllGroups',
  async (dataItemType: DeleteAllGroupsPayload, { rejectWithValue }) => {
    try {
      const response = await api.delete('/identity/groups/bulk_delete', {
        data: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

export const fetchGroupMembers = createAsyncThunk(
  'groups/fetchGroupMembers',
  async (payload: FetchGroupMembersPayload, { rejectWithValue }) => {
    try {
      const response = await api.get(`/identity/groups/${payload.groupId}/members`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

export const addUsersToGroup = createAsyncThunk(
  'groups/addUsersToGroup',
  async (payload: AddUsersToGroupPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/identity/groups/${payload.groupId}/users/add`,
        { user_ids: payload.userIds },
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'accept': 'application/json;charset=utf-8',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

export const removeUsersFromGroup = createAsyncThunk(
  'groups/removeUsersFromGroup',
  async (payload: RemoveUsersFromGroupPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/identity/groups/${payload.groupId}/users/remove`,
        { user_ids: payload.userIds },
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'accept': 'application/json;charset=utf-8',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

export const fetchUsersPool = createAsyncThunk(
  'groups/fetchUsersPool',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/identity/users', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);

const initialState = {
  groupsListSummary: { data: [] as any[] },
  groupsListStatus: 'idle',
  groupsListError: null as any,

  createGroupSummary: { data: [] as any[] },
  createGroupStatus: 'idle',
  createGroupError: null as any,

  deleteGroupSummary: { data: [] as any[] },
  deleteGroupStatus: 'idle',
  deleteGroupError: null as any,

  deleteAllGroupsSummary: { data: [] as any[] },
  deleteAllGroupsStatus: 'idle',
  deleteAllGroupsError: null as any,

  groupMembersSummary: { data: [] as any[] },
  groupMembersStatus: 'idle',
  groupMembersError: null as any,

  addUsersSummary: { data: [] as any[] },
  addUsersStatus: 'idle',
  addUsersError: null as any,

  removeUsersSummary: { data: [] as any[] },
  removeUsersStatus: 'idle',
  removeUsersError: null as any,

  usersPoolSummary: { data: [] as any[] },
  usersPoolStatus: 'idle',
  usersPoolError: null as any,
};

const groupsSlice = createSlice({
  name: "groupsInfo",
  initialState,
  reducers: {
    resetAllState: (state) => {
      state.groupsListSummary = initialState.groupsListSummary;
      state.groupsListStatus = initialState.groupsListStatus;
      state.groupsListError = initialState.groupsListError;

      state.createGroupSummary = initialState.createGroupSummary;
      state.createGroupStatus = initialState.createGroupStatus;
      state.createGroupError = initialState.createGroupError;

      state.deleteGroupSummary = initialState.deleteGroupSummary;
      state.deleteGroupStatus = initialState.deleteGroupStatus;
      state.deleteGroupError = initialState.deleteGroupError;

      state.deleteAllGroupsSummary = initialState.deleteAllGroupsSummary;
      state.deleteAllGroupsStatus = initialState.deleteAllGroupsStatus;
      state.deleteAllGroupsError = initialState.deleteAllGroupsError;

      state.groupMembersSummary = initialState.groupMembersSummary;
      state.groupMembersStatus = initialState.groupMembersStatus;
      state.groupMembersError = initialState.groupMembersError;

      state.addUsersSummary = initialState.addUsersSummary;
      state.addUsersStatus = initialState.addUsersStatus;
      state.addUsersError = initialState.addUsersError;

      state.removeUsersSummary = initialState.removeUsersSummary;
      state.removeUsersStatus = initialState.removeUsersStatus;
      state.removeUsersError = initialState.removeUsersError;

      state.usersPoolSummary = initialState.usersPoolSummary;
      state.usersPoolStatus = initialState.usersPoolStatus;
      state.usersPoolError = initialState.usersPoolError;
    },
  },
  extraReducers: (builder) => {
    builder
      // Groups List
      .addCase(fetchGroupsList.pending, (state) => {
        state.groupsListStatus = 'loading';
      })
      .addCase(fetchGroupsList.fulfilled, (state, action) => {
        state.groupsListStatus = 'succeeded';
        state.groupsListSummary = action.payload;
      })
      .addCase(fetchGroupsList.rejected, (state, action) => {
        state.groupsListStatus = 'failed';
        state.groupsListError = (action.payload || action.error.message) as any;
      })

      // Create Group
      .addCase(createGroup.pending, (state) => {
        state.createGroupStatus = 'loading';
      })
      .addCase(createGroup.fulfilled, (state, action) => {
        state.createGroupStatus = 'succeeded';
        state.createGroupSummary = action.payload;
      })
      .addCase(createGroup.rejected, (state, action) => {
        state.createGroupStatus = 'failed';
        state.createGroupError = (action.payload || action.error.message) as any;
      })

      // Delete Group
      .addCase(deleteGroup.pending, (state) => {
        state.deleteGroupStatus = 'loading';
      })
      .addCase(deleteGroup.fulfilled, (state, action) => {
        state.deleteGroupStatus = 'succeeded';
        state.deleteGroupSummary = action.payload;
      })
      .addCase(deleteGroup.rejected, (state, action) => {
        state.deleteGroupStatus = 'failed';
        state.deleteGroupError = (action.payload || action.error.message) as any;
      })

      // Delete All Groups
      .addCase(deleteAllGroups.pending, (state) => {
        state.deleteAllGroupsStatus = 'loading';
      })
      .addCase(deleteAllGroups.fulfilled, (state, action) => {
        state.deleteAllGroupsStatus = 'succeeded';
        state.deleteAllGroupsSummary = action.payload;
      })
      .addCase(deleteAllGroups.rejected, (state, action) => {
        state.deleteAllGroupsStatus = 'failed';
        state.deleteAllGroupsError = (action.payload || action.error.message) as any;
      })

      // Fetch Group Members
      .addCase(fetchGroupMembers.pending, (state) => {
        state.groupMembersStatus = 'loading';
      })
      .addCase(fetchGroupMembers.fulfilled, (state, action) => {
        state.groupMembersStatus = 'succeeded';
        state.groupMembersSummary = action.payload;
      })
      .addCase(fetchGroupMembers.rejected, (state, action) => {
        state.groupMembersStatus = 'failed';
        state.groupMembersError = (action.payload || action.error.message) as any;
      })

      // Add Users To Group
      .addCase(addUsersToGroup.pending, (state) => {
        state.addUsersStatus = 'loading';
      })
      .addCase(addUsersToGroup.fulfilled, (state, action) => {
        state.addUsersStatus = 'succeeded';
        state.addUsersSummary = action.payload;
      })
      .addCase(addUsersToGroup.rejected, (state, action) => {
        state.addUsersStatus = 'failed';
        state.addUsersError = (action.payload || action.error.message) as any;
      })

      // Remove Users From Group
      .addCase(removeUsersFromGroup.pending, (state) => {
        state.removeUsersStatus = 'loading';
      })
      .addCase(removeUsersFromGroup.fulfilled, (state, action) => {
        state.removeUsersStatus = 'succeeded';
        state.removeUsersSummary = action.payload;
      })
      .addCase(removeUsersFromGroup.rejected, (state, action) => {
        state.removeUsersStatus = 'failed';
        state.removeUsersError = (action.payload || action.error.message) as any;
      })

      // Fetch Users Pool
      .addCase(fetchUsersPool.pending, (state) => {
        state.usersPoolStatus = 'loading';
      })
      .addCase(fetchUsersPool.fulfilled, (state, action) => {
        state.usersPoolStatus = 'succeeded';
        state.usersPoolSummary = action.payload;
      })
      .addCase(fetchUsersPool.rejected, (state, action) => {
        state.usersPoolStatus = 'failed';
        state.usersPoolError = (action.payload || action.error.message) as any;
      });
  },
});

export const { resetAllState } = groupsSlice.actions;

export default groupsSlice.reducer;