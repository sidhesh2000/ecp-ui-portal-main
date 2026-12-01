import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  menuStatus: "idle",
  menuError: null,
  menuItems: [],
  selectedInstanceId: null,
  executeStatus: "idle",
  executeError: null,
  executeItem: null,
  bulkExecuteStatus: "idle",
  bulkExecuteError: null,
  bulkExecuteItem: null
};
const fetchInstanceActionsMenu = createAsyncThunk(
  "instanceAction/fetchActionsMenu",
  async (serverId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/nova/servers/${serverId}/actions/menu`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const executeInstanceAction = createAsyncThunk(
  "instanceAction/executeAction",
  // Action type prefix
  async ({ serverId, actionData }, { rejectWithValue }) => {
    try {
      const response = await api.post(`nova/servers/${serverId}/actions`, actionData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const executeInstanceBulkAction = createAsyncThunk(
  "instanceAction/executeBulkAction",
  // Action type prefix
  async ({ actionData }, { rejectWithValue }) => {
    try {
      const response = await api.post(`nova/servers/actions/bulk`, actionData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const instanceActionSlice = createSlice({
  name: "instanceAction",
  initialState,
  reducers: {
    resetInstanceAction: (state) => {
      state.menuStatus = "idle";
      state.menuError = null;
      state.menuItems = [];
      state.selectedInstanceId = null;
      state.executeStatus = "idle";
      state.executeError = null;
      state.executeItem = null;
      state.bulkExecuteStatus = "idle";
      state.bulkExecuteError = null;
      state.bulkExecuteItem = null;
    },
    setSelectedInstanceId: (state, action) => {
      state.selectedInstanceId = action.payload;
    },
    clearError: (state) => {
      state.menuError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchInstanceActionsMenu.pending, (state) => {
      state.menuStatus = "loading";
      state.menuError = null;
    }).addCase(fetchInstanceActionsMenu.fulfilled, (state, action) => {
      state.menuStatus = "succeeded";
      state.menuItems = action.payload;
      state.menuError = null;
    }).addCase(fetchInstanceActionsMenu.rejected, (state, action) => {
      state.menuStatus = "failed";
      state.menuError = action.payload;
    }).addCase(executeInstanceAction.pending, (state) => {
      state.executeStatus = "loading";
      state.executeError = null;
    }).addCase(executeInstanceAction.fulfilled, (state, action) => {
      state.executeStatus = "succeeded";
      state.executeItem = action.payload;
      state.executeError = null;
    }).addCase(executeInstanceAction.rejected, (state, action) => {
      state.executeStatus = "failed";
      state.executeError = action.payload;
    }).addCase(executeInstanceBulkAction.pending, (state) => {
      state.bulkExecuteStatus = "loading";
      state.bulkExecuteError = null;
    }).addCase(executeInstanceBulkAction.fulfilled, (state, action) => {
      state.bulkExecuteStatus = "succeeded";
      state.bulkExecuteItem = action.payload;
      state.bulkExecuteError = null;
    }).addCase(executeInstanceBulkAction.rejected, (state, action) => {
      state.bulkExecuteStatus = "failed";
      state.bulkExecuteError = action.payload;
    });
  }
});
const { resetInstanceAction, setSelectedInstanceId, clearError } = instanceActionSlice.actions;
const instanceActionSlice_default = instanceActionSlice.reducer;

export { clearError, instanceActionSlice_default as default, executeInstanceAction, executeInstanceBulkAction, fetchInstanceActionsMenu, resetInstanceAction, setSelectedInstanceId };
