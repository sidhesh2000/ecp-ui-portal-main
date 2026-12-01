import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
    stackId: string
}
export const fetchStackTemplate = createAsyncThunk(
    'orchestration/stackTemplate', // Action type prefix
    async (dataItem: dataItemType, { rejectWithValue }) => {
        try {
            const response = await api.get(`/orchestration/stacks/${dataItem?.stackId}/template`, {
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

const stackTemplateSlice = createSlice({
    name: "stackTemplate",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetStackTemplate: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchStackTemplate.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchStackTemplate.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchStackTemplate.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
            });
    }
});

export const {
    resetStackTemplate
} = stackTemplateSlice.actions;
export default stackTemplateSlice.reducer;