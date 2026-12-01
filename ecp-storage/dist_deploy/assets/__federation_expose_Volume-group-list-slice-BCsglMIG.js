import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchVolumeGroupList = createAsyncThunk(
  "storage/fetchVolumeGroupList",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/cinder/groups", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        },
        params: {
          ...params,
          // Ensure refresh param is properly handled
          refresh: params.refresh ? "true" : void 0
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || "Failed to fetch volume groups");
    }
  }
);
const createVolumeGroup = createAsyncThunk(
  "storage/createVolumeGroup",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.post("/cinder/groups/create_group", params, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || "Failed to create volume group");
    }
  }
);
const deleteVolumeGroup = createAsyncThunk(
  "storage/deleteVolumeGroup",
  async (payload, { rejectWithValue }) => {
    try {
      await api.delete(`/cinder/groups/${payload?.groupId}?delete_volumes=${payload.deleteVolumes}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return groupId;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || "Failed to delete volume group");
    }
  }
);
const removeAllVolumesFromGroup = createAsyncThunk(
  "storage/removeAllVolumesFromGroup",
  async (groupId2, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/groups/${groupId2}/remove_all_volumes`, {}, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return { groupId: groupId2, data: response.data };
    } catch (error) {
      return rejectWithValue({
        groupId: groupId2,
        error: error.response?.data || error.message || "Failed to remove all volumes from group"
      });
    }
  }
);
const createGroupSnapshot = createAsyncThunk(
  "storage/createGroupSnapshot",
  async ({ groupId: groupId2, snapshotData }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/groups/${groupId2}/create_group_snapshot`,
        snapshotData || {},
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return { groupId: groupId2, data: response.data };
    } catch (error) {
      return rejectWithValue({
        groupId: groupId2,
        error: error.response?.data || error.message || "Failed to create group snapshot"
      });
    }
  }
);
const manageGroupVolumes = createAsyncThunk(
  "storage/manageGroupVolumes",
  async ({ groupId: groupId2, manageParams }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/groups/${groupId2}/manage_volumes`,
        {
          add_volumes: manageParams.add_volumes || [],
          remove_volumes: manageParams.remove_volumes || []
        },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return { groupId: groupId2, data: response.data };
    } catch (error) {
      return rejectWithValue({
        groupId: groupId2,
        error: error.response?.data || error.message || "Failed to manage volumes in group"
      });
    }
  }
);
const cloneVolumeGroup = createAsyncThunk(
  "storage/cloneVolumeGroup",
  async ({ sourceGroupId, cloneParams }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/cinder/groups/clone_group",
        {
          source_group_id: sourceGroupId,
          ...cloneParams
        },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return { sourceGroupId, data: response.data };
    } catch (error) {
      return rejectWithValue({
        sourceGroupId,
        error: error.response?.data || error.message || "Failed to clone volume group"
      });
    }
  }
);
const editVolumeGroup = createAsyncThunk(
  "storage/editVolumeGroup",
  async ({ groupId: groupId2, editParams }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/cinder/groups/${groupId2}/edit_group`,
        editParams,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return { groupId: groupId2, data: response.data };
    } catch (error) {
      return rejectWithValue({
        groupId: groupId2,
        error: error.response?.data || error.message || "Failed to edit volume group"
      });
    }
  }
);
const fetchGroupTypes = createAsyncThunk(
  "storage/fetchGroupTypes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/cinder/group_types", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      let groupTypesData = response.data;
      if (response.data && response.data.data) {
        groupTypesData = response.data.data;
      }
      if (response.data && response.data.group_types) {
        groupTypesData = response.data.group_types;
      }
      if (!Array.isArray(groupTypesData)) {
        console.warn("Group types response is not an array:", groupTypesData);
        groupTypesData = [];
      }
      return groupTypesData;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || "Failed to fetch group types");
    }
  }
);
const fetchVolumeTypes = createAsyncThunk(
  "storage/fetchVolumeTypes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/cinder/volume_type", {
        // No query parameters added here to avoid the 'is_public=all' error
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      let volumeTypesData = response.data;
      if (response.data && response.data.data) {
        volumeTypesData = response.data.data;
      }
      if (response.data && response.data.volume_types) {
        volumeTypesData = response.data.volume_types;
      }
      if (!Array.isArray(volumeTypesData)) {
        console.warn("Volume types response is not an array:", volumeTypesData);
        volumeTypesData = [];
      }
      return volumeTypesData;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || "Failed to fetch volume types");
    }
  }
);
const fetchAvailabilityZones = createAsyncThunk(
  "storage/fetchAvailabilityZones",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/nova/availability_zones", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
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
      if (!Array.isArray(zonesData)) {
        console.warn("Availability zones response is not an array:", zonesData);
        zonesData = [];
      }
      return zonesData;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message || "Failed to fetch availability zones");
    }
  }
);
const initialState = {
  items: [],
  groupTypes: [],
  volumeTypes: [],
  availabilityZones: [],
  status: "idle",
  createStatus: "idle",
  deleteStatus: "idle",
  removeVolumesStatus: "idle",
  createSnapshotStatus: "idle",
  manageVolumesStatus: "idle",
  cloneStatus: "idle",
  editStatus: "idle",
  groupTypesStatus: "idle",
  volumeTypesStatus: "idle",
  availabilityZonesStatus: "idle",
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
  availabilityZonesError: null
};
const volumeGroupListSlice = createSlice({
  name: "volumeGroupList",
  initialState,
  reducers: {
    resetVolumeGroupList: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    },
    resetCreateStatus: (state) => {
      state.createStatus = "idle";
      state.createError = null;
    },
    resetDeleteStatus: (state) => {
      state.deleteStatus = "idle";
      state.deleteError = null;
    },
    resetRemoveVolumesStatus: (state) => {
      state.removeVolumesStatus = "idle";
      state.removeVolumesError = null;
    },
    resetCreateSnapshotStatus: (state) => {
      state.createSnapshotStatus = "idle";
      state.createSnapshotError = null;
    },
    resetManageVolumesStatus: (state) => {
      state.manageVolumesStatus = "idle";
      state.manageVolumesError = null;
    },
    resetCloneStatus: (state) => {
      state.cloneStatus = "idle";
      state.cloneError = null;
    },
    resetEditStatus: (state) => {
      state.editStatus = "idle";
      state.editError = null;
    },
    resetGroupTypesStatus: (state) => {
      state.groupTypesStatus = "idle";
      state.groupTypesError = null;
    },
    resetVolumeTypesStatus: (state) => {
      state.volumeTypesStatus = "idle";
      state.volumeTypesError = null;
    },
    resetAvailabilityZonesStatus: (state) => {
      state.availabilityZonesStatus = "idle";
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
    builder.addCase(fetchVolumeGroupList.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchVolumeGroupList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
      state.error = null;
    }).addCase(fetchVolumeGroupList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    }).addCase(createVolumeGroup.pending, (state) => {
      state.createStatus = "loading";
      state.createError = null;
    }).addCase(createVolumeGroup.fulfilled, (state) => {
      state.createStatus = "succeeded";
      state.createError = null;
    }).addCase(createVolumeGroup.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createError = action.payload;
    }).addCase(deleteVolumeGroup.pending, (state) => {
      state.deleteStatus = "loading";
      state.deleteError = null;
    }).addCase(deleteVolumeGroup.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.deleteError = null;
      state.items = {
        ...state.items,
        data: state.items.data?.filter((group) => group.id !== action.payload) || []
      };
    }).addCase(deleteVolumeGroup.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.deleteError = action.payload;
    }).addCase(removeAllVolumesFromGroup.pending, (state) => {
      state.removeVolumesStatus = "loading";
      state.removeVolumesError = null;
    }).addCase(removeAllVolumesFromGroup.fulfilled, (state) => {
      state.removeVolumesStatus = "succeeded";
      state.removeVolumesError = null;
    }).addCase(removeAllVolumesFromGroup.rejected, (state, action) => {
      state.removeVolumesStatus = "failed";
      state.removeVolumesError = action.payload?.error || "Failed to remove volumes";
    }).addCase(createGroupSnapshot.pending, (state) => {
      state.createSnapshotStatus = "loading";
      state.createSnapshotError = null;
    }).addCase(createGroupSnapshot.fulfilled, (state) => {
      state.createSnapshotStatus = "succeeded";
      state.createSnapshotError = null;
    }).addCase(createGroupSnapshot.rejected, (state, action) => {
      state.createSnapshotStatus = "failed";
      state.createSnapshotError = action.payload?.error || "Failed to create snapshot";
    }).addCase(manageGroupVolumes.pending, (state) => {
      state.manageVolumesStatus = "loading";
      state.manageVolumesError = null;
    }).addCase(manageGroupVolumes.fulfilled, (state) => {
      state.manageVolumesStatus = "succeeded";
      state.manageVolumesError = null;
    }).addCase(manageGroupVolumes.rejected, (state, action) => {
      state.manageVolumesStatus = "failed";
      state.manageVolumesError = action.payload?.error || "Failed to manage volumes";
    }).addCase(cloneVolumeGroup.pending, (state) => {
      state.cloneStatus = "loading";
      state.cloneError = null;
    }).addCase(cloneVolumeGroup.fulfilled, (state) => {
      state.cloneStatus = "succeeded";
      state.cloneError = null;
    }).addCase(cloneVolumeGroup.rejected, (state, action) => {
      state.cloneStatus = "failed";
      state.cloneError = action.payload?.error || "Failed to clone group";
    }).addCase(editVolumeGroup.pending, (state) => {
      state.editStatus = "loading";
      state.editError = null;
    }).addCase(editVolumeGroup.fulfilled, (state) => {
      state.editStatus = "succeeded";
      state.editError = null;
    }).addCase(editVolumeGroup.rejected, (state, action) => {
      state.editStatus = "failed";
      state.editError = action.payload?.error || "Failed to edit group";
    }).addCase(fetchGroupTypes.pending, (state) => {
      state.groupTypesStatus = "loading";
      state.groupTypesError = null;
    }).addCase(fetchGroupTypes.fulfilled, (state, action) => {
      state.groupTypesStatus = "succeeded";
      state.groupTypes = action.payload;
      state.groupTypesError = null;
    }).addCase(fetchGroupTypes.rejected, (state, action) => {
      state.groupTypesStatus = "failed";
      state.groupTypesError = action.payload;
    }).addCase(fetchVolumeTypes.pending, (state) => {
      state.volumeTypesStatus = "loading";
      state.volumeTypesError = null;
    }).addCase(fetchVolumeTypes.fulfilled, (state, action) => {
      state.volumeTypesStatus = "succeeded";
      state.volumeTypes = action.payload;
      state.volumeTypesError = null;
    }).addCase(fetchVolumeTypes.rejected, (state, action) => {
      state.volumeTypesStatus = "failed";
      state.volumeTypesError = action.payload;
    }).addCase(fetchAvailabilityZones.pending, (state) => {
      state.availabilityZonesStatus = "loading";
      state.availabilityZonesError = null;
    }).addCase(fetchAvailabilityZones.fulfilled, (state, action) => {
      state.availabilityZonesStatus = "succeeded";
      state.availabilityZones = action.payload;
      state.availabilityZonesError = null;
    }).addCase(fetchAvailabilityZones.rejected, (state, action) => {
      state.availabilityZonesStatus = "failed";
      state.availabilityZonesError = action.payload;
    });
  }
});
const {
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
const volumeGroupListSlice_default = volumeGroupListSlice.reducer;

export { clearAllErrors, cloneVolumeGroup, createGroupSnapshot, createVolumeGroup, volumeGroupListSlice_default as default, deleteVolumeGroup, editVolumeGroup, fetchAvailabilityZones, fetchGroupTypes, fetchVolumeGroupList, fetchVolumeTypes, manageGroupVolumes, removeAllVolumesFromGroup, resetAvailabilityZonesStatus, resetCloneStatus, resetCreateSnapshotStatus, resetCreateStatus, resetDeleteStatus, resetEditStatus, resetGroupTypesStatus, resetManageVolumesStatus, resetRemoveVolumesStatus, resetVolumeGroupList, resetVolumeTypesStatus };
