import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchContainerObjects = createAsyncThunk(
  "storage/ContainerObjects",
  // @ts-ignore
  async (params, { rejectWithValue }) => {
    try {
      const { containerName, path } = params;
      const url = path ? `/cinder/containers/${containerName}?path=${encodeURIComponent(path)}` : `/cinder/containers/${containerName}`;
      const response = await api.get(url, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const containerObjectsSlice = createSlice({
  name: "containerObjects",
  initialState: {
    items: [],
    containerInfo: null,
    currentPath: "",
    status: "idle",
    error: null
  },
  reducers: {
    // @ts-ignore
    resetContainerObjects: (state) => {
      state.items = [];
      state.containerInfo = null;
      state.currentPath = "";
      state.status = "idle";
      state.error = null;
    },
    // @ts-ignore
    setCurrentPath: (state, action) => {
      state.currentPath = action.payload;
    }
  },
  // @ts-ignore
  extraReducers: (builder) => {
    builder.addCase(fetchContainerObjects.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchContainerObjects.fulfilled, (state, action) => {
      state.status = "succeeded";
      let objects = [];
      let containerInfo = null;
      if (action.payload?.data?.objects) {
        objects = action.payload.data.objects;
        containerInfo = action.payload.data;
      } else if (action.payload?.objects) {
        objects = action.payload.objects;
        containerInfo = action.payload;
      } else if (Array.isArray(action.payload)) {
        objects = action.payload;
        containerInfo = { objects: action.payload };
      } else ;
      state.items = objects;
      state.containerInfo = containerInfo;
    }).addCase(fetchContainerObjects.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error;
    });
  }
});
const {
  resetContainerObjects,
  setCurrentPath
} = containerObjectsSlice.actions;
const containerObjectsSlice_default = containerObjectsSlice.reducer;

export { containerObjectsSlice_default as default, fetchContainerObjects, resetContainerObjects, setCurrentPath };
