import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchComputeList = createAsyncThunk(
  "compute/ComputeList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== void 0 ? dataItemType.refresh : false;
      const response = await api.post(`/nova/instances?refresh=${refreshParam}`, dataItemType, {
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
const fetchBaremetalComputeList = createAsyncThunk(
  "compute/BaremetalComputeList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== void 0 ? dataItemType.refresh : false;
      const payload = {
        ...dataItemType,
        tag: "baremetal"
      };
      const response = await api.post(`/nova/compute_servers?refresh=${refreshParam}&tag=baremetal`, payload, {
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
const computeListSlice = createSlice({
  name: "computeList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    baremetalItems: [],
    baremetalStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    baremetalError: null
  },
  reducers: {
    resetInstanceList: (state) => {
      state.items = [];
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchComputeList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchComputeList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchComputeList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchBaremetalComputeList.pending, (state) => {
      state.baremetalStatus = "loading";
    }).addCase(fetchBaremetalComputeList.fulfilled, (state, action) => {
      state.baremetalStatus = "succeeded";
      state.baremetalItems = action.payload;
    }).addCase(fetchBaremetalComputeList.rejected, (state, action) => {
      state.baremetalStatus = "failed";
      state.baremetalError = action.payload || action.error.message;
    });
  }
});
const {
  resetInstanceList
} = computeListSlice.actions;
const computeListSlice_default = computeListSlice.reducer;

export { computeListSlice_default as default, fetchBaremetalComputeList, fetchComputeList, resetInstanceList };
