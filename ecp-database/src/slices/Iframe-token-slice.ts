import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface GenerateTokenPayload {
  org_name: string;
}

interface TokenState {
  items: {
    token: string;
    token_validity: string;
  };
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: null | string;
}

export const fetchGenerateToken = createAsyncThunk(
  'iframe/generateToken',
  async (dataItem: GenerateTokenPayload, { rejectWithValue }) => {
     try {
      const response = await api.post('/auth/generate-grafana-token', { org_name: dataItem.org_name }, {
        headers: { 'Content-Type': 'application/json;charset=utf-8' }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message || 'Failed to generate token');
    }
  }
);

const iframeTokenSlice = createSlice({
  name: "iframeToken",
  initialState: {
    items: {
      token: '',
      token_validity: '',
    },
    status: 'idle',
    error: null,
  } as TokenState,
  reducers: {
    resetTokenState: (state) => {
      state.items = {
        token: '',
        token_validity: '',
      };
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGenerateToken.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchGenerateToken.fulfilled, (state, action) => {
        state.status = 'succeeded';
         const tokenData = action.payload.data && action.payload.data[0] ? action.payload.data[0] : action.payload;
        const token = tokenData.token || '';
        // Calculate token validity as current time + 55 minutes
        const currentTime = new Date();
        const validityTime = new Date(currentTime.getTime() + 55 * 60 * 1000); // Add 55 minutes in milliseconds
        
        state.items = {
          token: token,
          token_validity: validityTime.toISOString(), // Store as ISO string
        };
      })
      .addCase(fetchGenerateToken.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || action.error.message || 'Unknown error';
      });
  }
});

export const { resetTokenState } = iframeTokenSlice.actions;

export default iframeTokenSlice.reducer;
