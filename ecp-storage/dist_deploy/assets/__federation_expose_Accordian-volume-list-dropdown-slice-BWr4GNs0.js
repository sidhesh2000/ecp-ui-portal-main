import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchAccFormVolumeList = createAsyncThunk(
  "storage/accordianVolumeList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/volumes?refresh=false`, dataItemType);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const fetchVolumeSummary = createAsyncThunk(
  "portal/dashboard/volumeSummary",
  // Action type prefix
  async (dataItemType, rejectWithValue) => {
    try {
      const response = await api.get(
        "/cinder/volume_summary",
        { params: dataItemType },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const accordianFormVolumeListSlice = createSlice({
  name: "accordianFormVolumeListSlice",
  initialState: {
    volumesListOptionsitems: [],
    volumesListOptionsStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeSummary: {},
    volumeSummaryStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeSummaryError: null,
    error: null
  },
  reducers: {
    resetAccordianFormVolumeList: (state) => {
      state.volumesListOptionsitems = [];
      state.volumesListOptionsStatus = "idle", state.volumeSummaryStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAccFormVolumeList.pending, (state) => {
      state.volumesListOptionsStatus = "loading";
    }).addCase(fetchAccFormVolumeList.fulfilled, (state, action) => {
      state.volumesListOptionsStatus = "succeeded";
      state.volumesListOptionsitems = action.payload;
    }).addCase(fetchAccFormVolumeList.rejected, (state, action) => {
      state.volumesListOptionsStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchVolumeSummary.pending, (state) => {
      state.volumeSummaryStatus = "loading";
    }).addCase(fetchVolumeSummary.fulfilled, (state, action) => {
      state.volumeSummaryStatus = "succeeded";
      state.volumeSummary = action.payload;
    }).addCase(fetchVolumeSummary.rejected, (state, action) => {
      state.volumeSummaryStatus = "failed";
      state.volumeSummaryError = action.payload || action.error.message;
    });
  }
});
const {
  resetAccordianFormVolumeList
} = accordianFormVolumeListSlice.actions;
const accordianVolumeListDropdownSlice = accordianFormVolumeListSlice.reducer;

export { accordianVolumeListDropdownSlice as default, fetchAccFormVolumeList, fetchVolumeSummary, resetAccordianFormVolumeList };
