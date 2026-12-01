import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const Deletecontainer = createAsyncThunk(
  "storage/Objectstore/deletecontainer",
  async (containerName, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/cinder/containers/${containerName}`, {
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
const ObjectStoreDeleteSlice = createSlice({
  name: "ObjectStoreDelete",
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
    builder.addCase(Deletecontainer.pending, (state) => {
      state.status = "loading";
    }).addCase(Deletecontainer.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(Deletecontainer.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetObjectStoreList,
  resetStatus
} = ObjectStoreDeleteSlice.actions;
const volumeDeleteContainerSlice = ObjectStoreDeleteSlice.reducer;

export { Deletecontainer, volumeDeleteContainerSlice as default, resetObjectStoreList, resetStatus };
