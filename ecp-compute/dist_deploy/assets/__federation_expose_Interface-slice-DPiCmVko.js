import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const MIN_GAP_MS = 2e3;
const inFlight = /* @__PURE__ */ new Set();
const lastFinishedAt = /* @__PURE__ */ new Map();
const fetchInterfaceList = createAsyncThunk(
  "compute/interfaceList",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get("/nova/servers/" + dataItem?.instanceId + "/interfaces", {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    } finally {
      inFlight.delete(dataItem.instanceId);
      lastFinishedAt.set(dataItem.instanceId, Date.now());
    }
  },
  {
    condition: (dataItem) => {
      const id = dataItem?.instanceId;
      if (!id) return false;
      const blocked = inFlight.has(id) || !dataItem.force && Date.now() - (lastFinishedAt.get(id) ?? 0) < MIN_GAP_MS;
      if (blocked) {
        return false;
      }
      inFlight.add(id);
      return true;
    }
  }
);
const fetchServerPorts = createAsyncThunk(
  "compute/fetchServerPorts",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.post(`/nova/fip/${params.serverId}`, {}, {
        withCredentials: true,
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
  serverPorts: null,
  status: "idle",
  error: null
};
const computeInterfaceListSlice = createSlice({
  name: "computeInterfaceList",
  initialState,
  reducers: {
    resetInterfaceDetail: (state) => {
      state.items = [];
      state.serverPorts = null;
      state.status = "idle";
      state.error = null;
    },
    resetServerPorts: (state) => {
      state.serverPorts = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchInterfaceList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchInterfaceList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchInterfaceList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchServerPorts.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchServerPorts.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.serverPorts = action.payload;
    }).addCase(fetchServerPorts.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
      state.serverPorts = {
        data: { ports: [] },
        status: { code: 500, message: "Failed to fetch ports" },
        error: state.error
      };
    });
  }
});
const {
  resetInterfaceDetail,
  resetServerPorts
} = computeInterfaceListSlice.actions;
const interfaceSlice = computeInterfaceListSlice.reducer;

export { interfaceSlice as default, fetchInterfaceList, fetchServerPorts, resetInterfaceDetail, resetServerPorts };
