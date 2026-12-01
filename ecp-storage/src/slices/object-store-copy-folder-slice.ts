import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface FolderType {
    containerName: string,
    folderPath: string,
    dst_container: string;
    dst_name?: string;



}

export const CopyFolder = createAsyncThunk(
    'storage/Objectstore/container/copyfolder',
    async (obj: FolderType, { rejectWithValue }) => {

        try {

            const formData = new FormData();
            formData.append("dst_container", obj.dst_container)
            if (obj.dst_name) {
                formData.append("dst_name", obj.dst_name)
            }

            const response = await api.post(`cinder/containers/${obj.containerName}/objects/${obj.folderPath}/copy`, formData, {


                headers: {
                    'Content-Type': 'application/json;',
                    'accept': 'application/json;'
                }
            })
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response.data);
        }
    }
);


const ObjectStoreCopyFolderSlice = createSlice({
    name: "ObjectStore/copyfolder",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetCopyFolder: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(CopyFolder.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(CopyFolder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(CopyFolder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetCopyFolder
} = ObjectStoreCopyFolderSlice.actions;
export default ObjectStoreCopyFolderSlice.reducer;