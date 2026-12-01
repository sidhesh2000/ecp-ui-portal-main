import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchShareGroupTypes = createAsyncThunk(
  "shareGroupTypes/fetchShareGroupTypes",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/groups/share_group_types", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const initialState = {
  items: [],
  status: "idle",
  error: null,
  meta: null
};
const shareGroupTypesSlice = createSlice({
  name: "shareGroupTypes",
  initialState,
  reducers: {
    clearShareGroupTypesErrors: (state) => {
      state.error = null;
    },
    resetShareGroupTypes: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
      state.meta = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchShareGroupTypes.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchShareGroupTypes.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload.data || [];
      state.meta = action.payload.meta || null;
    }).addCase(fetchShareGroupTypes.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    });
  }
});
const { clearShareGroupTypesErrors, resetShareGroupTypes } = shareGroupTypesSlice.actions;
const shareGroupTypesSlice_default = shareGroupTypesSlice.reducer;

export { clearShareGroupTypesErrors, shareGroupTypesSlice_default as default, fetchShareGroupTypes, resetShareGroupTypes };
