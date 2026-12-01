import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const downloadFolder = createAsyncThunk(
  "storage/Objectstore/container/downloadfolder",
  async (ObjectData, { rejectWithValue }) => {
    try {
      const cleanFolderPath = ObjectData?.folder_path?.replace(/\/+/g, "/").replace(/^\//, "") || "";
      const response = await api.get(
        `/cinder/containers/${ObjectData?.containerName}/objects/${cleanFolderPath}/download`,
        {
          responseType: "blob",
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/octet-stream"
          }
        }
      );
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const pathParts = ObjectData?.folder_path?.split("/") || [];
      const filename = pathParts[pathParts.length - 1] || "download";
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return {
        status: {
          message: `Successfully downloaded ${filename}`
        }
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const ObjectStoreDownloadFolderSlice = createSlice({
  name: "ObjectStore/copyfolder",
  initialState: {
    items: null,
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetDownloadFolder: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(downloadFolder.pending, (state) => {
      state.status = "loading";
    }).addCase(downloadFolder.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(downloadFolder.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetDownloadFolder
} = ObjectStoreDownloadFolderSlice.actions;
const objectStoreDownloadFolderSlice = ObjectStoreDownloadFolderSlice.reducer;

export { objectStoreDownloadFolderSlice as default, downloadFolder, resetDownloadFolder };
