import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
    page?: number,
    per_page?: number;
    sort?: string,
    refresh?: boolean;
}

interface UsageSummaryParam {
    from: string;
    to: string;
    sort_by?: string;
    sort_dir?: string;
    refresh?: boolean;
}

interface DownloadCSVParam {
    from: string;
    to: string;
}

export const fetchComputeSummary = createAsyncThunk(
    'portal/dashboard/computeSummary', // Action type prefix
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get('/nova/compute_summary', 
                { params: dataItemType }, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

export const fetchVolumeSummary = createAsyncThunk(
    'portal/dashboard/volumeSummary', // Action type prefix
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get('/cinder/volume_summary',
                { params: dataItemType }, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

export const fetchNetworkSummary = createAsyncThunk(
    'portal/dashboard/networkSummary', // Action type prefix
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get('/neutron/network/summary',
                { params: dataItemType }, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

export const fetchObjectStoreSummary = createAsyncThunk(
    'portal/dashboard/objectStoreSummary', // Action type prefix
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get('/cinder/object_store/summary',
                { params: dataItemType }, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

export const fetchUsageSummary = createAsyncThunk(
    'portal/dashboard/usageSummary', // Action type prefix
    async (params: UsageSummaryParam) => {
        try {
            const response = await api.get(`/usage/summary`, { params }, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return error.response.data;
        }
    }
);

export const downloadCSVSummary = createAsyncThunk(
    'portal/dashboard/downloadSummary', // Action type prefix
    async (params: DownloadCSVParam) => {
        try {
            const response = await api.get(`/usage/download_csv`, { params }, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return error.response.data;
        }
    }
);

const initialState = {
    computeSummary: {},
    computeSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    computeSummaryError: null,
    volumeSummary: {},
    volumeSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeSummaryError: null,
    networkSummary: {},
    networkSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    networkSummaryError: null,
    objectStoreSummary: {},
    objectStoreSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    objectStoreSummaryError: null,
    usageSummary: {},
    usageSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    usageSummaryError: null,
    usageCSVSummary: '',
    usageCSVSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    usageCSVSummaryError: null,
};

const ecpDashboardSlice = createSlice({
    name: "DashboardInfo",
    initialState,
    reducers: {
        resetAllState: (state) => {
            state.computeSummary = initialState.computeSummary;
            state.computeSummaryStatus = initialState.computeSummaryStatus;
            state.computeSummaryError = initialState.computeSummaryError;
            state.volumeSummary = initialState.volumeSummary;
            state.volumeSummaryStatus = initialState.volumeSummaryStatus;
            state.volumeSummaryError = initialState.volumeSummaryError;
            state.networkSummary = initialState.networkSummary;
            state.networkSummaryStatus = initialState.networkSummaryStatus;
            state.networkSummaryError = initialState.networkSummaryError;
            state.objectStoreSummary = initialState.objectStoreSummary;
            state.objectStoreSummaryStatus = initialState.objectStoreSummaryStatus;
            state.objectStoreSummaryError = initialState.objectStoreSummaryError;
            state.usageSummary = initialState.usageSummary;
            state.usageSummaryStatus = initialState.usageSummaryStatus;
            state.usageSummaryError = initialState.usageSummaryError;
            state.usageCSVSummary = initialState.usageCSVSummary;
            state.usageCSVSummaryStatus = initialState.usageCSVSummaryStatus;
            state.usageCSVSummaryError = initialState.usageCSVSummaryError;
        },
        resetUsageCSVSummary: (state) => {
            state.usageCSVSummary = '';
            state.usageCSVSummaryStatus = 'idle';
            state.usageCSVSummaryError = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch compute summary
            .addCase(fetchComputeSummary.pending, (state) => {
                state.computeSummaryStatus = 'loading';
            })
            .addCase(fetchComputeSummary.fulfilled, (state, action) => {
                state.computeSummaryStatus = 'succeeded';
                state.computeSummary = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchComputeSummary.rejected, (state, action) => {
                state.computeSummaryStatus = 'failed';
                state.computeSummaryError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })

            // Fetch volume summary
            .addCase(fetchVolumeSummary.pending, (state) => {
                state.volumeSummaryStatus = 'loading';
            })
            .addCase(fetchVolumeSummary.fulfilled, (state, action) => {
                state.volumeSummaryStatus = 'succeeded';
                state.volumeSummary = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchVolumeSummary.rejected, (state, action) => {
                state.volumeSummaryStatus = 'failed';
                state.volumeSummaryError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })

            // Fetch volume summary
            .addCase(fetchNetworkSummary.pending, (state) => {
                state.networkSummaryStatus = 'loading';
            })
            .addCase(fetchNetworkSummary.fulfilled, (state, action) => {
                state.networkSummaryStatus = 'succeeded';
                state.networkSummary = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchNetworkSummary.rejected, (state, action) => {
                state.networkSummaryStatus = 'failed';
                state.volumeSummaryError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })

            // Fetch volume summary
            .addCase(fetchObjectStoreSummary.pending, (state) => {
                state.objectStoreSummaryStatus = 'loading';
            })
            .addCase(fetchObjectStoreSummary.fulfilled, (state, action) => {
                state.objectStoreSummaryStatus = 'succeeded';
                state.objectStoreSummary = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchObjectStoreSummary.rejected, (state, action) => {
                state.objectStoreSummaryStatus = 'failed';
                state.objectStoreSummaryError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })

            // Fetch volume summary
            .addCase(fetchUsageSummary.pending, (state) => {
                state.usageSummaryStatus = 'loading';
            })
            .addCase(fetchUsageSummary.fulfilled, (state, action) => {
                state.usageSummaryStatus = 'succeeded';
                state.usageSummary = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchUsageSummary.rejected, (state, action) => {
                state.usageSummaryStatus = 'failed';
                state.usageSummaryError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })

            // Fetch volume summary
            .addCase(downloadCSVSummary.pending, (state) => {
                state.usageCSVSummaryStatus = 'loading';
            })
            .addCase(downloadCSVSummary.fulfilled, (state, action) => {
                state.usageCSVSummaryStatus = 'succeeded';
                state.usageCSVSummary = action.payload; // The data returned by the payloadCreator
            })
            .addCase(downloadCSVSummary.rejected, (state, action) => {
                state.usageCSVSummaryStatus = 'failed';
                state.usageSummaryError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })
    }
});

export const { resetAllState, resetUsageCSVSummary } = ecpDashboardSlice.actions;

export default ecpDashboardSlice.reducer;