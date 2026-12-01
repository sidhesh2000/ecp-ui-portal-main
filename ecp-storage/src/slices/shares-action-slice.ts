import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Fetch Share Rules
export const fetchShareRules = createAsyncThunk(
    'sharesAction/fetchShareRules', // Action type prefix
    async (shareId: string, { rejectWithValue }) => {
        try {
            const response = await api.get(`/shares/${shareId}/rules`)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Fetch Share Rules
export const fetchShareRevertSnapshotList = createAsyncThunk(
    'sharesAction/fetchShareRevert', // Action type prefix
    async (shareId: string, { rejectWithValue }) => {
        try {
            const response = await api.get(`/shares/${shareId}/snapshots?refresh=true`)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);


// Delete Single Rule
export const deleteRule = createAsyncThunk(
    'sharesAction/deleteRule', // Action type prefix
    async ({ shareId, ruleId }: { shareId: string; ruleId: string }, { rejectWithValue }) => {
        try {
            const response = await api.delete(`/shares/${shareId}/rules/${ruleId}`)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Delete Multiple Rules
export const deleteRulesBulk = createAsyncThunk(
    'sharesAction/deleteRulesBulk', // Action type prefix
    async ({ shareId, ruleIds }: { shareId: string; ruleIds: string[] }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/shares/${shareId}/rules/delete`, {
                rule_ids: ruleIds
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Add Rules
export const addRules = createAsyncThunk(
    'sharesAction/addRules', // Action type prefix
    async ({ shareId, rulesData }: { shareId: string; rulesData: any }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/shares/${shareId}/rules`, rulesData)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Revert Share
export const revertShare = createAsyncThunk(
    'sharesAction/revertShare', // Action type prefix
    async ({ shareId, revertPayload }: { shareId: string; revertPayload: any }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/shares/${shareId}/revert`, revertPayload)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Extend Share
export const extendShare = createAsyncThunk(
    'sharesAction/extendShare', // Action type prefix
    async ({ shareId, extendPayload }: { shareId: string; extendPayload: any }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/shares/${shareId}/extend`, extendPayload)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Create Share Snapshot
export const createShareSnapshot = createAsyncThunk(
    'sharesAction/createShareSnapshot', // Action type prefix
    async ({ shareId, snapshotPayload }: { shareId: string; snapshotPayload: any }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/shares/${shareId}/snapshots`, snapshotPayload)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Update Share Metadata
export const updateShareMetadata = createAsyncThunk(
    'sharesAction/updateShareMetadata', // Action type prefix
    async ({ shareId, metadata }: { shareId: string; metadata: Record<string, string> }, { rejectWithValue }) => {
        try {
            const response = await api.post(`/shares/${shareId}/metadata`, { metadata })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

const sharesActionSlice = createSlice({
    name: "sharesAction",
    initialState: {
        // Rules state
        rulesStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        rulesItems: [] as any[],
        rulesError: null as string | null,
        deleteRuleStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        deleteRuleError: null as string | null,
        deleteRulesBulkStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        deleteRulesBulkError: null as string | null,
        addRulesStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        addRulesItems: null as any,
        addRulesError: null as string | null,
        // Snapshots state
        snapshotsStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        snapshotsItems: [] as any[],
        snapshotsError: null as string | null,
        // Revert Share state
        revertShareStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        revertShareItems: null as any,
        revertShareError: null as string | null,
        // Extend Share state
        extendShareStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        extendShareItems: null as any,
        extendShareError: null as string | null,
        // Create Snapshot state
        createSnapshotStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        createSnapshotItems: null as any,
        createSnapshotError: null as string | null,
        // Update Share Metadata state
        updateMetadataStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        updateMetadataItems: null as any,
        updateMetadataError: null as string | null,
    },
    reducers: {
        resetRulesStatus: (state) => {
            state.rulesStatus = 'idle'
            state.rulesError = null
        },
        resetDeleteRulesStatus: (state) => {
            state.deleteRuleStatus = 'idle'
            state.deleteRuleError = null
            state.deleteRulesBulkStatus = 'idle'
            state.deleteRulesBulkError = null
        },
        resetAddRulesStatus: (state) => {
            state.addRulesStatus = 'idle'
            state.addRulesError = null
        },
        resetSnapshotsStatus: (state) => {
            state.snapshotsStatus = 'idle'
            state.snapshotsError = null
        },
        resetRevertShareStatus: (state) => {
            state.revertShareStatus = 'idle'
            state.revertShareError = null
            state.revertShareItems = []
        },
        resetExtendShareStatus: (state) => {
            state.extendShareStatus = 'idle'
            state.extendShareError = null
            state.extendShareItems = null
        },
        resetCreateSnapshotStatus: (state) => {
            state.createSnapshotStatus = 'idle'
            state.createSnapshotError = null
            state.createSnapshotItems = null
        },
        resetUpdateMetadataStatus: (state) => {
            state.updateMetadataStatus = 'idle'
            state.updateMetadataError = null
            state.updateMetadataItems = null
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Share Rules
            .addCase(fetchShareRules.pending, (state) => {
                state.rulesStatus = 'loading';
            })
            .addCase(fetchShareRules.fulfilled, (state, action) => {
                state.rulesStatus = 'succeeded';
                state.rulesItems = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchShareRules.rejected, (state, action) => {
                state.rulesStatus = 'failed';
                state.rulesError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })
            // Delete Single Rule
            .addCase(deleteRule.pending, (state) => {
                state.deleteRuleStatus = 'loading';
            })
            .addCase(deleteRule.fulfilled, (state) => {
                state.deleteRuleStatus = 'succeeded';
            })
            .addCase(deleteRule.rejected, (state, action) => {
                state.deleteRuleStatus = 'failed';
                state.deleteRuleError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })
            // Delete Multiple Rules
            .addCase(deleteRulesBulk.pending, (state) => {
                state.deleteRulesBulkStatus = 'loading';
            })
            .addCase(deleteRulesBulk.fulfilled, (state) => {
                state.deleteRulesBulkStatus = 'succeeded';
            })
            .addCase(deleteRulesBulk.rejected, (state, action) => {
                state.deleteRulesBulkStatus = 'failed';
                state.deleteRulesBulkError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })
            // Add Rules
            .addCase(addRules.pending, (state) => {
                state.addRulesStatus = 'loading';
            })
            .addCase(addRules.fulfilled, (state, action) => {
                state.addRulesStatus = 'succeeded';
                state.addRulesItems = action.payload;
            })
            .addCase(addRules.rejected, (state, action) => {
                state.addRulesStatus = 'failed';
                state.addRulesItems = action.payload as any
                state.addRulesError = (action.payload) as any;
            })
            // Fetch Share Snapshots
            .addCase(fetchShareRevertSnapshotList.pending, (state) => {
                state.snapshotsStatus = 'loading';
            })
            .addCase(fetchShareRevertSnapshotList.fulfilled, (state, action) => {
                state.snapshotsStatus = 'succeeded';
                state.snapshotsItems = action.payload;
            })
            .addCase(fetchShareRevertSnapshotList.rejected, (state, action) => {
                state.snapshotsStatus = 'failed';
                state.snapshotsError = (action.payload || action.error.message) as any;
            })
            // Revert Share
            .addCase(revertShare.pending, (state) => {
                state.revertShareStatus = 'loading';
            })
            .addCase(revertShare.fulfilled, (state, action) => {
                state.revertShareStatus = 'succeeded';
                state.revertShareItems = action.payload;
            })
            .addCase(revertShare.rejected, (state, action) => {
                state.revertShareStatus = 'failed';
                state.revertShareItems = action.payload as any
                state.revertShareError = (action.payload) as any;
            })
            // Extend Share
            .addCase(extendShare.pending, (state) => {
                state.extendShareStatus = 'loading';
            })
            .addCase(extendShare.fulfilled, (state, action) => {
                state.extendShareStatus = 'succeeded';
                state.extendShareItems = action.payload;
            })
            .addCase(extendShare.rejected, (state, action) => {
                state.extendShareStatus = 'failed';
                state.extendShareItems = action.payload as any
                state.extendShareError = (action.payload) as any;
            })
            // Create Share Snapshot
            .addCase(createShareSnapshot.pending, (state) => {
                state.createSnapshotStatus = 'loading';
            })
            .addCase(createShareSnapshot.fulfilled, (state, action) => {
                state.createSnapshotStatus = 'succeeded';
                state.createSnapshotItems = action.payload;
            })
            .addCase(createShareSnapshot.rejected, (state, action) => {
                state.createSnapshotStatus = 'failed';
                state.createSnapshotItems = action.payload as any
                state.createSnapshotError = (action.payload) as any;
            })
            // Update Share Metadata
            .addCase(updateShareMetadata.pending, (state) => {
                state.updateMetadataStatus = 'loading';
            })
            .addCase(updateShareMetadata.fulfilled, (state, action) => {
                state.updateMetadataStatus = 'succeeded';
                state.updateMetadataItems = action.payload;
            })
            .addCase(updateShareMetadata.rejected, (state, action) => {
                state.updateMetadataStatus = 'failed';
                state.updateMetadataItems = action.payload as any
                state.updateMetadataError = (action.payload) as any;
            })
    }
});

export const {
    resetRulesStatus, resetDeleteRulesStatus, resetAddRulesStatus, resetSnapshotsStatus, resetRevertShareStatus, resetExtendShareStatus, resetCreateSnapshotStatus, resetUpdateMetadataStatus
} = sharesActionSlice.actions;

export default sharesActionSlice.reducer;