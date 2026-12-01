import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface FolderType {
    containerName?: string;
    folder_path?: string
}

export const downloadFolder = createAsyncThunk(
    'storage/Objectstore/container/downloadfolder',
    async (ObjectData: FolderType, { rejectWithValue }) => {
        try {
            const cleanFolderPath =
                ObjectData?.folder_path?.replace(/\/+/g, "/").replace(/^\//, "") || "";

            const response = await api.get(
                `/cinder/containers/${ObjectData?.containerName}/objects/${cleanFolderPath}/download`,
                {
                    responseType: 'blob',
                    headers: {
                        'Content-Type': 'application/json;charset=utf-8',
                        'accept': 'application/octet-stream'
                    }
                });

            // Create download URL and trigger download
            const blob = new Blob([response.data]);
            const url = window.URL.createObjectURL(blob);

            // Extract filename from path or use a default
            const pathParts = ObjectData?.folder_path?.split('/') || [];
            const filename = pathParts[pathParts.length - 1] || 'download';

            // Create temporary link and trigger download
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Clean up the URL
            window.URL.revokeObjectURL(url);

            return {
                status: {
                    message: `Successfully downloaded ${filename}`
                }
            };
        } catch (error: any) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);


const ObjectStoreDownloadFolderSlice = createSlice({
    name: "ObjectStore/copyfolder",
    initialState: {
        items: null as null | { status: { message: string } },
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetDownloadFolder: (state) => {
            state.items = null
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(downloadFolder.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(downloadFolder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(downloadFolder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetDownloadFolder
} = ObjectStoreDownloadFolderSlice.actions;
export default ObjectStoreDownloadFolderSlice.reducer;