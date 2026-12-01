import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchVolumeGroupDetails = createAsyncThunk(
  "storage/VolumeGroupDetails",
  async ({ groupId }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/groups/${groupId}`, {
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
const volumeGroupDetailsSlice = createSlice({
  name: "volumeGroupDetails",
  initialState: {
    items: null,
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0,
    subTab: 0
  },
  reducers: {
    resetVolumeGroupDetails: (state) => {
      state.items = null;
      state.status = "idle";
      state.mainTab = 0;
      state.subTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchVolumeGroupDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchVolumeGroupDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchVolumeGroupDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetVolumeGroupDetails,
  setSliceMainTab,
  setSliceSubTab
} = volumeGroupDetailsSlice.actions;
const volumeGroupDetailsSlice_default = volumeGroupDetailsSlice.reducer;

export { volumeGroupDetailsSlice_default as default, fetchVolumeGroupDetails, resetVolumeGroupDetails, setSliceMainTab, setSliceSubTab };
