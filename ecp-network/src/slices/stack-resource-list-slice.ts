import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
    stackId: string
}
export const fetchStackResourceList = createAsyncThunk(
    'orchestration/stackResourceList', // Action type prefix
    async (dataItem: dataItemType, { rejectWithValue }) => {
        try {
            const response = await api.get(`/orchestration/stacks/${dataItem?.stackId}/resources`, {
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

const StackResourceListSlice = createSlice({
    name: "stackResourceList",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetStackResourceList: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchStackResourceList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStackResourceList.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchStackResourceList.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
            });
    }
});

export const {
    resetStackResourceList
} = StackResourceListSlice.actions

export default StackResourceListSlice.reducer;