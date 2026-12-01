import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchAvailabilityZones = createAsyncThunk(
  "availability/fetchAvailabilityZones",
  async (dataItemType = { refresh: false }, { rejectWithValue }) => {
    try {
      const response = await api.get("/nova/availability_zones", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);
const availabilityZonesSlice = createSlice({
  name: "availabilityZones",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetAvailabilityZonesState: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAvailabilityZones.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchAvailabilityZones.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
      state.error = null;
    }).addCase(fetchAvailabilityZones.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetAvailabilityZonesState } = availabilityZonesSlice.actions;
const availabilityZonesSlice_default = availabilityZonesSlice.reducer;

export { availabilityZonesSlice_default as default, fetchAvailabilityZones, resetAvailabilityZonesState };
