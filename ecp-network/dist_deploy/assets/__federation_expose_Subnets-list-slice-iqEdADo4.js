import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  subnetsDetails: null,
  status: "idle",
  subnetsDetailsStatus: "idle",
  error: null
};
const fetchSubnetsList = createAsyncThunk(
  "network/SubnetsList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/subnets/" + dataItemType?.networkId, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const fetchSubnetsDetails = createAsyncThunk(
  "image/SubnetsDetails",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`neutron/subnets/${id}/detail`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Image details");
    }
  }
);
const subnetsListSlice = createSlice({
  name: "subnetsList",
  initialState,
  reducers: {
    resetSubnetsList: (state) => {
      state.items = [];
      state.error = null, state.status = "idle";
      state.subnetsDetailsStatus = "idle", state.subnetsDetails = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchSubnetsList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchSubnetsList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchSubnetsList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchSubnetsDetails.pending, (state) => {
      state.subnetsDetailsStatus = "loading";
    }).addCase(fetchSubnetsDetails.fulfilled, (state, action) => {
      state.subnetsDetailsStatus = "succeeded";
      state.subnetsDetails = action.payload;
    }).addCase(fetchSubnetsDetails.rejected, (state, action) => {
      state.subnetsDetailsStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetSubnetsList
} = subnetsListSlice.actions;
const subnetsListSlice_default = subnetsListSlice.reducer;

export { subnetsListSlice_default as default, fetchSubnetsDetails, fetchSubnetsList, resetSubnetsList };
