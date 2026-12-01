import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  status: "idle",
  error: null
};
const fetchOSNames = createAsyncThunk(
  "osNames/fetchOSNames",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/glance/mock/os_names", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch OS names");
    }
  }
);
const osNamesSlice = createSlice({
  name: "osNames",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchOSNames.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchOSNames.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchOSNames.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error?.message;
    });
  }
});
const osNamesSlice_default = osNamesSlice.reducer;

export { osNamesSlice_default as default, fetchOSNames };
