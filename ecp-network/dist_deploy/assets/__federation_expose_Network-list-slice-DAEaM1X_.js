import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchNetworkList = createAsyncThunk(
  "network/NetworkList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(
        "/neutron/networks?refresh=" + dataItemType?.refresh,
        dataItemType,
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
const networkListSlice = createSlice({
  name: "networkList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetNetworkList: (state) => {
      state.items = [];
      state.status = "idle";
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
    });
  }
});
const {
  resetNetworkList
} = networkListSlice.actions;
const networkListSlice_default = networkListSlice.reducer;

export { networkListSlice_default as default, fetchNetworkList, resetNetworkList };
