import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  subTab: 0,
  items: {
    snapshotRestoreDetails: null
  },
  status: {
    snapshotRestoreDetailsStatus: "idle"
  },
  error: null
};
const fetchRestoreDetails = createAsyncThunk(
  "workload/snapshotRestoreDetails",
  // Action type prefix
  async (snapshot_id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/backups/workloads/snapshot/${snapshot_id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch workloads data"
      );
    }
  }
);
const workloadListSlice = createSlice({
  name: "workloadRestore",
  initialState,
  reducers: {
    resetSnapshotRestoreDetails: (state) => {
      state.items.snapshotRestoreDetails = null;
      state.status.snapshotRestoreDetailsStatus = "idle";
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchRestoreDetails.pending, (state) => {
      state.status.snapshotRestoreDetailsStatus = "loading";
    }).addCase(fetchRestoreDetails.fulfilled, (state, action) => {
      state.status.snapshotRestoreDetailsStatus = "succeeded";
      state.items.snapshotRestoreDetails = action.payload;
    }).addCase(fetchRestoreDetails.rejected, (state, action) => {
      state.status.snapshotRestoreDetailsStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetSnapshotRestoreDetails, setSliceSubTab } = workloadListSlice.actions;
const workloadRestoreDetailsSlice = workloadListSlice.reducer;

export { workloadRestoreDetailsSlice as default, fetchRestoreDetails, resetSnapshotRestoreDetails, setSliceSubTab };
