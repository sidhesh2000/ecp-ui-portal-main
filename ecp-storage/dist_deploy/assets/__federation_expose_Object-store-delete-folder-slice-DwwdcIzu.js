import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const deleteFolder = createAsyncThunk(
  "storage/Objectstore/container/deletefolder",
  async (deleteObjectData, { rejectWithValue }) => {
    console.log(deleteObjectData, "inslice dltobj");
    try {
      const response = await api.delete(`cinder/containers/${deleteObjectData.containerName}/objects${deleteObjectData?.folder_name}`, {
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
const ObjectStoreDeleteFolderSlice = createSlice({
  name: "ObjectStore/deletefolder",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetDeleteFolder: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(deleteFolder.pending, (state) => {
      state.status = "loading";
    }).addCase(deleteFolder.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(deleteFolder.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetDeleteFolder
} = ObjectStoreDeleteFolderSlice.actions;
const objectStoreDeleteFolderSlice = ObjectStoreDeleteFolderSlice.reducer;

export { objectStoreDeleteFolderSlice as default, deleteFolder, resetDeleteFolder };
