import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  details: {},
  status: "idle",
  error: null
};
const fetchShareSnapshotList = createAsyncThunk(
  "shareSnapshot/fetchList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/snapshots/share_snapshots", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("API response data:", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to fetch share snapshot list"
      );
    }
  }
);
const detailsShareSnapshot = createAsyncThunk(
  "shareSnapshot/fetchDetailsShareSnap",
  async (snapShotId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/snapshots/${snapShotId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("Details API Response:", response.data);
      const coreData = response.data.data.core;
      return { data: coreData, snapShotId };
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to read share Snapshot Details.");
    }
  }
);
const shareSnapshotSlice = createSlice({
  name: "shareSnapshotSlice",
  initialState,
  reducers: {
    resetShareSnapshotList: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchShareSnapshotList.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchShareSnapshotList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchShareSnapshotList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(detailsShareSnapshot.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(detailsShareSnapshot.fulfilled, (state, action) => {
      state.status = "succeeded";
      const { snapShotId, data } = action.payload;
      state.details[snapShotId] = { core: data };
      state.details.core = { core: data };
    }).addCase(detailsShareSnapshot.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetShareSnapshotList
} = shareSnapshotSlice.actions;
const shareSnapshotList = shareSnapshotSlice.reducer;

export { shareSnapshotList as default, detailsShareSnapshot, fetchShareSnapshotList, resetShareSnapshotList };
