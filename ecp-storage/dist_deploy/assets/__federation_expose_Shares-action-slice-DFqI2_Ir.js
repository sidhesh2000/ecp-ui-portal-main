import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchShareRules = createAsyncThunk(
  "sharesAction/fetchShareRules",
  // Action type prefix
  async (shareId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/${shareId}/rules`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const fetchShareRevertSnapshotList = createAsyncThunk(
  "sharesAction/fetchShareRevert",
  // Action type prefix
  async (shareId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/${shareId}/snapshots?refresh=true`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const deleteRule = createAsyncThunk(
  "sharesAction/deleteRule",
  // Action type prefix
  async ({ shareId, ruleId }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/shares/${shareId}/rules/${ruleId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const deleteRulesBulk = createAsyncThunk(
  "sharesAction/deleteRulesBulk",
  // Action type prefix
  async ({ shareId, ruleIds }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/${shareId}/rules/delete`, {
        rule_ids: ruleIds
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const addRules = createAsyncThunk(
  "sharesAction/addRules",
  // Action type prefix
  async ({ shareId, rulesData }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/${shareId}/rules`, rulesData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const revertShare = createAsyncThunk(
  "sharesAction/revertShare",
  // Action type prefix
  async ({ shareId, revertPayload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/${shareId}/revert`, revertPayload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const extendShare = createAsyncThunk(
  "sharesAction/extendShare",
  // Action type prefix
  async ({ shareId, extendPayload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/${shareId}/extend`, extendPayload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const createShareSnapshot = createAsyncThunk(
  "sharesAction/createShareSnapshot",
  // Action type prefix
  async ({ shareId, snapshotPayload }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/${shareId}/snapshots`, snapshotPayload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const updateShareMetadata = createAsyncThunk(
  "sharesAction/updateShareMetadata",
  // Action type prefix
  async ({ shareId, metadata }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/${shareId}/metadata`, { metadata });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const sharesActionSlice = createSlice({
  name: "sharesAction",
  initialState: {
    // Rules state
    rulesStatus: "idle",
    rulesItems: [],
    rulesError: null,
    deleteRuleStatus: "idle",
    deleteRuleError: null,
    deleteRulesBulkStatus: "idle",
    deleteRulesBulkError: null,
    addRulesStatus: "idle",
    addRulesItems: null,
    addRulesError: null,
    // Snapshots state
    snapshotsStatus: "idle",
    snapshotsItems: [],
    snapshotsError: null,
    // Revert Share state
    revertShareStatus: "idle",
    revertShareItems: null,
    revertShareError: null,
    // Extend Share state
    extendShareStatus: "idle",
    extendShareItems: null,
    extendShareError: null,
    // Create Snapshot state
    createSnapshotStatus: "idle",
    createSnapshotItems: null,
    createSnapshotError: null,
    // Update Share Metadata state
    updateMetadataStatus: "idle",
    updateMetadataItems: null,
    updateMetadataError: null
  },
  reducers: {
    resetRulesStatus: (state) => {
      state.rulesStatus = "idle";
      state.rulesError = null;
    },
    resetDeleteRulesStatus: (state) => {
      state.deleteRuleStatus = "idle";
      state.deleteRuleError = null;
      state.deleteRulesBulkStatus = "idle";
      state.deleteRulesBulkError = null;
    },
    resetAddRulesStatus: (state) => {
      state.addRulesStatus = "idle";
      state.addRulesError = null;
    },
    resetSnapshotsStatus: (state) => {
      state.snapshotsStatus = "idle";
      state.snapshotsError = null;
    },
    resetRevertShareStatus: (state) => {
      state.revertShareStatus = "idle";
      state.revertShareError = null;
      state.revertShareItems = [];
    },
    resetExtendShareStatus: (state) => {
      state.extendShareStatus = "idle";
      state.extendShareError = null;
      state.extendShareItems = null;
    },
    resetCreateSnapshotStatus: (state) => {
      state.createSnapshotStatus = "idle";
      state.createSnapshotError = null;
      state.createSnapshotItems = null;
    },
    resetUpdateMetadataStatus: (state) => {
      state.updateMetadataStatus = "idle";
      state.updateMetadataError = null;
      state.updateMetadataItems = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchShareRules.pending, (state) => {
      state.rulesStatus = "loading";
    }).addCase(fetchShareRules.fulfilled, (state, action) => {
      state.rulesStatus = "succeeded";
      state.rulesItems = action.payload;
    }).addCase(fetchShareRules.rejected, (state, action) => {
      state.rulesStatus = "failed";
      state.rulesError = action.payload || action.error.message;
    }).addCase(deleteRule.pending, (state) => {
      state.deleteRuleStatus = "loading";
    }).addCase(deleteRule.fulfilled, (state) => {
      state.deleteRuleStatus = "succeeded";
    }).addCase(deleteRule.rejected, (state, action) => {
      state.deleteRuleStatus = "failed";
      state.deleteRuleError = action.payload || action.error.message;
    }).addCase(deleteRulesBulk.pending, (state) => {
      state.deleteRulesBulkStatus = "loading";
    }).addCase(deleteRulesBulk.fulfilled, (state) => {
      state.deleteRulesBulkStatus = "succeeded";
    }).addCase(deleteRulesBulk.rejected, (state, action) => {
      state.deleteRulesBulkStatus = "failed";
      state.deleteRulesBulkError = action.payload || action.error.message;
    }).addCase(addRules.pending, (state) => {
      state.addRulesStatus = "loading";
    }).addCase(addRules.fulfilled, (state, action) => {
      state.addRulesStatus = "succeeded";
      state.addRulesItems = action.payload;
    }).addCase(addRules.rejected, (state, action) => {
      state.addRulesStatus = "failed";
      state.addRulesItems = action.payload;
      state.addRulesError = action.payload;
    }).addCase(fetchShareRevertSnapshotList.pending, (state) => {
      state.snapshotsStatus = "loading";
    }).addCase(fetchShareRevertSnapshotList.fulfilled, (state, action) => {
      state.snapshotsStatus = "succeeded";
      state.snapshotsItems = action.payload;
    }).addCase(fetchShareRevertSnapshotList.rejected, (state, action) => {
      state.snapshotsStatus = "failed";
      state.snapshotsError = action.payload || action.error.message;
    }).addCase(revertShare.pending, (state) => {
      state.revertShareStatus = "loading";
    }).addCase(revertShare.fulfilled, (state, action) => {
      state.revertShareStatus = "succeeded";
      state.revertShareItems = action.payload;
    }).addCase(revertShare.rejected, (state, action) => {
      state.revertShareStatus = "failed";
      state.revertShareItems = action.payload;
      state.revertShareError = action.payload;
    }).addCase(extendShare.pending, (state) => {
      state.extendShareStatus = "loading";
    }).addCase(extendShare.fulfilled, (state, action) => {
      state.extendShareStatus = "succeeded";
      state.extendShareItems = action.payload;
    }).addCase(extendShare.rejected, (state, action) => {
      state.extendShareStatus = "failed";
      state.extendShareItems = action.payload;
      state.extendShareError = action.payload;
    }).addCase(createShareSnapshot.pending, (state) => {
      state.createSnapshotStatus = "loading";
    }).addCase(createShareSnapshot.fulfilled, (state, action) => {
      state.createSnapshotStatus = "succeeded";
      state.createSnapshotItems = action.payload;
    }).addCase(createShareSnapshot.rejected, (state, action) => {
      state.createSnapshotStatus = "failed";
      state.createSnapshotItems = action.payload;
      state.createSnapshotError = action.payload;
    }).addCase(updateShareMetadata.pending, (state) => {
      state.updateMetadataStatus = "loading";
    }).addCase(updateShareMetadata.fulfilled, (state, action) => {
      state.updateMetadataStatus = "succeeded";
      state.updateMetadataItems = action.payload;
    }).addCase(updateShareMetadata.rejected, (state, action) => {
      state.updateMetadataStatus = "failed";
      state.updateMetadataItems = action.payload;
      state.updateMetadataError = action.payload;
    });
  }
});
const {
  resetRulesStatus,
  resetDeleteRulesStatus,
  resetAddRulesStatus,
  resetSnapshotsStatus,
  resetRevertShareStatus,
  resetExtendShareStatus,
  resetCreateSnapshotStatus,
  resetUpdateMetadataStatus
} = sharesActionSlice.actions;
const sharesActionSlice_default = sharesActionSlice.reducer;

export { addRules, createShareSnapshot, sharesActionSlice_default as default, deleteRule, deleteRulesBulk, extendShare, fetchShareRevertSnapshotList, fetchShareRules, resetAddRulesStatus, resetCreateSnapshotStatus, resetDeleteRulesStatus, resetExtendShareStatus, resetRevertShareStatus, resetRulesStatus, resetSnapshotsStatus, resetUpdateMetadataStatus, revertShare, updateShareMetadata };
