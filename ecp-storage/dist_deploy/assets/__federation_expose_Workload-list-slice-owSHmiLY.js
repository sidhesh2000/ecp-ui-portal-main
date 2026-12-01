import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchWorkloadList = createAsyncThunk(
  "storage/WorkloadList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== void 0 ? dataItemType.refresh : false;
      const response = await api.get(`/workload/sampleList?refresh=${refreshParam}`, {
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
const workloadListSlice = createSlice({
  name: "workloadList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetWorkloadList: (state) => {
      state.items = [];
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchWorkloadList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchWorkloadList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchWorkloadList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetWorkloadList
} = workloadListSlice.actions;
const workloadListSlice_default = workloadListSlice.reducer;

export { workloadListSlice_default as default, fetchWorkloadList, resetWorkloadList };
