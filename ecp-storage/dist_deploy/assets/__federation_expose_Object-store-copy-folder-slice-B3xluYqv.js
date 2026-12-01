import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const CopyFolder = createAsyncThunk(
  "storage/Objectstore/container/copyfolder",
  async (obj, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("dst_container", obj.dst_container);
      if (obj.dst_name) {
        formData.append("dst_name", obj.dst_name);
      }
      const response = await api.post(`cinder/containers/${obj.containerName}/objects/${obj.folderPath}/copy`, formData, {
        headers: {
          "Content-Type": "application/json;",
          "accept": "application/json;"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const ObjectStoreCopyFolderSlice = createSlice({
  name: "ObjectStore/copyfolder",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetCopyFolder: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(CopyFolder.pending, (state) => {
      state.status = "loading";
    }).addCase(CopyFolder.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(CopyFolder.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetCopyFolder
} = ObjectStoreCopyFolderSlice.actions;
const objectStoreCopyFolderSlice = ObjectStoreCopyFolderSlice.reducer;

export { CopyFolder, objectStoreCopyFolderSlice as default, resetCopyFolder };
