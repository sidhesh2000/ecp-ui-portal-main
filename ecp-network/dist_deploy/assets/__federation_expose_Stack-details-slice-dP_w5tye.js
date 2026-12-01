import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchStackDetails = createAsyncThunk(
  "orchestration/StackDetails",
  // Action type prefix
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.get(`/orchestration/stacks/${dataItem?.stackId}`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const OrchestrationStackDetails = createSlice({
  name: "OrchestrationStackDetails",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0
  },
  reducers: {
    resetOrchestrationStackDetails: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
      state.mainTab = 0;
      state.subTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchStackDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchStackDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchStackDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetOrchestrationStackDetails,
  setSliceMainTab,
  setSliceSubTab
} = OrchestrationStackDetails.actions;
const stackDetailsSlice = OrchestrationStackDetails.reducer;

export { stackDetailsSlice as default, fetchStackDetails, resetOrchestrationStackDetails, setSliceMainTab, setSliceSubTab };
