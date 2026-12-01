import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchWorkLoadDetails = createAsyncThunk(
  "backup/workLoadDetails",
  // Action type prefix
  async (workloadId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/backup/workloads/${workloadId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const workLoadsDetailsSlice = createSlice({
  name: "workLoadsDetails",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0
  },
  reducers: {
    resetWorkLoadDetails: (state) => {
      state.items = [];
      state.status = "idle";
    },
    resetDetailsTab: (state) => {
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
    builder.addCase(fetchWorkLoadDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchWorkLoadDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchWorkLoadDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetWorkLoadDetails,
  resetDetailsTab,
  setSliceMainTab,
  setSliceSubTab
} = workLoadsDetailsSlice.actions;
const workloadsDetailsSlice = workLoadsDetailsSlice.reducer;

export { workloadsDetailsSlice as default, fetchWorkLoadDetails, resetDetailsTab, resetWorkLoadDetails, setSliceMainTab, setSliceSubTab };
