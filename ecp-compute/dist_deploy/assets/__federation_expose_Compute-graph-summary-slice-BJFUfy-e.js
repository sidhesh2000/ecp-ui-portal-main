import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  status: "idle",
  error: null
};
const fetchComputeGraphSummary = createAsyncThunk(
  "compute/fetchGraphSummary",
  async (dataItemType = { refresh: false }, { rejectWithValue }) => {
    try {
      const response = await api.get("/nova/compute_summary", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);
const computeGraphSummarySlice = createSlice({
  name: "computeGraphSummary",
  initialState,
  reducers: {
    resetComputeGraphSummary: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchComputeGraphSummary.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchComputeGraphSummary.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
      state.error = null;
    }).addCase(fetchComputeGraphSummary.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    });
  }
});
const { resetComputeGraphSummary } = computeGraphSummarySlice.actions;
const computeGraphSummarySlice_default = computeGraphSummarySlice.reducer;

export { computeGraphSummarySlice_default as default, fetchComputeGraphSummary, resetComputeGraphSummary };
