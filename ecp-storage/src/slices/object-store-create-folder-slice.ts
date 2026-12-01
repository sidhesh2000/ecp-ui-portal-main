import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface FolderType {
    containerName?: string;
    newFolderNameWithPath?: {
        folder_name: string
    };



}

export const createFolder = createAsyncThunk(
    'storage/Objectstore/container/createfolder',
    async (newObjectData: FolderType, { rejectWithValue }) => {
        try {
            const response = await api.post(`cinder/containers/${newObjectData.containerName}/folders`, newObjectData?.newFolderNameWithPath, {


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


const ObjectStoreCreateFolderSlice = createSlice({
    name: "ObjectStore/folder",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetCreateFolder: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(createFolder.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(createFolder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(createFolder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetCreateFolder
} = ObjectStoreCreateFolderSlice.actions;
export default ObjectStoreCreateFolderSlice.reducer;