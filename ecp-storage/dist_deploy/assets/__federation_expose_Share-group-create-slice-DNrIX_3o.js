import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  createStatus: "idle",
  createError: null,
  createdShareGroup: null
};
const createShareGroup = createAsyncThunk(
  "shareGroupCreate/createShareGroup",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/shares/groups/share_groups", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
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
      return rejectWithValue(error.message || "Failed to create share group");
    }
  }
);
const shareGroupCreateSlice = createSlice({
  name: "shareGroupCreate",
  initialState,
  reducers: {
    clearCreateShareGroupErrors: (state) => {
      state.createError = null;
    },
    resetCreateShareGroup: (state) => {
      state.createStatus = "idle";
      state.createError = null;
      state.createdShareGroup = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(createShareGroup.pending, (state) => {
      state.createStatus = "loading";
      state.createError = null;
    }).addCase(createShareGroup.fulfilled, (state, action) => {
      state.createStatus = "succeeded";
      state.createdShareGroup = action.payload.data;
    }).addCase(createShareGroup.rejected, (state, action) => {
      state.createStatus = "failed";
      state.createError = action.payload;
    });
  }
});
const { clearCreateShareGroupErrors, resetCreateShareGroup } = shareGroupCreateSlice.actions;
const selectCreateShareGroupStatus = (state) => state.shareGroupCreateReducer.createStatus;
const selectCreateShareGroupError = (state) => state.shareGroupCreateReducer.createError;
const selectCreatedShareGroup = (state) => state.shareGroupCreateReducer.createdShareGroup;
const shareGroupCreateSlice_default = shareGroupCreateSlice.reducer;

export { clearCreateShareGroupErrors, createShareGroup, shareGroupCreateSlice_default as default, resetCreateShareGroup, selectCreateShareGroupError, selectCreateShareGroupStatus, selectCreatedShareGroup };
