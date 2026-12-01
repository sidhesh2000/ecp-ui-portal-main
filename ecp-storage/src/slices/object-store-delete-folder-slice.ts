import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface FolderType {
    containerName?: string;
    folder_name: string
}

export const deleteFolder = createAsyncThunk(
    'storage/Objectstore/container/deletefolder',
    async (deleteObjectData: FolderType, { rejectWithValue }) => {
        console.log(deleteObjectData, 'inslice dltobj')
        try {
            const response = await api.delete(`cinder/containers/${deleteObjectData.containerName}/objects${deleteObjectData?.folder_name}`, {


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


const ObjectStoreDeleteFolderSlice = createSlice({
    name: "ObjectStore/deletefolder",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetDeleteFolder: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(deleteFolder.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(deleteFolder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(deleteFolder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetDeleteFolder
} = ObjectStoreDeleteFolderSlice.actions;
export default ObjectStoreDeleteFolderSlice.reducer;