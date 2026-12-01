// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface VolumeGroupListParams {
  refresh?: boolean;
  page?: number;
  per_page?: number;
  sort?: string;
  [key: string]: any;
}

interface CreateVolumeGroupParams {
  name: string;
  group_type: string;
  description?: string;
  volume_types?: string[];
  availability_zone?: string;
}

interface ManageVolumesParams {
  volumes: string[];
}

interface CloneGroupParams {
  name: string;
  description?: string;
}

interface EditGroupParams {
  name?: string;
  description?: string;
  [key: string]: any;
}

interface GroupType {
  id: string;
  name: string;
  description: string;
  is_public: boolean;
  group_specs: Record<string, any>;
}

interface VolumeType {
  id: string;
  name: string;
  description: string;
  extra_specs: Record<string, any>;
  is_public: boolean;
}

interface AvailabilityZone {
  zoneName: string;
  zoneState: {
    available: boolean;
  };
}

interface VolumeGroup {
  id: string;
  name: string;
  description: string;
  status: string;
  availability_zone: string;
  volume_types: string[];
  has_snapshots: boolean;
  created_at: string;
  updated_at: string;
}

// Fetch Volume Group List
export const fetchVolumeGroupList = createAsyncThunk(
  'storage/fetchVolumeGroupList',
  async (params: VolumeGroupListParams = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/cinder/groups', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        },
        params: {
          ...params,
          // Ensure refresh param is properly handled
          refresh: params.refresh ? 'true' : undefined
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message || 'Failed to fetch volume groups');
    }
  }
);

// Create Volume Group
export const createVolumeGroup = createAsyncThunk(
  'storage/createVolumeGroup',
  async (params: CreateVolumeGroupParams, { rejectWithValue }) => {
    try {
      const response = await api.post('/cinder/groups/create_group', params, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message || 'Failed to create volume group');
    }
  }
);

interface DeleteVolumePayload{
  groupId: string;
  deleteVolumes: boolean;
}
// Delete Volume Group
export const deleteVolumeGroup = createAsyncThunk(
  'storage/deleteVolumeGroup',
  async (payload: DeleteVolumePayload,{ rejectWithValue }) => {
    try {
      await api.delete(`/cinder/groups/${payload?.groupId}?delete_volumes=${payload.deleteVolumes}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return groupId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message || 'Failed to delete volume group');
    }
  }
);

// Remove All Volumes from Group
export const removeAllVolumesFromGroup = createAsyncThunk(
  'storage/removeAllVolumesFromGroup',
  async (groupId: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/groups/${groupId}/remove_all_volumes`, {}, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return { groupId, data: response.data };
    } catch (error: any) {
      return rejectWithValue({ 
        groupId, 
        error: error.response?.data || error.message || 'Failed to remove all volumes from group'
      });
    }
  }
);

// Create Group Snapshot
export const createGroupSnapshot = createAsyncThunk(
  'storage/createGroupSnapshot',
  async ({ groupId, snapshotData }: { groupId: string; snapshotData?: any }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/groups/${groupId}/create_group_snapshot`, 
        snapshotData || {},
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'accept': 'application/json;charset=utf-8'
          }
        }
      );
      return { groupId, data: response.data };
    } catch (error: any) {
      return rejectWithValue({ 
        groupId, 
        error: error.response?.data || error.message || 'Failed to create group snapshot'
      });
    }
  }
);

// Manage Volumes in Group
// In your slice file, replace the manageGroupVolumes action creator with this:

// Manage Volumes in Group
export const manageGroupVolumes = createAsyncThunk(
  'storage/manageGroupVolumes',
  async ({ groupId, manageParams }: { groupId: string; manageParams: any }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/groups/${groupId}/manage_volumes`, 
        {
          add_volumes: manageParams.add_volumes || [],
          remove_volumes: manageParams.remove_volumes || []
        },
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'accept': 'application/json;charset=utf-8'
          }
        }
      );
      return { groupId, data: response.data };
    } catch (error: any) {
      return rejectWithValue({ 
        groupId, 
        error: error.response?.data || error.message || 'Failed to manage volumes in group'
      });
    }
  }
);

