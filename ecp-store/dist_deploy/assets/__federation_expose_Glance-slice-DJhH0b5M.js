import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-s37ksRWm.js';
import api from './__federation_expose_Api-RTbvk2Qs.js';

const initialState = {
  items: null,
  imageDetails: null,
  OSTypeSummary: null,
  status: "idle",
  OSTypeSummaryStatus: "idle",
  error: null
};
const fetchImageList = createAsyncThunk(
  "image/fetchImageList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/glance/images`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Image data");
    }
  }
);
const glanceSlice = createSlice({
  name: "glanceSlice",
  initialState,
  reducers: {
    resetImageList: (state) => {
      state.status = "idle";
      state.items = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchImageList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchImageList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchImageList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetImageList
} = glanceSlice.actions;
const glanceSlice_default = glanceSlice.reducer;

export { glanceSlice_default as default, fetchImageList, resetImageList };
