import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  status: "idle",
  error: null
};
const fetchKernelNames = createAsyncThunk(
  "kernelNames/fetchKernelNames",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/glance/mock/kernels", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch kernel names");
    }
  }
);
const kernelNamesSlice = createSlice({
  name: "kernelNames",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchKernelNames.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchKernelNames.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchKernelNames.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error?.message;
    });
  }
});
const kernelNamesSlice_default = kernelNamesSlice.reducer;

export { kernelNamesSlice_default as default, fetchKernelNames };
