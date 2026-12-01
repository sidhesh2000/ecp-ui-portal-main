import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchStackResourceDetails = createAsyncThunk(
  "orchestration/StackResourceDetails",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/orchestration/stacks/${params.stackName}/${params.stackId}/resources/${params.resourceName}`,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const initialState = {
  items: null,
  status: "idle",
  error: null
};
const StackResourceDetailsSlice = createSlice({
  name: "StackResourceDetails",
  initialState,
  reducers: {
    resetStackResourceDetails: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchStackResourceDetails.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchStackResourceDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchStackResourceDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetStackResourceDetails } = StackResourceDetailsSlice.actions;
const stackResourceDetailsSlice = StackResourceDetailsSlice.reducer;

export { stackResourceDetailsSlice as default, fetchStackResourceDetails, resetStackResourceDetails };
