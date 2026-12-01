import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  createVolumeStatus: "idle",
  createVolumeError: null
};
const createVolume = createAsyncThunk(
  "storage/createVolume",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/cinder/create_volume", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const createVolumeSlice = createSlice({
  name: "createVolume",
  initialState,
  reducers: {
    resetCreateVolume: (state) => {
      state.createVolumeStatus = "idle";
      state.createVolumeError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(createVolume.pending, (state) => {
      state.createVolumeStatus = "loading";
    }).addCase(createVolume.fulfilled, (state) => {
      state.createVolumeStatus = "succeeded";
    }).addCase(createVolume.rejected, (state, action) => {
      state.createVolumeStatus = "failed";
      state.createVolumeError = action.payload || action.error.message;
    });
  }
});
const { resetCreateVolume } = createVolumeSlice.actions;
const createVolumeSlice_default = createVolumeSlice.reducer;

export { createVolume, createVolumeSlice_default as default, resetCreateVolume };
