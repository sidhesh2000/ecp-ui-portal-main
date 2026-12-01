import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Types
interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

interface ValidationError {
  loc: (string | number)[];
  msg: string;
  type: string;
}

interface ErrorResponse {
  detail: ValidationError[];
}

interface ResetPasswordState {
  isLoading: boolean;
  successMessage: string | null;
  error: string | null;
  validationErrors: ValidationError[];
}

// Initial state
const initialState: ResetPasswordState = {
  isLoading: false,
  successMessage: null,
  error: null,
  validationErrors: []
};

// Async thunk for change password API
export const changePassword = createAsyncThunk(
  'resetPassword/changePassword',
  async (passwordData: ChangePasswordRequest, { rejectWithValue }) => {
    try {
      const response = await api.post('/identity/change-password', passwordData, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      const errorData = error.response?.data;
      
      // Handle the API error response structure properly
      if (errorData?.detail) {
        // Return the full error response with detail array
        return rejectWithValue(errorData);
      }
      
      if (errorData?.error?.details) {
        return rejectWithValue(errorData.error.details);
      }
      
      if (errorData?.status?.message) {
        return rejectWithValue({
          detail: [{ loc: ['general'], msg: errorData.status.message, type: 'api_error' }]
        });
      }
      
      // Fallback error structure
      return rejectWithValue({
        detail: [{ 
          loc: ['general'], 
          msg: error.message || errorData || 'Failed to change password', 
          type: 'network_error' 
        }]
      });
    }
  }
);

// Slice
const resetPasswordSlice = createSlice({
  name: 'resetPassword',
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.successMessage = null;
      state.error = null;
      state.validationErrors = [];
    },
    clearError: (state) => {
      state.error = null;
      state.validationErrors = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(changePassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
        state.validationErrors = [];
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = action.payload?.status?.message || action.payload || 'Password changed successfully';
        state.error = null;
        state.validationErrors = [];
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.isLoading = false;
        state.successMessage = null;
        
        const errorPayload = action.payload as ErrorResponse;
        if (errorPayload?.detail && Array.isArray(errorPayload.detail)) {
          state.validationErrors = errorPayload.detail;
          // Set general error message from first validation error
          state.error = errorPayload.detail[0]?.msg || 'Password change failed';
        } else {
          // Handle string errors or other formats
          state.error = typeof action.payload === 'string' ? action.payload : 'An unexpected error occurred';
          state.validationErrors = [];
        }
      });
  }
});

export const { clearMessages, clearError } = resetPasswordSlice.actions;
export default resetPasswordSlice.reducer;

// Selectors
export const selectResetPasswordState = (state: any) => state.resetPasswordReducer;
export const selectIsLoading = (state: any) => state.resetPasswordReducer?.isLoading || false;
export const selectSuccessMessage = (state: any) => state.resetPasswordReducer?.successMessage || null;
export const selectError = (state: any) => state.resetPasswordReducer?.error || null;
export const selectValidationErrors = (state: any) => state.resetPasswordReducer?.validationErrors || [];