import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchVolumeList = createAsyncThunk(
  "storage/VolumeList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const refreshParam = dataItemType.refresh !== void 0 ? dataItemType.refresh : false;
      const response = await api.post(`/cinder/volumes?refresh=${refreshParam}`, dataItemType, {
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
const volumeListSlice = createSlice({
  name: "volumeList",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetVolumeList: (state) => {
      state.items = [];
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchVolumeList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchVolumeList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchVolumeList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetVolumeList
} = volumeListSlice.actions;
const volumeListSlice_default = volumeListSlice.reducer;

export { volumeListSlice_default as default, fetchVolumeList, resetVolumeList };
