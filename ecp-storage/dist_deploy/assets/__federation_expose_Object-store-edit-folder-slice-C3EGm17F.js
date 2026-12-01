import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const EditFolder = createAsyncThunk(
  "storage/Objectstore/container/editfolder",
  async (obj, { rejectWithValue }) => {
    console.log("folderpath for edit:", obj.folderPath);
    try {
      const formData = new FormData();
      formData.append("file", obj.file);
      const response = await api.post(`cinder/containers/${obj.containerName}/objects/${obj.folderPath}/edit`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "accept": "application/json;"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const ObjectStoreEditFolderSlice = createSlice({
  name: "ObjectStore/editfolder",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetEditFolder: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(EditFolder.pending, (state) => {
      state.status = "loading";
    }).addCase(EditFolder.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(EditFolder.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetEditFolder
} = ObjectStoreEditFolderSlice.actions;
const objectStoreEditFolderSlice = ObjectStoreEditFolderSlice.reducer;

export { EditFolder, objectStoreEditFolderSlice as default, resetEditFolder };
