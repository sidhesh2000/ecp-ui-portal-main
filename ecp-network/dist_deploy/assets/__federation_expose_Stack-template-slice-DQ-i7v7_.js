import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchStackTemplate = createAsyncThunk(
  "orchestration/stackTemplate",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orchestration/stacks/${dataItem?.stackId}/template`, {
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
const stackTemplateSlice = createSlice({
  name: "stackTemplate",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetStackTemplate: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchStackTemplate.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchStackTemplate.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchStackTemplate.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetStackTemplate
} = stackTemplateSlice.actions;
const stackTemplateSlice_default = stackTemplateSlice.reducer;

export { stackTemplateSlice_default as default, fetchStackTemplate, resetStackTemplate };