// Clone Volume Group
export const cloneVolumeGroup = createAsyncThunk(
  'storage/cloneVolumeGroup',
  async ({ sourceGroupId, cloneParams }: { sourceGroupId: string; cloneParams: CloneGroupParams }, { rejectWithValue }) => {
    try {
      const response = await api.post('/cinder/groups/clone_group', 
        {
          source_group_id: sourceGroupId,
          ...cloneParams
        },
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'accept': 'application/json;charset=utf-8'
          }
        }
      );
      return { sourceGroupId, data: response.data };
    } catch (error: any) {
      return rejectWithValue({ 
        sourceGroupId, 
        error: error.response?.data || error.message || 'Failed to clone volume group'
      });
    }
  }
);

// Edit Volume Group
export const editVolumeGroup = createAsyncThunk(
  'storage/editVolumeGroup',
  async ({ groupId, editParams }: { groupId: string; editParams: EditGroupParams }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/groups/${groupId}/edit_group`, 
        editParams,
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            'accept': 'application/json;charset=utf-8'
          }
        }
      );
      return { groupId, data: response.data };
    } catch (error: any) {
      return rejectWithValue({ 
        groupId, 
        error: error.response?.data || error.message || 'Failed to edit volume group'
      });
    }
  }
);

// Fetch Group Types
export const fetchGroupTypes = createAsyncThunk(
  'storage/fetchGroupTypes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/cinder/group_types', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      
      // Handle different response structures
      let groupTypesData = response.data;
      
      if (response.data && response.data.data) {
        groupTypesData = response.data.data;
      }
      
      if (response.data && response.data.group_types) {
        groupTypesData = response.data.group_types;
      }
      
      // Ensure it's an array
      if (!Array.isArray(groupTypesData)) {
        console.warn('Group types response is not an array:', groupTypesData);
        groupTypesData = [];
      }
      
      return groupTypesData;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message || 'Failed to fetch group types');
    }
  }
);

// Fetch Volume Types
export const fetchVolumeTypes = createAsyncThunk(
  'storage/fetchVolumeTypes',
  async (_, { rejectWithValue }) => {
    try {
     

     const response = await api.get('/cinder/volume_type', {
        // No query parameters added here to avoid the 'is_public=all' error
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      
      // --- Response Data Handling (No changes needed here) ---
      let volumeTypesData = response.data;
      
      // Check for common wrapper structures (e.g., if the response is { data: { data: [...] } })
      if (response.data && response.data.data) {
        volumeTypesData = response.data.data;
      }
      
      // Check for OpenStack-specific structure
      if (response.data && response.data.volume_types) {
        volumeTypesData = response.data.volume_types;
      }
      
      // Ensure it's an array
      if (!Array.isArray(volumeTypesData)) {
        console.warn('Volume types response is not an array:', volumeTypesData);
        volumeTypesData = [];
      }
      
      return volumeTypesData;
    } catch (error: any) {
      // Use 'error.response?.data' for Axios errors to get the detailed object
      // This is a good way to return the original 400 error structure
      return rejectWithValue(error.response?.data || error.message || 'Failed to fetch volume types');
    }
  }
);

// Fetch Availability Zones
export const fetchAvailabilityZones = createAsyncThunk(
  'storage/fetchAvailabilityZones',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/nova/availability_zones', {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      
      // Handle different response structures
      let zonesData = response.data;
      
      if (response.data && response.data.availabilityZoneInfo) {
        zonesData = response.data.availabilityZoneInfo;
      }
      
      if (response.data && response.data.zones) {
        zonesData = response.data.zones;
      }
      
      if (response.data && response.data.data) {
        zonesData = response.data.data;
      }
      
      // Ensure it's an array
      if (!Array.isArray(zonesData)) {
        console.warn('Availability zones response is not an array:', zonesData);
        zonesData = [];
      }
      
      return zonesData;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message || 'Failed to fetch availability zones');
    }
  }
);

interface VolumeGroupListState {
  items: any[];
  groupTypes: GroupType[];
  volumeTypes: VolumeType[];
  availabilityZones: AvailabilityZone[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  createStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  deleteStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  removeVolumesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  createSnapshotStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  manageVolumesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  cloneStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  editStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  groupTypesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  volumeTypesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  availabilityZonesStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  createError: string | null;
  deleteError: string | null;
  removeVolumesError: string | null;
  createSnapshotError: string | null;
  manageVolumesError: string | null;
  cloneError: string | null;
  editError: string | null;
  groupTypesError: string | null;
  volumeTypesError: string | null;
  availabilityZonesError: string | null;
}

const initialState: VolumeGroupListState = {
  items: [],
  groupTypes: [],
  volumeTypes: [],
  availabilityZones: [],
  status: 'idle',
  createStatus: 'idle',
  deleteStatus: 'idle',
  removeVolumesStatus: 'idle',
  createSnapshotStatus: 'idle',
  manageVolumesStatus: 'idle',
  cloneStatus: 'idle',
  editStatus: 'idle',
  groupTypesStatus: 'idle',
  volumeTypesStatus: 'idle',
  availabilityZonesStatus: 'idle',
  error: null,
  createError: null,
  deleteError: null,
  removeVolumesError: null,
  createSnapshotError: null,
  manageVolumesError: null,
  cloneError: null,
  editError: null,
  groupTypesError: null,
  volumeTypesError: null,
  availabilityZonesError: null,
};

const volumeGroupListSlice = createSlice({
  name: "volumeGroupList",
  initialState,
  reducers: {
    resetVolumeGroupList: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    },
    resetCreateStatus: (state) => {
      state.createStatus = 'idle';
      state.createError = null;
    },
    resetDeleteStatus: (state) => {
      state.deleteStatus = 'idle';
      state.deleteError = null;
    },
    resetRemoveVolumesStatus: (state) => {
      state.removeVolumesStatus = 'idle';
      state.removeVolumesError = null;
    },
    resetCreateSnapshotStatus: (state) => {
      state.createSnapshotStatus = 'idle';
      state.createSnapshotError = null;
    },
    resetManageVolumesStatus: (state) => {
      state.manageVolumesStatus = 'idle';
      state.manageVolumesError = null;
    },
    resetCloneStatus: (state) => {
      state.cloneStatus = 'idle';
      state.cloneError = null;
    },
    resetEditStatus: (state) => {
      state.editStatus = 'idle';
      state.editError = null;
    },
    resetGroupTypesStatus: (state) => {
      state.groupTypesStatus = 'idle';
      state.groupTypesError = null;
    },
    resetVolumeTypesStatus: (state) => {
      state.volumeTypesStatus = 'idle';
      state.volumeTypesError = null;
    },
    resetAvailabilityZonesStatus: (state) => {
      state.availabilityZonesStatus = 'idle';
      state.availabilityZonesError = null;
    },
    clearAllErrors: (state) => {
      state.error = null;
      state.createError = null;
      state.deleteError = null;
      state.removeVolumesError = null;
      state.createSnapshotError = null;
      state.manageVolumesError = null;
      state.cloneError = null;
      state.editError = null;
      state.groupTypesError = null;
      state.volumeTypesError = null;
      state.availabilityZonesError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Volume Group List
      .addCase(fetchVolumeGroupList.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchVolumeGroupList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchVolumeGroupList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      
      // Create Volume Group
      .addCase(createVolumeGroup.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createVolumeGroup.fulfilled, (state) => {
        state.createStatus = 'succeeded';
        state.createError = null;
      })
      .addCase(createVolumeGroup.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload as string;
      })
      
      // Delete Volume Group
      .addCase(deleteVolumeGroup.pending, (state) => {
        state.deleteStatus = 'loading';
        state.deleteError = null;
      })
      .addCase(deleteVolumeGroup.fulfilled, (state, action) => {
        state.deleteStatus = 'succeeded';
        state.deleteError = null;
        // Remove the deleted group from the list
        state.items = {
          ...state.items,
          data: state.items.data?.filter((group: VolumeGroup) => group.id !== action.payload) || []
        };
      })
      .addCase(deleteVolumeGroup.rejected, (state, action) => {
        state.deleteStatus = 'failed';
        state.deleteError = action.payload as string;
      })
      
      // Remove All Volumes from Group
      .addCase(removeAllVolumesFromGroup.pending, (state) => {
        state.removeVolumesStatus = 'loading';
        state.removeVolumesError = null;
      })
      .addCase(removeAllVolumesFromGroup.fulfilled, (state) => {
        state.removeVolumesStatus = 'succeeded';
        state.removeVolumesError = null;
      })
      .addCase(removeAllVolumesFromGroup.rejected, (state, action) => {
        state.removeVolumesStatus = 'failed';
        state.removeVolumesError = (action.payload as any)?.error || 'Failed to remove volumes';
      })
      
      // Create Group Snapshot
      .addCase(createGroupSnapshot.pending, (state) => {
        state.createSnapshotStatus = 'loading';
        state.createSnapshotError = null;
      })
      .addCase(createGroupSnapshot.fulfilled, (state) => {
        state.createSnapshotStatus = 'succeeded';
        state.createSnapshotError = null;
      })
      .addCase(createGroupSnapshot.rejected, (state, action) => {
        state.createSnapshotStatus = 'failed';
        state.createSnapshotError = (action.payload as any)?.error || 'Failed to create snapshot';
      })
      
      // Manage Volumes in Group
      .addCase(manageGroupVolumes.pending, (state) => {
        state.manageVolumesStatus = 'loading';
        state.manageVolumesError = null;
      })
      .addCase(manageGroupVolumes.fulfilled, (state) => {
        state.manageVolumesStatus = 'succeeded';
        state.manageVolumesError = null;
      })
      .addCase(manageGroupVolumes.rejected, (state, action) => {
        state.manageVolumesStatus = 'failed';
        state.manageVolumesError = (action.payload as any)?.error || 'Failed to manage volumes';
      })
      
      // Clone Volume Group
      .addCase(cloneVolumeGroup.pending, (state) => {
        state.cloneStatus = 'loading';
        state.cloneError = null;
      })
      .addCase(cloneVolumeGroup.fulfilled, (state) => {
        state.cloneStatus = 'succeeded';
        state.cloneError = null;
      })
      .addCase(cloneVolumeGroup.rejected, (state, action) => {
        state.cloneStatus = 'failed';
        state.cloneError = (action.payload as any)?.error || 'Failed to clone group';
      })
      
      // Edit Volume Group
      .addCase(editVolumeGroup.pending, (state) => {
        state.editStatus = 'loading';
        state.editError = null;
      })
      .addCase(editVolumeGroup.fulfilled, (state) => {
        state.editStatus = 'succeeded';
        state.editError = null;
      })
      .addCase(editVolumeGroup.rejected, (state, action) => {
        state.editStatus = 'failed';
        state.editError = (action.payload as any)?.error || 'Failed to edit group';
      })
      
      // Fetch Group Types
      .addCase(fetchGroupTypes.pending, (state) => {
        state.groupTypesStatus = 'loading';
        state.groupTypesError = null;
      })
      .addCase(fetchGroupTypes.fulfilled, (state, action) => {
        state.groupTypesStatus = 'succeeded';
        state.groupTypes = action.payload;
        state.groupTypesError = null;
      })
      .addCase(fetchGroupTypes.rejected, (state, action) => {
        state.groupTypesStatus = 'failed';
        state.groupTypesError = action.payload as string;
      })
      
      // Fetch Volume Types
      .addCase(fetchVolumeTypes.pending, (state) => {
        state.volumeTypesStatus = 'loading';
        state.volumeTypesError = null;
      })
      .addCase(fetchVolumeTypes.fulfilled, (state, action) => {
        state.volumeTypesStatus = 'succeeded';
        state.volumeTypes = action.payload;
        state.volumeTypesError = null;
      })
      .addCase(fetchVolumeTypes.rejected, (state, action) => {
        state.volumeTypesStatus = 'failed';
        state.volumeTypesError = action.payload as string;
      })
      
      // Fetch Availability Zones
      .addCase(fetchAvailabilityZones.pending, (state) => {
        state.availabilityZonesStatus = 'loading';
        state.availabilityZonesError = null;
      })
      .addCase(fetchAvailabilityZones.fulfilled, (state, action) => {
        state.availabilityZonesStatus = 'succeeded';
        state.availabilityZones = action.payload;
        state.availabilityZonesError = null;
      })
      .addCase(fetchAvailabilityZones.rejected, (state, action) => {
        state.availabilityZonesStatus = 'failed';
        state.availabilityZonesError = action.payload as string;
      });
  }
});

export const {
  resetVolumeGroupList,
  resetCreateStatus,
  resetDeleteStatus,
  resetRemoveVolumesStatus,
  resetCreateSnapshotStatus,
  resetManageVolumesStatus,
  resetCloneStatus,
  resetEditStatus,
  resetGroupTypesStatus,
  resetVolumeTypesStatus,
  resetAvailabilityZonesStatus,
  clearAllErrors
} = volumeGroupListSlice.actions;

export default volumeGroupListSlice.reducer;