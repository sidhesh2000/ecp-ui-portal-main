import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  createdItems: null,
  createStatus: "idle",
  createError: null,
  deletedItems: null,
  deleteStatus: "idle",
  deleteError: null,
  deletedItemsBulk: null,
  deleteStatusBulk: "idle",
  deleteErrorBulk: null
};
const createAllowedAddressPair = createAsyncThunk(
  "port/CreateAllowedAddressPair",
  async (allowedAddressData, { rejectWithValue }) => {
    try {
      const response = await api.post("/neutron/port/allowed_address_pair", allowedAddressData, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const deleteAllowedAddressPair = createAsyncThunk(
  "port/DeleteAllowedAddressPair",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/neutron/port/allowed_address_pair/delete`, dataItemType, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const deleteAllowedAddressPairBulk = createAsyncThunk(
  "port/DeleteAllowedAddressPairBulk",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post("/neutron/port/allowed_address_pair/bulk_delete", dataItemType, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const portAllowedSlice = createSlice({
  name: "portAllowed",
  initialState,
  reducers: {
    resetPortAllowed: (state) => {
      state.createdItems = null;
      state.createError = null;
      state.createStatus = "idle";
      state.deletedItems = null;
      state.deleteError = null;
      state.deleteStatus = "idle";
      state.deletedItemsBulk = null;
      state.deleteErrorBulk = null;
      state.deleteStatusBulk = "idle";
    },
    resetCreateStatus: (state) => {
      state.createStatus = "idle";
      state.createError = null;
    },
    resetDeleteStatus: (state) => {
      state.deleteStatus = "idle";
      state.deleteError = null;
      state.deleteErrorBulk = null;
      state.deleteStatusBulk = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(createAllowedAddressPair.pending, (state) => {
      state.createStatus = "loading";
    }).addCase(createAllowedAddressPair.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      state.createdItems = action.payload;
    }).addCase(createAllowedAddressPair.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createdItems = action.payload;
      state.createError = action.payload;
    }).addCase(deleteAllowedAddressPair.pending, (state) => {
      state.deleteStatus = "loading";
    }).addCase(deleteAllowedAddressPair.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.deletedItems = action.payload;
    }).addCase(deleteAllowedAddressPair.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.deleteError = action.payload || action.error.message;
    }).addCase(deleteAllowedAddressPairBulk.pending, (state) => {
      state.deleteStatusBulk = "loading";
    }).addCase(deleteAllowedAddressPairBulk.fulfilled, (state, action) => {
      state.deleteStatusBulk = "succeeded";
      state.deletedItemsBulk = action.payload;
    }).addCase(deleteAllowedAddressPairBulk.rejected, (state, action) => {
      state.deleteStatusBulk = "failed";
      state.deleteErrorBulk = action.payload || action.error.message;
    });
  }
});
const {
  resetPortAllowed,
  resetCreateStatus,
  resetDeleteStatus
} = portAllowedSlice.actions;
const portAllowedSlice_default = portAllowedSlice.reducer;

export { createAllowedAddressPair, portAllowedSlice_default as default, deleteAllowedAddressPair, deleteAllowedAddressPairBulk, resetCreateStatus, resetDeleteStatus, resetPortAllowed };
