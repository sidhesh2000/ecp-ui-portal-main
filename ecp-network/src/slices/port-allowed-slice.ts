import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface AllowedAddressPairType {
    ip_address_or_cidr: string;
    mac_address: string;
    port_id?: string;
}

interface DataItemType {
    portId?: string;
    addressPairId?: string | Array<string>;
    port_id?: string;
    ip_address?: string;
    mac_address?: string;
    pairs?: Array<{
        ip_address: string;
        mac_address: string;
    }>;
}

interface PortAllowedState {
    createdItems: any | null;
    createStatus: "idle" | "loading" | "succeeded" | "failed";
    createError: string | null;
    deletedItems: any | null;
    deleteStatus: "idle" | "loading" | "succeeded" | "failed";
    deleteError: string | null;
    deletedItemsBulk: any | null;
    deleteStatusBulk: "idle" | "loading" | "succeeded" | "failed";
    deleteErrorBulk: string | null;
}

// Initial State
const initialState: PortAllowedState = {
    createdItems: null,
    createStatus: "idle",
    createError: null,
    deletedItems: null,
    deleteStatus: "idle",
    deleteError: null,
    deletedItemsBulk: null,
    deleteStatusBulk: "idle",
    deleteErrorBulk: null,
};

export const createAllowedAddressPair = createAsyncThunk(
    'port/CreateAllowedAddressPair',
    async (allowedAddressData: AllowedAddressPairType, { rejectWithValue }) => {
        try {
            const response = await api.post('/neutron/port/allowed_address_pair', allowedAddressData, {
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

export const deleteAllowedAddressPair = createAsyncThunk(
    'port/DeleteAllowedAddressPair',
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try {
            const response = await api.post(`/neutron/port/allowed_address_pair/delete`, dataItemType, {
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

export const deleteAllowedAddressPairBulk = createAsyncThunk(
    'port/DeleteAllowedAddressPairBulk',
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try {
            const response = await api.post('/neutron/port/allowed_address_pair/bulk_delete', dataItemType, {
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

const portAllowedSlice = createSlice({
    name: 'portAllowed',
    initialState,
    reducers: {
        resetPortAllowed: (state) => {
            state.createdItems = null;
            state.createError = null;
            state.createStatus = 'idle';
            state.deletedItems = null;
            state.deleteError = null;
            state.deleteStatus = 'idle';
            state.deletedItemsBulk = null;
            state.deleteErrorBulk = null;
            state.deleteStatusBulk = 'idle';
        },
        resetCreateStatus: (state) => {
            state.createStatus = 'idle';
            state.createError = null;
        },
        resetDeleteStatus: (state) => {
            state.deleteStatus = 'idle';
            state.deleteError = null;
            state.deleteErrorBulk = null;
            state.deleteStatusBulk = 'idle';
        },
    },
    extraReducers: (builder) => {
        builder
            // Create allowed address pair
            .addCase(createAllowedAddressPair.pending, (state) => {
                state.createStatus = 'loading';
            })
            .addCase(createAllowedAddressPair.fulfilled, (state, action) => {
                state.createStatus = 'succeeded';
                state.createdItems = action.payload;
            })
            .addCase(createAllowedAddressPair.rejected, (state, action) => {
                state.createStatus = 'failed';
                state.createdItems = action.payload as any
                state.createError = (action.payload) as any;
                // state.createError = (action.payload || action.error.message) as any;
            })
            // Delete allowed address pair
            .addCase(deleteAllowedAddressPair.pending, (state) => {
                state.deleteStatus = 'loading';
            })
            .addCase(deleteAllowedAddressPair.fulfilled, (state, action) => {
                state.deleteStatus = 'succeeded';
                state.deletedItems = action.payload;
            })
            .addCase(deleteAllowedAddressPair.rejected, (state, action) => {
                state.deleteStatus = 'failed';
                state.deleteError = (action.payload || action.error.message) as any;
            })
            // Bulk delete allowed address pairs
            .addCase(deleteAllowedAddressPairBulk.pending, (state) => {
                state.deleteStatusBulk = 'loading';
            })
            .addCase(deleteAllowedAddressPairBulk.fulfilled, (state, action) => {
                state.deleteStatusBulk = 'succeeded';
                state.deletedItemsBulk = action.payload;
            })
            .addCase(deleteAllowedAddressPairBulk.rejected, (state, action) => {
                state.deleteStatusBulk = 'failed';
                state.deleteErrorBulk = (action.payload || action.error.message) as any;
            });
    }
});

export const {
    resetPortAllowed,
    resetCreateStatus,
    resetDeleteStatus
} = portAllowedSlice.actions;

export default portAllowedSlice.reducer;