import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "ecp-store/api";

// Define types for the slice
export interface InstanceActionState {
    menuStatus: "idle" | "loading" | "succeeded" | "failed";
    menuError: string | null;
    menuItems: any[];
    selectedInstanceId: string | null;
    executeStatus: "idle" | "loading" | "succeeded" | "failed";
    executeError: string | null;
    executeItem: any;
    bulkExecuteStatus: "idle" | "loading" | "succeeded" | "failed";
    bulkExecuteError: string | null;
    bulkExecuteItem: any;
}

// Initial state
const initialState: InstanceActionState = {
    menuStatus: "idle",
    menuError: null,
    menuItems: [],
    selectedInstanceId: null,
    executeStatus: "idle",
    executeError: null,
    executeItem: null,
    bulkExecuteStatus: "idle",
    bulkExecuteError: null,
    bulkExecuteItem: null,
};

// Async thunk for fetching instance actions menu
export const fetchInstanceActionsMenu = createAsyncThunk(
    "instanceAction/fetchActionsMenu",
    async (serverId: string, { rejectWithValue }) => {
        try {
            const response = await api.get(`/nova/servers/${serverId}/actions/menu`)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Async thunk for executing instance actions
export const executeInstanceAction = createAsyncThunk(
    'instanceAction/executeAction', // Action type prefix
    async ({ serverId, actionData }: { serverId: string; actionData?: any }, { rejectWithValue }) => {
        try {
            const response = await api.post(`nova/servers/${serverId}/actions`, actionData)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Async thunk for executing bulk instance actions
export const executeInstanceBulkAction = createAsyncThunk(
    'instanceAction/executeBulkAction', // Action type prefix
    async ({ actionData }: { actionData: any }, { rejectWithValue }) => {
        try {
            const response = await api.post(`nova/servers/actions/bulk`, actionData)
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error?.response?.data);
        }
    }
);

// Create the slice
const instanceActionSlice = createSlice({
    name: "instanceAction",
    initialState,
    reducers: {
        resetInstanceAction: (state) => {
            state.menuStatus = "idle";
            state.menuError = null;
            state.menuItems = [];
            state.selectedInstanceId = null;
            state.executeStatus = "idle";
            state.executeError = null;
            state.executeItem = null;
            state.bulkExecuteStatus = "idle";
            state.bulkExecuteError = null;
            state.bulkExecuteItem = null;
        },
        setSelectedInstanceId: (state, action) => {
            state.selectedInstanceId = action.payload;
        },
        clearError: (state) => {
            state.menuError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch actions menu cases
            .addCase(fetchInstanceActionsMenu.pending, (state) => {
                state.menuStatus = "loading";
                state.menuError = null;
            })
            .addCase(fetchInstanceActionsMenu.fulfilled, (state, action) => {
                state.menuStatus = "succeeded";
                state.menuItems = action.payload;
                state.menuError = null;
            })
            .addCase(fetchInstanceActionsMenu.rejected, (state, action) => {
                state.menuStatus = "failed";
                state.menuError = action.payload as string;
            })
            // Execute instance action cases
            .addCase(executeInstanceAction.pending, (state) => {
                state.executeStatus = "loading";
                state.executeError = null;
            })
            .addCase(executeInstanceAction.fulfilled, (state, action) => {
                state.executeStatus = "succeeded";
                state.executeItem = action.payload;
                state.executeError = null;
            })
            .addCase(executeInstanceAction.rejected, (state, action) => {
                state.executeStatus = "failed";
                state.executeError = action.payload as string;
            })
            // Execute bulk instance action cases
            .addCase(executeInstanceBulkAction.pending, (state) => {
                state.bulkExecuteStatus = "loading";
                state.bulkExecuteError = null;
            })
            .addCase(executeInstanceBulkAction.fulfilled, (state, action) => {
                state.bulkExecuteStatus = "succeeded";
                state.bulkExecuteItem = action.payload;
                state.bulkExecuteError = null;
            })
            .addCase(executeInstanceBulkAction.rejected, (state, action) => {
                state.bulkExecuteStatus = "failed";
                state.bulkExecuteError = action.payload as string;
            })
    },
});

// Export actions
export const { resetInstanceAction, setSelectedInstanceId, clearError } = instanceActionSlice.actions;

// Export reducer
export default instanceActionSlice.reducer;