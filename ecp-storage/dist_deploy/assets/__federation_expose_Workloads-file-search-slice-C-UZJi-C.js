import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchFileSearchList = createAsyncThunk(
  "backup/workload/vmlist",
  // Action type prefix
  async (workloadId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/backup/workloads/${workloadId}/vmlist`);
      console.log("response>> ", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const workLoadsFileSearchSlice = createSlice({
  name: "fileSearch",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetFileSearch: (state) => {
      state.items = [];
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchFileSearchList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchFileSearchList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchFileSearchList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetFileSearch
} = workLoadsFileSearchSlice.actions;
const workloadsFileSearchSlice = workLoadsFileSearchSlice.reducer;

export { workloadsFileSearchSlice as default, fetchFileSearchList, resetFileSearch };
