import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  status: "idle",
  error: null
};
const fetchRamdiskNames = createAsyncThunk(
  "ramdiskNames/fetchRamdiskNames",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/glance/mock/ramdisks", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch ramdisk names");
    }
  }
);
const ramdiskNamesSlice = createSlice({
  name: "ramdiskNames",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchRamdiskNames.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchRamdiskNames.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchRamdiskNames.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error?.message;
    });
  }
});
const ramdiskNamesSlice_default = ramdiskNamesSlice.reducer;

export { ramdiskNamesSlice_default as default, fetchRamdiskNames };
