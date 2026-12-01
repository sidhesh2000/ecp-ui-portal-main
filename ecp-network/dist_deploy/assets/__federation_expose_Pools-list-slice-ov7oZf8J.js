import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchPoolsList = createAsyncThunk(
  "network/poolsList",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/loadbalancers/${dataItem?.loadbalancersId}/pools`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const networkLoadbalancersPoolsListSlice = createSlice({
  name: "networkLoadbalancersPoolsList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetPoolsList: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchPoolsList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchPoolsList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchPoolsList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetPoolsList
} = networkLoadbalancersPoolsListSlice.actions;
const poolsListSlice = networkLoadbalancersPoolsListSlice.reducer;

export { poolsListSlice as default, fetchPoolsList, resetPoolsList };
