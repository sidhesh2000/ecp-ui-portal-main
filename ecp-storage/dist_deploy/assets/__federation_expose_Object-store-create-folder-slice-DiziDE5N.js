import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const createFolder = createAsyncThunk(
  "storage/Objectstore/container/createfolder",
  async (newObjectData, { rejectWithValue }) => {
    try {
      const response = await api.post(`cinder/containers/${newObjectData.containerName}/folders`, newObjectData?.newFolderNameWithPath, {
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
const ObjectStoreCreateFolderSlice = createSlice({
  name: "ObjectStore/folder",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetCreateFolder: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(createFolder.pending, (state) => {
      state.status = "loading";
    }).addCase(createFolder.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(createFolder.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetCreateFolder
} = ObjectStoreCreateFolderSlice.actions;
const objectStoreCreateFolderSlice = ObjectStoreCreateFolderSlice.reducer;

export { createFolder, objectStoreCreateFolderSlice as default, resetCreateFolder };
