import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from 'ecp-store/api';

// Define the initial state interface
interface ComputeGraphSummaryState {
    items: any;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}

// Define the initial state
const initialState: ComputeGraphSummaryState = {
    items: null,
    status: 'idle',
    error: null,
};

interface DataItemType {
    refresh?: boolean;
}

// Async thunk for fetching compute graph summary
export const fetchComputeGraphSummary = createAsyncThunk(
    'compute/fetchGraphSummary',
    async (dataItemType: DataItemType = { refresh: false }, { rejectWithValue }) => {
        try {
            const response = await api.get('/nova/compute_summary', {
                params: dataItemType,
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    accept: 'application/json;charset=utf-8'
                }
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || error.message);
        }
    }
);

// Create the slice
const computeGraphSummarySlice = createSlice({
    name: 'computeGraphSummary',
    initialState,
    reducers: {
        resetComputeGraphSummary: (state) => {
            state.items = null;
            state.status = 'idle';
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchComputeGraphSummary.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchComputeGraphSummary.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
                state.error = null;
            })
            .addCase(fetchComputeGraphSummary.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            });
    },
});

export const { resetComputeGraphSummary } = computeGraphSummarySlice.actions;
export default computeGraphSummarySlice.reducer;