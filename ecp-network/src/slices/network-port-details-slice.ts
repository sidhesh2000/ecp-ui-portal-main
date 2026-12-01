import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
    PortId: string
}
export const fetchPortDetails = createAsyncThunk(
    'network/PortDetails', // Action type prefix
    async (dataItem: dataItemType, { rejectWithValue }) => {
        try {
            const response = await api.get('/neutron/ports/' + dataItem?.PortId + '/detail', {
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

const NetworkPortDetails = createSlice({
    name: "networkPortDetails",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetNetworkPortDetail: (state) => {
            state.items = []
            state.status = 'idle'
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPortDetails.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchPortDetails.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchPortDetails.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
            });
    }
});


export const {
    resetNetworkPortDetail
} = NetworkPortDetails.actions
export default NetworkPortDetails.reducer;