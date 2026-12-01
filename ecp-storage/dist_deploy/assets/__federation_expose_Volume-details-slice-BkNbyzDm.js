import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchVolumeDetails = createAsyncThunk(
  "storage/VolumeDetails",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/volumes/${params.volumeId}`, {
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
const fetchVolumeEncryptionDetails = createAsyncThunk(
  "storage/VolumeEncryptionDetails",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get(`/cinder/volumes/${params.volumeId}/encryption-details`, {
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
const volumeDetailsSlice = createSlice({
  name: "volumeDetails",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    encryptionDetails: [],
    encryptionStatus: "idle",
    encryptionError: null,
    mainTab: 0,
    subTab: 0
  },
  reducers: {
    resetVolumeDetails: (state) => {
      state.items = [];
      state.status = "idle";
      state.encryptionDetails = [];
      state.encryptionStatus = "idle";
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
    builder.addCase(fetchVolumeDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchVolumeDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchVolumeDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchVolumeEncryptionDetails.pending, (state) => {
      state.encryptionStatus = "loading";
    }).addCase(fetchVolumeEncryptionDetails.fulfilled, (state, action) => {
      state.encryptionStatus = "succeeded";
      state.encryptionDetails = action.payload;
    }).addCase(fetchVolumeEncryptionDetails.rejected, (state, action) => {
      state.encryptionStatus = "failed";
      state.encryptionError = action.payload || action.error.message;
    });
  }
});
const { resetVolumeDetails, setSliceMainTab, setSliceSubTab } = volumeDetailsSlice.actions;
const volumeDetailsSlice_default = volumeDetailsSlice.reducer;

export { volumeDetailsSlice_default as default, fetchVolumeDetails, fetchVolumeEncryptionDetails, resetVolumeDetails, setSliceMainTab, setSliceSubTab, volumeDetailsSlice };
