import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchOverviewDetailsList = createAsyncThunk(
  "network/overviewList",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/networks/" + dataItem?.networkId, {
        withCredentials: true,
        headers: {
          "accept": "application/json",
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const networkOverviewDetailsSlice = createSlice({
  name: "networkOverviewDetails",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0
  },
  reducers: {
    resetOverviewDetail: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchOverviewDetailsList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchOverviewDetailsList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchOverviewDetailsList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetOverviewDetail,
  setSliceMainTab
} = networkOverviewDetailsSlice.actions;
const overviewDetailsSlice = networkOverviewDetailsSlice.reducer;

export { overviewDetailsSlice as default, fetchOverviewDetailsList, resetOverviewDetail, setSliceMainTab };
