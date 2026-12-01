import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface ContainerType {
    containerName?: string,


}

export const Deletecontainer = createAsyncThunk(
    'storage/Objectstore/deletecontainer',
    async (containerName: ContainerType, { rejectWithValue }) => {
        try {
            const response = await api.delete(`/cinder/containers/${containerName}`, {

                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response.data);
        }
    }
);

const ObjectStoreDeleteSlice = createSlice({
    name: "ObjectStoreDelete",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetObjectStoreList: (state) => {
            state.items = []
            state.status = 'idle'
        },
        resetStatus: (state) => {
            state.status = 'idle'
            state.error = null
             state.items = []
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(Deletecontainer.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(Deletecontainer.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(Deletecontainer.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetObjectStoreList,
    resetStatus
} = ObjectStoreDeleteSlice.actions;
export default ObjectStoreDeleteSlice.reducer;