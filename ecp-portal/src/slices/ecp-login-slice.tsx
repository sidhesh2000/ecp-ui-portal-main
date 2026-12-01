import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// ENABLE_ADMIN_FEATURE set in .env file
const enableAdminFeature = (window as any).appConfig?.ENABLE_ADMIN_FEATURE === "true" ||
    (!(window as any).appConfig?.ENABLE_ADMIN_FEATURE && (process.env as any)?.ENABLE_ADMIN_FEATURE === true);

export const fetchUserDetails = createAsyncThunk(
    'user/doLogin', // Action type prefix
    async (userDetails: any) => {
        try {
            const response = await api.post('/auth/login', userDetails, {
                headers: { 'Content-Type': 'application/json;charset=utf-8' }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            //  return rejectWithValue(error?.response?.data?.errorInfo?.errorMessage);
            return error?.response;
        }
    }
);

const ecpLoginSlice = createSlice({
    name: "userDetails",
    initialState: {
        items: [],
        status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
        error: null,
    },
    reducers: {
        setUserInfoFromLS: (state, action) => {
            state.items = action.payload
            state.status = action.payload?.token ? 'succeeded' : 'idle' //action?.payload?.status
        },
        resetUserInfo: (state) => {
            state.items = []
            state.status = 'idle'
        },
        //     updateSelectedProject: (state, action) => {
        //   if (state.items && typeof state.items === "object") {
        //     (state.items as any).selected_project = action.payload;
        //     // Also update localStorage to persist the change
        //     const currentAuthData = localStorage.getItem("userAuthData");
        //     if (currentAuthData) {
        //       try {
        //         const authData = JSON.parse(currentAuthData);
        //         authData.selected_project = action.payload;
        //         localStorage.setItem("userAuthData", JSON.stringify(authData));
        //       } catch (error) {
        //         console.error(
        //           "Error updating localStorage with new selected project:",
        //           error
        //         );
        //       }
        //     }
        //   }
        // },
        updateSelectedProject: (state, action) => {
            // Ensure items is a plain object, not array
            if (!state.items || Array.isArray(state.items)) {
                return;
            }

            //  Update redux state immutably
            state.items = {
                ...state.items as any,
                selected_project: action.payload,
            };

            //  Persist to localStorage
            const currentAuthData = localStorage.getItem("userAuthData");
            if (currentAuthData) {
                try {
                    const authData = JSON.parse(currentAuthData);
                    localStorage.setItem(
                        "userAuthData",
                        JSON.stringify({
                            ...authData,
                            selected_project: action.payload,
                            isAdmin: enableAdminFeature,
                        })
                    );
                } catch (error) {
                    console.error(
                        "Error updating localStorage with new selected project:",
                        error
                    );
                }
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchUserDetails.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchUserDetails.fulfilled, (state, action) => {
                if (action?.payload?.data?.[0]) {
                    state.status = 'succeeded';
                    state.items = action.payload.data?.[0];
                    const userData = { ...action.payload.data?.[0], isAdmin: enableAdminFeature };
                    localStorage.setItem('userAuthData', JSON.stringify(userData));
                } else {
                    state.status = 'succeeded'; //failed
                    state.items = action?.payload?.data;
                }
            })
            .addCase(fetchUserDetails.rejected, (state, action) => {
                state.status = 'failed';
                state.items = action.payload as any
                state.error = (action.payload) as any; // Use custom payload or default error message
            });
    }
});

export const {
    setUserInfoFromLS,
    resetUserInfo,
    updateSelectedProject
} = ecpLoginSlice.actions;
export default ecpLoginSlice.reducer;