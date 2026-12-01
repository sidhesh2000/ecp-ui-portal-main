import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface FolderType {
    containerName?: string;
    folderPath: string;
    file: File,
}

export const EditFolder = createAsyncThunk(
    'storage/Objectstore/container/editfolder',
    async (obj: FolderType, { rejectWithValue }) => {
        console.log('folderpath for edit:', obj.folderPath)

        try {

            const formData = new FormData();
            formData.append("file", obj.file)
            const response = await api.post(`cinder/containers/${obj.containerName}/objects/${obj.folderPath}/edit`, formData, {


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


const ObjectStoreEditFolderSlice = createSlice({
    name: "ObjectStore/editfolder",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetEditFolder: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(EditFolder.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(EditFolder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(EditFolder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetEditFolder
} = ObjectStoreEditFolderSlice.actions;
export default ObjectStoreEditFolderSlice.reducer;