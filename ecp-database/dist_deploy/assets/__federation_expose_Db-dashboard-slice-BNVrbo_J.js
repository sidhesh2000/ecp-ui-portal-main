import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchDbDashboardSummary = createAsyncThunk(
  "portal/dbDashboard/dashboardSummary",
  // Action type prefix
  async (dataItemType, rejectWithValue) => {
    try {
      const response = await api.get(
        "/trove/quotas",
        { params: dataItemType },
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
const initialState = {
  dashboardSummary: {},
  dashboardSummaryStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  dashboardSummaryError: null
};
const dbDashboardSlice = createSlice({
  name: "DbDashboardInfo",
  initialState,
  reducers: {
    resetAllState: (state) => {
      state.dashboardSummary = initialState.dashboardSummary;
      state.dashboardSummaryStatus = initialState.dashboardSummaryStatus;
      state.dashboardSummaryError = initialState.dashboardSummaryError;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDbDashboardSummary.pending, (state) => {
      state.dashboardSummaryStatus = "loading";
    }).addCase(fetchDbDashboardSummary.fulfilled, (state, action) => {
      state.dashboardSummaryStatus = "succeeded";
      state.dashboardSummary = action.payload;
    }).addCase(fetchDbDashboardSummary.rejected, (state, action) => {
      state.dashboardSummaryStatus = "failed";
      state.dashboardSummaryError = action.payload || action.error.message;
    });
  }
});
const { resetAllState } = dbDashboardSlice.actions;
const dbDashboardSlice_default = dbDashboardSlice.reducer;

export { dbDashboardSlice_default as default, fetchDbDashboardSummary, resetAllState };
