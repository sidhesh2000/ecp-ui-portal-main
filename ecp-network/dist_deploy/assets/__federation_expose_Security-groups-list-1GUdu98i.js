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
const fetchSecurityGroupsList = createAsyncThunk(
  "network/fetchSecurityGroupsList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/security-groups`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Security Groups data");
    }
  }
);
const networkSecurityGroupListSlice = createSlice({
  name: "SecurityGroupsList",
  initialState,
  reducers: {
    resetSecurityGroupList: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchSecurityGroupsList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchSecurityGroupsList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchSecurityGroupsList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetSecurityGroupList
} = networkSecurityGroupListSlice.actions;
const securityGroupsList = networkSecurityGroupListSlice.reducer;

export { securityGroupsList as default, fetchSecurityGroupsList, resetSecurityGroupList };
