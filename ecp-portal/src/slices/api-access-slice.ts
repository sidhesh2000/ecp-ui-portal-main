import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

export interface ApiAccessEndpoint {
  service: string;
  type: string;
  endpoint: string;
}

export interface ApiAccessData {
  region: string;
  total: number;
  endpoints: ApiAccessEndpoint[];
}

export interface ApiAccessResponse {
  data: ApiAccessData;
  status: { code: number; message: string };
  error: string | null;
}

export interface ApiAccessTypes {
    items: ApiAccessResponse | null;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}

const initialState: ApiAccessTypes = {
    items: null,
    status: "idle",
    error: null
}

export const fetchApiAccess = createAsyncThunk(
    "identity/apiAccess",
    async (_, {rejectWithValue}) => {
        try{
            const response = await api.get(`/identity/api-access`);
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch API Access List")
        }
    }  
);

const apiAccessSlice = createSlice({
  name: "apiAccess",
  initialState: initialState,
  reducers: {
    resetApiAccess: (state) => {
      state.items = null;
      state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchApiAccess.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchApiAccess.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload; // 👈 only `data`
      })
      .addCase(fetchApiAccess.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error) as string;
      });
  },
});

export const { resetApiAccess } = apiAccessSlice.actions;
export default apiAccessSlice.reducer;