import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchShareTypes = createAsyncThunk(
  "shareTypes/fetchShareTypes",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/shares/share_types", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchShareTypesByGroupType = createAsyncThunk(
  "shareTypes/fetchShareTypesByGroupType",
  async ({ shareGroupTypeId, refresh }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/groups/share_group_types/${shareGroupTypeId}/share_types`, {
        params: { refresh },
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const fetchAvailabilityZones = createAsyncThunk(
  "shareTypes/fetchAvailabilityZones",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/shares/availability_zones", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const initialState = {
  items: [],
  status: "idle",
  error: null,
  meta: null,
  shareTypesByGroupType: [],
  shareTypesByGroupTypeStatus: "idle",
  shareTypesByGroupTypeError: null,
  availabilityZones: [],
  availabilityZonesStatus: "idle",
  availabilityZonesError: null
};
const shareTypesSlice = createSlice({
  name: "shareTypes",
  initialState,
  reducers: {
    clearShareTypesErrors: (state) => {
      state.error = null;
    },
    resetShareTypes: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
      state.meta = null;
    },
    clearShareTypesByGroupTypeErrors: (state) => {
      state.shareTypesByGroupTypeError = null;
    },
    resetShareTypesByGroupType: (state) => {
      state.shareTypesByGroupType = [];
      state.shareTypesByGroupTypeStatus = "idle";
      state.shareTypesByGroupTypeError = null;
    },
    clearAvailabilityZonesErrors: (state) => {
      state.availabilityZonesError = null;
    },
    resetAvailabilityZones: (state) => {
      state.availabilityZones = [];
      state.availabilityZonesStatus = "idle";
      state.availabilityZonesError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchShareTypes.pending, (state) => {
      state.status = "loading";
      state.error = null;
    }).addCase(fetchShareTypes.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload.data || [];
      state.meta = action.payload.meta || null;
    }).addCase(fetchShareTypes.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload;
    }).addCase(fetchShareTypesByGroupType.pending, (state) => {
      state.shareTypesByGroupTypeStatus = "loading";
      state.shareTypesByGroupTypeError = null;
    }).addCase(fetchShareTypesByGroupType.fulfilled, (state, action) => {
      state.shareTypesByGroupTypeStatus = "succeeded";
      state.shareTypesByGroupType = action.payload.data || [];
    }).addCase(fetchShareTypesByGroupType.rejected, (state, action) => {
      state.shareTypesByGroupTypeStatus = "failed";
      state.shareTypesByGroupTypeError = action.payload;
    }).addCase(fetchAvailabilityZones.pending, (state) => {
      state.availabilityZonesStatus = "loading";
      state.availabilityZonesError = null;
    }).addCase(fetchAvailabilityZones.fulfilled, (state, action) => {
      state.availabilityZonesStatus = "succeeded";
      state.availabilityZones = action.payload.data || [];
    }).addCase(fetchAvailabilityZones.rejected, (state, action) => {
      state.availabilityZonesStatus = "failed";
      state.availabilityZonesError = action.payload;
    });
  }
});
const {
  clearShareTypesErrors,
  resetShareTypes,
  clearShareTypesByGroupTypeErrors,
  resetShareTypesByGroupType,
  clearAvailabilityZonesErrors,
  resetAvailabilityZones
} = shareTypesSlice.actions;
const shareTypesSlice_default = shareTypesSlice.reducer;

export { clearAvailabilityZonesErrors, clearShareTypesByGroupTypeErrors, clearShareTypesErrors, shareTypesSlice_default as default, fetchAvailabilityZones, fetchShareTypes, fetchShareTypesByGroupType, resetAvailabilityZones, resetShareTypes, resetShareTypesByGroupType };
