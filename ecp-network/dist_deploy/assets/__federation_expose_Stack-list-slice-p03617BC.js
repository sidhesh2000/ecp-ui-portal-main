import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchStackList = createAsyncThunk(
  "orchestration/stacks",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(
        "/orchestration/stacks?refresh=" + dataItemType?.refresh,
        dataItemType,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const stackListSlice = createSlice({
  name: "StackList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetStackList: (state) => {
      state.items = [];
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchStackList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchStackList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchStackList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetStackList
} = stackListSlice.actions;
const stackListSlice_default = stackListSlice.reducer;

export { stackListSlice_default as default, fetchStackList, resetStackList };
