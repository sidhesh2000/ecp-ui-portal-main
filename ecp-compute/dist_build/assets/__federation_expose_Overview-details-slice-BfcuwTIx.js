import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchOverviewDetailsList = createAsyncThunk(
  "compute/overviewList",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get("/nova/servers/" + dataItem?.instanceId, {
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
const computeOverviewDetailsSlice = createSlice({
  name: "computeOverviewDetials",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0
  },
  reducers: {
    resetOverviewDetail: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
      state.mainTab = 0;
      state.subTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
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
  setSliceMainTab,
  setSliceSubTab
} = computeOverviewDetailsSlice.actions;
const overviewDetailsSlice = computeOverviewDetailsSlice.reducer;

export { overviewDetailsSlice as default, fetchOverviewDetailsList, resetOverviewDetail, setSliceMainTab, setSliceSubTab };
