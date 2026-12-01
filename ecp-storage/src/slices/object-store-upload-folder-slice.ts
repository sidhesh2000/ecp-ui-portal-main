import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface FolderType {
    containerName?: string;
    file: File;
    folder: string;
    file_name: string;



}

export const UploadFolder = createAsyncThunk(
    'storage/Objectstore/container/uploadfolder',
    async (obj: FolderType, { rejectWithValue }) => {

        try {

            const formData = new FormData();
            formData.append("file", obj.file)
            formData.append("folder", obj.folder)
            formData.append("file_name", obj.file_name)
            const response = await api.post(`cinder/containers/${obj.containerName}/upload`, formData, {


                headers: {
                    'Content-Type': 'multipart/form-data',
                    'accept': 'application/json;'
                }
            })
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response.data);
        }
    }
);


const ObjectStoreUploadFolderSlice = createSlice({
    name: "ObjectStore/uploadfolder",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetUploadFolder: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(UploadFolder.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(UploadFolder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(UploadFolder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetUploadFolder
} = ObjectStoreUploadFolderSlice.actions;
export default ObjectStoreUploadFolderSlice.reducer;