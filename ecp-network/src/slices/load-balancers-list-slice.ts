import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}
export const fetchLoadBalancersList = createAsyncThunk(
  'network/LoadBalancersList', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/neutron/loadbalancers', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error?.response?.data);
    }
  }
);

const loadBalancersListSlice = createSlice({
  name: "loadBalancersList",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0
  },
  reducers: {
    resetLoadBalancersList: (state) => {
      state.items = []
      state.status = 'idle'
    },
    resetDetailsTab: (state) => {
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLoadBalancersList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchLoadBalancersList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchLoadBalancersList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetLoadBalancersList,
  resetDetailsTab,
  setSliceMainTab
} = loadBalancersListSlice.actions;
export default loadBalancersListSlice.reducer;

