import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  // Security Groups
  items: null,
  details: {},
  // Shared
  status: "idle",
  error: null
};
const fetchResourceTypeList = createAsyncThunk(
  "network/fetchResourceTypeList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orchestration/resource_types`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Resource Type data");
    }
  }
);
const orchestrationResourceTypeListSlice = createSlice({
  name: "ResourceTypeList",
  initialState,
  reducers: {
    resetResourceTypeList: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchResourceTypeList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchResourceTypeList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchResourceTypeList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetResourceTypeList
} = orchestrationResourceTypeListSlice.actions;
const resourceTypeList = orchestrationResourceTypeListSlice.reducer;

export { resourceTypeList as default, fetchResourceTypeList, resetResourceTypeList };
