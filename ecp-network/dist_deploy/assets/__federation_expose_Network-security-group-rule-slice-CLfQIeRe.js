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
const fetchSecurityGroupRules = createAsyncThunk(
  "network/fetchSecurityGroupRules",
  async (sg_id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/neutron/security-groups/${sg_id}/rules`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("API Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("API Error:", error);
      return rejectWithValue(error?.response?.data || "Failed to fetch Security Group Rules data");
    }
  }
);
const networkSecurityGroupRuleList = createSlice({
  name: "SecurityGroupsRuleList",
  initialState,
  reducers: {
    resetVolumeSecurityGroupRule: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchSecurityGroupRules.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchSecurityGroupRules.fulfilled, (state, action) => {
      console.log("Fetched Data:", action.payload);
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchSecurityGroupRules.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
      state.error = action.error.message || "Failed to fetch snapshot details";
    });
  }
});
const {
  resetVolumeSecurityGroupRule
} = networkSecurityGroupRuleList.actions;
const securityGroupsViewRule = networkSecurityGroupRuleList.reducer;

export { securityGroupsViewRule as default, fetchSecurityGroupRules, resetVolumeSecurityGroupRule };
