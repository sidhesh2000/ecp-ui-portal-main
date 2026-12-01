import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchLoadBalancersList = createAsyncThunk(
  "network/LoadBalancersList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/loadbalancers", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const loadBalancersListSlice = createSlice({
  name: "loadBalancersList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0
  },
  reducers: {
    resetLoadBalancersList: (state) => {
      state.items = [];
      state.status = "idle";
    },
    resetDetailsTab: (state) => {
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchLoadBalancersList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchLoadBalancersList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchLoadBalancersList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetLoadBalancersList,
  resetDetailsTab,
  setSliceMainTab
} = loadBalancersListSlice.actions;
const loadBalancersListSlice_default = loadBalancersListSlice.reducer;

export { loadBalancersListSlice_default as default, fetchLoadBalancersList, resetDetailsTab, resetLoadBalancersList, setSliceMainTab };
