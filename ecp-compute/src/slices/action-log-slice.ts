import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
    instanceId: string
}

// ---------------------------------------------------------------------------
// Repeat-call guard for fetchActionLogList.

const MIN_GAP_MS = 2000;
const inFlight = new Set<string>();
const lastFinishedAt = new Map<string, number>();

export const fetchActionLogList = createAsyncThunk(
    'compute/actionLogList', // Action type prefix
    async (dataItem: dataItemType, { rejectWithValue }) => {
        try {
            const response = await api.get('/nova/servers/' + dataItem?.instanceId + '/action-log', {
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        } finally {
            inFlight.delete(dataItem.instanceId);
            lastFinishedAt.set(dataItem.instanceId, Date.now());
        }
    },
    {
        condition: (dataItem) => {
            const id = dataItem?.instanceId;
            if (!id) return false;
            const blocked =
                inFlight.has(id) ||
                (Date.now() - (lastFinishedAt.get(id) ?? 0) < MIN_GAP_MS);
            if (blocked) {
                return false;
            }
            inFlight.add(id);
            return true;
        },
    }
);

const computeActionLogListSlice = createSlice({
    name: "computeActionLogList",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetActionLogDetail: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchActionLogList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchActionLogList.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchActionLogList.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
            });
    }
});

export const {
    resetActionLogDetail
} = computeActionLogListSlice.actions

export default computeActionLogListSlice.reducer;