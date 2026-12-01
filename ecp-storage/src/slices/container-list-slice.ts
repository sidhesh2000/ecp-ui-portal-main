import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
    page?: number,
    per_page?: number;
    sort?: string
}

export const fetchContainersList = createAsyncThunk(
    'storage/ContainersList',
    // @ts-ignore
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try {
            const response = await api.get('/cinder/containers', {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);



const containersListSlice = createSlice({
    name: "containersList",
    initialState: {
        items: [],
        status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        error: null as any,
        summaryItems: [],
        summaryStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        summaryError: null as any,
    },
    reducers: {
        resetContainersList: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchContainersList.pending, (state) => {
                state.status = 'loading';
            })

            .addCase(fetchContainersList.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })

            .addCase(fetchContainersList.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || action.error;
            })
    }
});

export const {
    resetContainersList
} = containersListSlice.actions;
export default containersListSlice.reducer;


