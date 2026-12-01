import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface FetchObjectsParams {
    containerName: string;
    path?: string;
}

export const fetchContainerObjects = createAsyncThunk(
    'storage/ContainerObjects',
    // @ts-ignore
    async (params: FetchObjectsParams, { rejectWithValue }) => {
        try {
            const { containerName, path } = params;
            const url = path
                ? `/cinder/containers/${containerName}?path=${encodeURIComponent(path)}`
                : `/cinder/containers/${containerName}`;



            const response = await api.get(url, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            });


            return response.data;
        } catch (error: any) {

            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

const containerObjectsSlice = createSlice({
    name: "containerObjects",
    initialState: {
        items: [],
        containerInfo: null as any,
        currentPath: '',
        status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
        error: null as any,
    },
    reducers: {
        // @ts-ignore
        resetContainerObjects: (state) => {
            state.items = [];
            state.containerInfo = null;
            state.currentPath = '';
            state.status = 'idle';
            state.error = null;
        },
        // @ts-ignore
        setCurrentPath: (state, action) => {
            state.currentPath = action.payload;
        }
    },
    // @ts-ignore
    extraReducers: (builder) => {
        builder
            // @ts-ignore
            .addCase(fetchContainerObjects.pending, (state) => {
                state.status = 'loading';
            })
            // @ts-ignore
            .addCase(fetchContainerObjects.fulfilled, (state, action) => {

                state.status = 'succeeded';

                // Check different possible response structures
                let objects = [];
                let containerInfo = null;

                if (action.payload?.data?.objects) {
                    // Structure: { data: { objects: [...], ...otherInfo } }

                    objects = action.payload.data.objects;
                    containerInfo = action.payload.data;

                } else if (action.payload?.objects) {
                    // Structure: { objects: [...], ...otherInfo }

                    objects = action.payload.objects;
                    containerInfo = action.payload;
                } else if (Array.isArray(action.payload)) {
                    // Structure: [object1, object2, ...]

                    objects = action.payload;
                    containerInfo = { objects: action.payload };
                } else {

                }

                state.items = objects;
                state.containerInfo = containerInfo;

                // Don't override currentPath from API response - keep the one we set
                // state.currentPath = action.payload?.data?.cursor?.path || '';
            })
            // @ts-ignore
            .addCase(fetchContainerObjects.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || action.error;
            });
    }
});

export const {
    resetContainerObjects,
    setCurrentPath
} = containerObjectsSlice.actions;
export default containerObjectsSlice.reducer;