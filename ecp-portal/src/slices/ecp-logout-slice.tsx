import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Helper function to redirect to login - used in all logout scenarios
const redirectToLogin = () => {
    if (typeof window !== 'undefined') {
        window.location.href = '/';
        localStorage.clear();
    }
};

export const logoutUserAction = createAsyncThunk(
    'user/doLogout', // Action type prefix
    async () => {
        try {
            const response = await api.post('/auth/logout', {}, {
                headers: {
                    'accept': "application/json"
                }
            })
            return response;

        } catch (error: any) {
            // Even if API fails, redirect to login - login page handles cleanup
            redirectToLogin();
            throw error; // Re-throw to trigger rejected case
        }
    }
);

const ecpLogoutSlice = createSlice({
    name: "logoutUserDetails",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        resetLogoutData: (state) => {
            // Reset logout state and redirect to login
            state.items = [];
            state.status = 'idle';
            state.error = null;
            
            // Redirect to login - login page handles all cleanup
            redirectToLogin();
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(logoutUserAction.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(logoutUserAction.fulfilled, (state) => {
                state.status = 'succeeded';
                redirectToLogin();
            })
            .addCase(logoutUserAction.rejected, (state, action) => {
                state.status = 'failed';
                state.error = (action.payload || action.error.message) as any;
                
                // Redirect even if logout API fails - login page handles all cleanup
                redirectToLogin();
            });
    }
});
export const {
    resetLogoutData
} = ecpLogoutSlice.actions;
export default ecpLogoutSlice.reducer;