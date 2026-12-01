import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  // TempVersion Groups
  items: null,
  details: {},
  // Shared
  status: "idle",
  error: null
};
const fetchTemplateVersionDetails = createAsyncThunk(
  "orchestration/fetchTemplateVersionDetails",
  async ({ version, refresh }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/orchestration/template_versions/${version}`,
        {
          params: refresh ? { refresh } : void 0,
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Template Version Details");
    }
  }
);
const detailTemplateVersionSlice = createSlice({
  name: "TemplateVersionList",
  initialState,
  reducers: {
    resetTemplateVersionDetail: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchTemplateVersionDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchTemplateVersionDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchTemplateVersionDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetTemplateVersionDetail
} = detailTemplateVersionSlice.actions;
const templateVersionDetailSlice = detailTemplateVersionSlice.reducer;

export { templateVersionDetailSlice as default, fetchTemplateVersionDetails, resetTemplateVersionDetail };
