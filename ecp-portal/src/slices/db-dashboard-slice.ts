import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
    page?: number;
    per_page?: number;
    sort?: string;
    refresh?: boolean;
}

export const fetchDbDashboardSummary = createAsyncThunk(
    'portal/dbDashboard/dashboardSummary', // Action type prefix
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get('/trove/quotas',
                { params: dataItemType }, {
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

const initialState = {
    dashboardSummary: {},
    dashboardSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    dashboardSummaryError: null,
};

const dbDashboardSlice = createSlice({
    name: "DbDashboardInfo",
    initialState,
    reducers: {
        resetAllState: (state) => {
            state.dashboardSummary = initialState.dashboardSummary;
            state.dashboardSummaryStatus = initialState.dashboardSummaryStatus;
            state.dashboardSummaryError = initialState.dashboardSummaryError;
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch dashboard summary
            .addCase(fetchDbDashboardSummary.pending, (state) => {
                state.dashboardSummaryStatus = 'loading';
            })
            .addCase(fetchDbDashboardSummary.fulfilled, (state, action) => {
                state.dashboardSummaryStatus = 'succeeded';
                state.dashboardSummary = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchDbDashboardSummary.rejected, (state, action) => {
                state.dashboardSummaryStatus = 'failed';
                state.dashboardSummaryError = (action.payload || action.error.message) as any;
            })
    }
});

export const { resetAllState } = dbDashboardSlice.actions;

export default dbDashboardSlice.reducer;