import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface ContainerType {
    container_name?: string,
    storage_policy?: string;
    public_access?: boolean

}

export const createcontainer = createAsyncThunk(
    'storage/Objectstore/createcontainer',
    async (newObjectData: ContainerType, { rejectWithValue }) => {
        try {
            const response = await api.post('/cinder/container/create_container?refresh=false', newObjectData, {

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

const ObjectStoreSlice = createSlice({
    name: "ObjectStore",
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
            .addCase(createcontainer.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(createcontainer.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(createcontainer.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetObjectStoreList,
    resetStatus
} = ObjectStoreSlice.actions;
export default ObjectStoreSlice.reducer;