import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const createcontainer = createAsyncThunk(
  "storage/Objectstore/createcontainer",
  async (newObjectData, { rejectWithValue }) => {
    try {
      const response = await api.post("/cinder/container/create_container?refresh=false", newObjectData, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const ObjectStoreSlice = createSlice({
  name: "ObjectStore",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetObjectStoreList: (state) => {
      state.items = [];
      state.status = "idle";
    },
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
      state.items = [];
    }
  },
  extraReducers: (builder) => {
    builder.addCase(createcontainer.pending, (state) => {
      state.status = "loading";
    }).addCase(createcontainer.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(createcontainer.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetObjectStoreList,
  resetStatus
} = ObjectStoreSlice.actions;
const volumeCreateContainerSlice = ObjectStoreSlice.reducer;

export { createcontainer, volumeCreateContainerSlice as default, resetObjectStoreList, resetStatus };
