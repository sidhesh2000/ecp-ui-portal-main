import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchContainersList = createAsyncThunk(
  "storage/ContainersList",
  // @ts-ignore
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/cinder/containers", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const containersListSlice = createSlice({
  name: "containersList",
  initialState: {
    items: [],
    status: "idle",
    error: null,
    summaryItems: [],
    summaryStatus: "idle",
    summaryError: null
  },
  reducers: {
    resetContainersList: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchContainersList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchContainersList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchContainersList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error;
    });
  }
});
const {
  resetContainersList
} = containersListSlice.actions;
const containerListSlice = containersListSlice.reducer;

export { containerListSlice as default, fetchContainersList, resetContainersList };
