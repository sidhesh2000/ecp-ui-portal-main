import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchFlavorList = createAsyncThunk(
  "flavor/fetchFlavorList",
  async (dataItemType = { refresh: false }, { rejectWithValue }) => {
    try {
      const response = await api.get("/flavors/flavors", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);
const flavorSlice = createSlice({
  name: "flavors",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetFlavorState: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchFlavorList.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchFlavorList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
      state.error = null;
    }).addCase(fetchFlavorList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetFlavorState } = flavorSlice.actions;
const flavorSlice_default = flavorSlice.reducer;

export { flavorSlice_default as default, fetchFlavorList, resetFlavorState };
