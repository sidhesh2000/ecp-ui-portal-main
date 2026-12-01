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
const fetchTemplateVersionList = createAsyncThunk(
  "orchestration/fetchResourceTypeList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orchestration/template_versions`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Template Version data");
    }
  }
);
const orchestrationTemplateVersionListSlice = createSlice({
  name: "TemplateVersionList",
  initialState,
  reducers: {
    resetTemplateVersionList: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchTemplateVersionList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchTemplateVersionList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchTemplateVersionList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetTemplateVersionList
} = orchestrationTemplateVersionListSlice.actions;
const templateVersionListSlice = orchestrationTemplateVersionListSlice.reducer;

export { templateVersionListSlice as default, fetchTemplateVersionList, resetTemplateVersionList };
