import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const MIN_GAP_MS = 2e3;
const inFlight = /* @__PURE__ */ new Set();
const lastFinishedAt = /* @__PURE__ */ new Map();
const fetchActionLogList = createAsyncThunk(
  "compute/actionLogList",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get("/nova/servers/" + dataItem?.instanceId + "/action-log", {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    } finally {
      inFlight.delete(dataItem.instanceId);
      lastFinishedAt.set(dataItem.instanceId, Date.now());
    }
  },
  {
    condition: (dataItem) => {
      const id = dataItem?.instanceId;
      if (!id) return false;
      const blocked = inFlight.has(id) || Date.now() - (lastFinishedAt.get(id) ?? 0) < MIN_GAP_MS;
      if (blocked) {
        return false;
      }
      inFlight.add(id);
      return true;
    }
  }
);
const computeActionLogListSlice = createSlice({
  name: "computeActionLogList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetActionLogDetail: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchActionLogList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchActionLogList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchActionLogList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetActionLogDetail
} = computeActionLogListSlice.actions;
const actionLogSlice = computeActionLogListSlice.reducer;

export { actionLogSlice as default, fetchActionLogList, resetActionLogDetail };
