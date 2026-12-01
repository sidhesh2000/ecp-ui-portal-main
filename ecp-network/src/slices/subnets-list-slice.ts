import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  networkId?: string,
}

interface SubnetsState {
  items: any | null;
  subnetsDetails: any | null; // Add subnetsDetails to store the detailed response
  status: "idle" | "loading" | "succeeded" | "failed";
  subnetsDetailsStatus: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

// Initial State
const initialState: SubnetsState = {
  items: null,
  subnetsDetails: null,
  status: "idle",
  subnetsDetailsStatus: "idle",
  error: null
}

export const fetchSubnetsList = createAsyncThunk(
  'network/SubnetsList', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/neutron/subnets/' + dataItemType?.networkId, {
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

// To get Subnets details by ID
export const fetchSubnetsDetails = createAsyncThunk(
  "image/SubnetsDetails",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`neutron/subnets/${id}/detail`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Image details")
    }
  }
);

const subnetsListSlice = createSlice({
  name: "subnetsList",
  initialState: initialState,
  reducers: {
    resetSubnetsList: (state) => {
      state.items = []
      state.error = null,
        state.status = 'idle'
      state.subnetsDetailsStatus = 'idle',
        state.subnetsDetails = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubnetsList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchSubnetsList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSubnetsList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      // Fetch Details
      .addCase(fetchSubnetsDetails.pending, (state) => {
        state.subnetsDetailsStatus = "loading";
      })
      .addCase(fetchSubnetsDetails.fulfilled, (state, action) => {
        state.subnetsDetailsStatus = "succeeded";
        state.subnetsDetails = action.payload; // Store the details response
      })
      .addCase(fetchSubnetsDetails.rejected, (state, action) => {
        state.subnetsDetailsStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })


  }
});

export const {
  resetSubnetsList
} = subnetsListSlice.actions;
export default subnetsListSlice.reducer;