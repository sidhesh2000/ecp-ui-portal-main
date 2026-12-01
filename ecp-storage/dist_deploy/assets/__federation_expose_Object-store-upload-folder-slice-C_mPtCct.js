import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const UploadFolder = createAsyncThunk(
  "storage/Objectstore/container/uploadfolder",
  async (obj, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("file", obj.file);
      formData.append("folder", obj.folder);
      formData.append("file_name", obj.file_name);
      const response = await api.post(`cinder/containers/${obj.containerName}/upload`, formData, {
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
const ObjectStoreUploadFolderSlice = createSlice({
  name: "ObjectStore/uploadfolder",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetUploadFolder: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(UploadFolder.pending, (state) => {
      state.status = "loading";
    }).addCase(UploadFolder.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(UploadFolder.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetUploadFolder
} = ObjectStoreUploadFolderSlice.actions;
const objectStoreUploadFolderSlice = ObjectStoreUploadFolderSlice.reducer;

export { UploadFolder, objectStoreUploadFolderSlice as default, resetUploadFolder };
