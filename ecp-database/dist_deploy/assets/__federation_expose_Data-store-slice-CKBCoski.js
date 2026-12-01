import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: {
    datastoreList: null,
    localities: []
  },
  status: {
    datastoreListStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    localitiesStatus: "idle"
  },
  error: null
};
const fetchDatastoreList = createAsyncThunk(
  "configGroups/fetchDatastoreList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/datastore_versions", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch datastore list"
      );
    }
  }
);
const fetchDbLocalities = createAsyncThunk(
  "datastore/fetchLocalities",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/instance_create_options", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      const payload = response.data?.data ?? response.data;
      return payload?.localities ?? [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch DB localities"
      );
    }
  }
);
const datastoreSlice = createSlice({
  name: "datastore",
  initialState,
  reducers: {
    resetDatastoreList: (state) => {
      state.items.datastoreList = null;
      state.status.datastoreListStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDatastoreList.pending, (state) => {
      state.status.datastoreListStatus = "loading";
    }).addCase(fetchDatastoreList.fulfilled, (state, action) => {
      state.status.datastoreListStatus = "succeeded";
      state.items.datastoreList = action.payload;
    }).addCase(fetchDatastoreList.rejected, (state, action) => {
      state.status.datastoreListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchDbLocalities.pending, (state) => {
      state.status.localitiesStatus = "loading";
    }).addCase(fetchDbLocalities.fulfilled, (state, action) => {
      state.status.localitiesStatus = "succeeded";
      state.items.localities = action.payload;
    }).addCase(fetchDbLocalities.rejected, (state, action) => {
      state.status.localitiesStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetDatastoreList } = datastoreSlice.actions;
const dataStoreSlice = datastoreSlice.reducer;

export { dataStoreSlice as default, fetchDatastoreList, fetchDbLocalities, resetDatastoreList };
