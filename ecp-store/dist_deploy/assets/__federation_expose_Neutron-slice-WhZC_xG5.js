import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-s37ksRWm.js';
import api from './__federation_expose_Api-RTbvk2Qs.js';

const fetchNetworkList = createAsyncThunk(
  "network/NetworkList",
  // Action type prefix
  async (dataItemType, rejectWithValue) => {
    try {
      const response = await api.get(
        "/neutron/networks?refresh=" + dataItemType?.refresh,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const fetchSubnetList = createAsyncThunk(
  "network/fetchSubnetList",
  // Action type prefix
  async (network_id, rejectWithValue) => {
    try {
      const response = await api.get(`/neutron/subnets/${network_id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const neutronSlice = createSlice({
  name: "neutronSlice",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    subnetItems: [],
    subnetStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    subnetError: null
  },
  reducers: {
    resetNeutron: (state) => {
      state.items = [];
      state.status = "idle";
      state.subnetItems = [];
      state.subnetStatus = "idle";
    },
    resetNetworkList: (state) => {
      state.items = [];
      state.status = "idle";
    },
    resetSubnetList: (state) => {
      state.subnetItems = [];
      state.subnetStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNetworkList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchNetworkList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchNetworkList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchSubnetList.pending, (state) => {
      state.subnetStatus = "loading";
    }).addCase(fetchSubnetList.fulfilled, (state, action) => {
      state.subnetStatus = "succeeded";
      state.subnetItems = action.payload;
    }).addCase(fetchSubnetList.rejected, (state, action) => {
      state.subnetStatus = "failed";
      state.subnetError = action.payload || action.error.message;
    });
  }
});
const {
  resetNeutron,
  resetNetworkList,
  resetSubnetList
} = neutronSlice.actions;
const neutronSlice_default = neutronSlice.reducer;

export { neutronSlice_default as default, fetchNetworkList, fetchSubnetList, resetNetworkList, resetNeutron, resetSubnetList };
