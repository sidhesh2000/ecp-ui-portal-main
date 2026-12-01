import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  status: "idle",
  error: null,
  createdItems: null,
  createStatus: "idle",
  createError: null,
  editedItems: null,
  editStatus: "idle",
  editError: null,
  deletedItemsBulk: null,
  deleteStatusBulk: "idle",
  deleteErrorBulk: null,
  deletedItems: null,
  deleteStatus: "idle",
  deleteError: null,
  securityItems: null,
  securityStatus: "idle",
  securityError: null
};
const fetchPortsList = createAsyncThunk(
  "network/PortsList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/ports/" + dataItemType?.networkId, {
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
const createPort = createAsyncThunk(
  "network/CreatePort",
  // Action type prefix
  async (createPortData, { rejectWithValue }) => {
    try {
      const response = await api.post("/neutron/create_port", createPortData, {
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
const editPort = createAsyncThunk(
  "network/EditPort",
  // Action type prefix
  async (editPortData, { rejectWithValue }) => {
    try {
      const { portId, ...payload } = editPortData;
      const response = await api.post("/neutron/edit_port/" + portId, payload, {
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
const deletePort = createAsyncThunk(
  "network/DeletePort",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.delete("/neutron/port/" + dataItemType?.portId, {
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
const deletePortBulk = createAsyncThunk(
  "network/DeletePortBulk",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post("/neutron/ports/delete", {
        port_ids: dataItemType?.portId
      }, {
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
const fetchSecurityGroupList = createAsyncThunk(
  "network/FetchSecurityGroups",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/security-groups?refresh=true", {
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
const portsListSlice = createSlice({
  name: "portsList",
  initialState,
  reducers: {
    resetPortsList: (state) => {
      state.items = [];
      state.error = null, state.status = "idle";
      state.createdItems = [];
      state.createError = null, state.createStatus = "idle";
      state.editedItems = [];
      state.editError = null, state.editStatus = "idle";
      state.deletedItems = [];
      state.deleteError = null, state.deleteStatus = "idle";
      state.deletedItemsBulk = [];
      state.deleteErrorBulk = null, state.deleteStatusBulk = "idle";
      state.securityItems = [];
      state.securityError = null, state.securityStatus = "idle";
    },
    resetCreateStatus: (state) => {
      state.createStatus = "idle";
      state.createError = null;
    },
    resetEditStatus: (state) => {
      state.editStatus = "idle";
      state.editError = null;
    },
    resetDeleteStatus: (state) => {
      state.deleteStatus = "idle";
      state.deleteError = null, state.deleteErrorBulk = null, state.deleteStatusBulk = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchPortsList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchPortsList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchPortsList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createPort.pending, (state) => {
      state.createStatus = "loading";
    }).addCase(createPort.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      state.createdItems = action.payload;
    }).addCase(createPort.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createError = action.payload || action.error.message;
    }).addCase(editPort.pending, (state) => {
      state.editStatus = "loading";
    }).addCase(editPort.fulfilled, (state, action) => {
      state.editStatus = "succeeded";
      state.editedItems = action.payload;
    }).addCase(editPort.rejected, (state, action) => {
      state.editStatus = "failed";
      state.editError = action.payload || action.error.message;
    }).addCase(deletePort.pending, (state) => {
      state.deleteStatus = "loading";
    }).addCase(deletePort.fulfilled, (state, action) => {
      state.deleteStatus = "succeeded";
      state.deletedItems = action.payload;
    }).addCase(deletePort.rejected, (state, action) => {
      state.deleteStatus = "failed";
      state.deleteError = action.payload || action.error.message;
    }).addCase(deletePortBulk.pending, (state) => {
      state.deleteStatusBulk = "loading";
    }).addCase(deletePortBulk.fulfilled, (state, action) => {
      state.deleteStatusBulk = "succeeded";
      state.deletedItemsBulk = action.payload;
    }).addCase(deletePortBulk.rejected, (state, action) => {
      state.deleteStatusBulk = "failed";
      state.deleteErrorBulk = action.payload || action.error.message;
    }).addCase(fetchSecurityGroupList.pending, (state) => {
      state.securityStatus = "loading";
    }).addCase(fetchSecurityGroupList.fulfilled, (state, action) => {
      state.securityStatus = "succeeded";
      state.securityItems = action.payload;
    }).addCase(fetchSecurityGroupList.rejected, (state, action) => {
      state.securityStatus = "failed";
      state.securityError = action.payload || action.error.message;
    });
  }
});
const {
  resetPortsList,
  resetCreateStatus,
  resetEditStatus,
  resetDeleteStatus
} = portsListSlice.actions;
const portsListSlice_default = portsListSlice.reducer;

export { createPort, portsListSlice_default as default, deletePort, deletePortBulk, editPort, fetchPortsList, fetchSecurityGroupList, resetCreateStatus, resetDeleteStatus, resetEditStatus, resetPortsList };
