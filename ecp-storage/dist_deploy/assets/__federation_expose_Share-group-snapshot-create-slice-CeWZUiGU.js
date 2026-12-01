import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  createStatus: "idle",
  createError: null,
  createdShareGroupSnapshot: null
};
const createShareGroupSnapshot = createAsyncThunk(
  "shareGroupSnapshotCreate/createShareGroupSnapshot",
  async (payload, { rejectWithValue }) => {
    try {
      console.log("Create Share Group Snapshot API Request:", payload);
      const response = await api.post("/shares/group_snapshots/share_group_snapshots", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("Create Share Group Snapshot API Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Create Share Group Snapshot API Error:", error);
      const errorData = error.response?.data;
      if (errorData) {
        if (errorData.error?.details) {
          return rejectWithValue(errorData.error.details);
        }
        if (errorData.details) {
          return rejectWithValue(errorData.details);
        }
        if (errorData.status?.message) {
          return rejectWithValue(errorData.status.message);
        }
        if (typeof errorData === "object") {
          return rejectWithValue(JSON.stringify(errorData));
        }
        return rejectWithValue(errorData);
      }
      return rejectWithValue(error.message || "Failed to create share group snapshot");
    }
  }
);
const shareGroupSnapshotCreateSlice = createSlice({
  name: "shareGroupSnapshotCreate",
  initialState,
  reducers: {
    clearCreateShareGroupSnapshotErrors: (state) => {
      state.createError = null;
    },
    resetCreateShareGroupSnapshot: (state) => {
      state.createStatus = "idle";
      state.createError = null;
      state.createdShareGroupSnapshot = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(createShareGroupSnapshot.pending, (state) => {
      state.createStatus = "loading";
      state.createError = null;
    }).addCase(createShareGroupSnapshot.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      state.createdShareGroupSnapshot = action.payload.data;
    }).addCase(createShareGroupSnapshot.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createError = action.payload;
    });
  }
});
const { clearCreateShareGroupSnapshotErrors, resetCreateShareGroupSnapshot } = shareGroupSnapshotCreateSlice.actions;
const selectCreateShareGroupSnapshotStatus = (state) => state.shareGroupSnapshotCreateReducer.createStatus;
const selectCreateShareGroupSnapshotError = (state) => state.shareGroupSnapshotCreateReducer.createError;
const selectCreatedShareGroupSnapshot = (state) => state.shareGroupSnapshotCreateReducer.createdShareGroupSnapshot;
const createShareGroupSnapSlice = shareGroupSnapshotCreateSlice.reducer;

export { clearCreateShareGroupSnapshotErrors, createShareGroupSnapshot, createShareGroupSnapSlice as default, resetCreateShareGroupSnapshot, selectCreateShareGroupSnapshotError, selectCreateShareGroupSnapshotStatus, selectCreatedShareGroupSnapshot };
