// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {  
  refresh?: boolean;
}

interface groupSnapshotType {
  id: string;
  name: string;
  description: string;
  status: string; 
  group: string;
  group_id?: string;
}

interface groupSnapshotDetailsType {
  id: string;
  name: string;
  status: string;
  group: string;
  group_id: string;
  group_type: string;
  created: string;
  snapshot_volume_type: string;
  snapshot_volumes: {
    id: string;
    name: string;
  }[];
}

interface CreateGroupSnapshotPayload {
  group_snapshot_id: string;
  name: string;
  description?: string;
}

interface DeleteGroupSnapshotPayload {
  group_snapshot_id: string;
}

// Define API response structure
interface groupSnapshotResponse {
  data: groupSnapshotType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface CreateGroupSnapshotResponse {
  data: {
    id: string;
    name: string;
    status: string;
    created_at: string;
  };
  status?: { code: number; message: string };
}

interface groupSnapshotState {
  items: groupSnapshotResponse | null;
  details: Record<string, groupSnapshotDetailsType | null>; 
  createStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  deleteStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  status: "idle" | "loading" | "succeeded" | "failed";
  detailsStatus: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  detailsError: string | null;
  createError: string | null;
  deleteError: string | null;
  mainTab: number,
  subTab: number,
}

//====Initial State ===
const initialState: groupSnapshotState = {
  items: null,
  details: {},
  status: "idle",
  error: null,
  detailsStatus: "idle",
  detailsError: null,
  createStatus: 'idle',
  createError: null,
  deleteStatus: 'idle',
  deleteError: null,
  mainTab: 0,
  subTab: 0,
};

// To read group Snapshot data from table list.
export const fetchGroupSnapshotList = createAsyncThunk(
  "groupSnapshot/fetchgroupSnapshotList",
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/cinder/group_snapshots', {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch group snapshot data")
    }
  }
);

export const fetchGroupSnapshotDetails = createAsyncThunk(
  'groupSnapshot/fetchDetail',
  async (snapshotId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/group_snapshots/${snapshotId}`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch group snapshot details")
    }
  }
);

// Async thunk to create group from snapshot
export const createGroupSnapshot = createAsyncThunk(
  'groupSnapshot/create',
  async (payload: CreateGroupSnapshotPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/group_snapshots/create_group`,
        {
          group_snapshot_id: payload.group_snapshot_id,
          name: payload.name,
          description: payload.description || '',
        },
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Failed to create group from snapshot'
      );
    }
  }
);

// Async thunk to delete group snapshot
export const deleteGroupSnapshot = createAsyncThunk(
  'groupSnapshot/delete',
  async (payload: DeleteGroupSnapshotPayload, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/cinder/group_snapshots/${payload.group_snapshot_id}`,
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
          },
        }
      );
      return { 
        ...response.data, 
        deletedId: payload.group_snapshot_id 
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Failed to delete group snapshot'
      );
    }
  }
);

// List Group Snapshot
const groupSnapshotSlice = createSlice({
  name: "groupSnapshotList",
  initialState: initialState,
  reducers: {
    resetGroupSnapshotList: (state) => {
      state.items = null
      state.status = 'idle'
      state.error = null;
    },
    resetGroupSnapshotDetails: (state) => {
      state.details = {};
      state.detailsStatus = "idle";
      state.detailsError = null;
      state.mainTab = 0;
      state.subTab = 0;
    },
    resetCreateGroupSnapshot: (state) => {
      state.createStatus = 'idle';
      state.createError = null;
    },
    resetDeleteGroupSnapshot: (state) => {
      state.deleteStatus = 'idle';
      state.deleteError = null;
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
      // Fetch List
      .addCase(fetchGroupSnapshotList.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchGroupSnapshotList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchGroupSnapshotList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Details cases
      .addCase(fetchGroupSnapshotDetails.pending, (state) => {
        state.detailsStatus = "loading";
      })
      .addCase(fetchGroupSnapshotDetails.fulfilled, (state, action) => {
        state.detailsStatus = 'succeeded';
        state.details = action.payload;
      })
      .addCase(fetchGroupSnapshotDetails.rejected, (state, action) => {
        state.detailsStatus = "failed";
        state.detailsError = action.payload as string;
      })

      // Create group from snapshot cases
      .addCase(createGroupSnapshot.pending, (state) => {
        state.createStatus = "loading";
        state.createError = null;
      })
      .addCase(createGroupSnapshot.fulfilled, (state, action) => {
        state.createStatus = "succeeded";
        state.createError = null;
        // Optionally add the new group to the items list if you want to show it
        if (state.items?.data && action.payload?.data) {
          state.items.data.unshift(action.payload.data);
        }
      })
      .addCase(createGroupSnapshot.rejected, (state, action) => {
        state.createStatus = "failed";
        state.createError = action.payload as string;
      })

      // Delete group snapshot cases
      .addCase(deleteGroupSnapshot.pending, (state) => {
        state.deleteStatus = "loading";
        state.deleteError = null;
      })
      .addCase(deleteGroupSnapshot.fulfilled, (state, action) => {
        state.deleteStatus = "succeeded";
        state.deleteError = null;
        // Remove deleted snapshot from items list
        if (state.items?.data && action.payload?.deletedId) {
          state.items.data = state.items.data.filter(
            (item: groupSnapshotType) => item.id !== action.payload.deletedId
          );
        }
      })
      .addCase(deleteGroupSnapshot.rejected, (state, action) => {
        state.deleteStatus = "failed";
        state.deleteError = action.payload as string;
      });
  }
});

export const {
  resetGroupSnapshotList,
  resetGroupSnapshotDetails,
  resetCreateGroupSnapshot,
  resetDeleteGroupSnapshot,
  setSliceMainTab,
  setSliceSubTab
} = groupSnapshotSlice.actions;

export default groupSnapshotSlice.reducer;