import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from './shared-axios';

interface DataItemType {
  page?: number,
  per_page?: number;
  sort?: string,
  refresh?: boolean;
}
export const fetchNetworkList = createAsyncThunk(
  'network/NetworkList', // Action type prefix
  async (dataItemType: DataItemType, rejectWithValue: any) => {
    try {
      //const response = await api.post('/neutron/networks?refresh=false', dataItemType, {
      const response = await api.get('/neutron/networks?refresh=' + dataItemType?.refresh,
        {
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

export const fetchSubnetList= createAsyncThunk(
  'network/fetchSubnetList', // Action type prefix
  async (network_id: string, rejectWithValue: any) => {
    try {
      const response = await api.get(`/neutron/subnets/${network_id}`, {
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

const neutronSlice = createSlice({
  name: "neutronSlice",
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    subnetItems: [],
    subnetStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    subnetError: null,
  },
  reducers: {
    resetNeutron: (state) => {
      state.items = []
      state.status = 'idle'
      state.subnetItems = []
      state.subnetStatus = 'idle'
    },
    resetNetworkList: (state) => {
      state.items = []
      state.status = 'idle'
    },
    resetSubnetList: (state) => {
      state.subnetItems = []
      state.subnetStatus = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNetworkList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchNetworkList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchNetworkList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      .addCase(fetchSubnetList.pending, (state) => {
        state.subnetStatus = 'loading';
      })
      .addCase(fetchSubnetList.fulfilled, (state, action) => {
        state.subnetStatus = 'succeeded';
        state.subnetItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSubnetList.rejected, (state, action) => {
        state.subnetStatus = 'failed';
        state.subnetError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetNeutron, resetNetworkList, resetSubnetList  
} = neutronSlice.actions;
export default neutronSlice.reducer;