import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  item: null,
  status: "idle",
  error: null,
  mainTab: 0
};
const fetchResourceTypeDetail = createAsyncThunk(
  "orchestration/fetchResourceTypeDetail",
  async (typeName, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/orchestration/resource_types/${typeName}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to fetch Resource Type details"
      );
    }
  }
);
const resourceTypeDetailSlice = createSlice({
  name: "resourceTypeDetail",
  initialState,
  reducers: {
    resetResourceTypeDetail: (state) => {
      state.item = null;
      state.status = "idle";
      state.error = null;
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchResourceTypeDetail.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchResourceTypeDetail.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.item = action.payload;
    }).addCase(fetchResourceTypeDetail.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message || "Failed to fetch Resource Type details";
    });
  }
});
const { resetResourceTypeDetail, setSliceMainTab } = resourceTypeDetailSlice.actions;
const resourceTypeDetails = resourceTypeDetailSlice.reducer;

export { resourceTypeDetails as default, fetchResourceTypeDetail, resetResourceTypeDetail, setSliceMainTab };
