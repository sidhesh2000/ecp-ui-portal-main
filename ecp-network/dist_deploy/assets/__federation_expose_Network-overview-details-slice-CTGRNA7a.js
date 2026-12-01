import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchRouterDetail = createAsyncThunk(
  "network/routerDetails",
  async ({ routerId }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/router/${routerId}/detail`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const RouterDetailsSlice = createSlice({
  name: "networkRouterDetails",
  initialState: {
    items: null,
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0
  },
  reducers: {
    resetnetworkRouterDetails: (state) => {
      state.items = null;
      state.status = "idle";
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchRouterDetail.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchRouterDetail.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchRouterDetail.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetnetworkRouterDetails,
  setSliceMainTab
} = RouterDetailsSlice.actions;
const networkOverviewDetailsSlice = RouterDetailsSlice.reducer;

export { networkOverviewDetailsSlice as default, fetchRouterDetail, resetnetworkRouterDetails, setSliceMainTab };
