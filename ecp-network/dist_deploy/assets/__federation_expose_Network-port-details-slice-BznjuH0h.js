import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchPortDetails = createAsyncThunk(
  "network/PortDetails",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/ports/" + dataItem?.PortId + "/detail", {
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
const NetworkPortDetails = createSlice({
  name: "networkPortDetails",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetNetworkPortDetail: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchPortDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchPortDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchPortDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetNetworkPortDetail
} = NetworkPortDetails.actions;
const networkPortDetailsSlice = NetworkPortDetails.reducer;

export { networkPortDetailsSlice as default, fetchPortDetails, resetNetworkPortDetail };
