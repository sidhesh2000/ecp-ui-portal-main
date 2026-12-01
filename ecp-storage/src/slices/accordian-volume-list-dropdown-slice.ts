import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {  
  per_page?: number;
  refresh?: boolean;
  
}

export const fetchAccFormVolumeList = createAsyncThunk(
  'storage/accordianVolumeList',
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/volumes?refresh=false`, dataItemType)
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const fetchVolumeSummary = createAsyncThunk(
    'portal/dashboard/volumeSummary', // Action type prefix
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get('/cinder/volume_summary',
                { params: dataItemType }, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

const accordianFormVolumeListSlice = createSlice({
  name: "accordianFormVolumeListSlice",
  initialState: {
    volumesListOptionsitems: [],
    volumesListOptionsStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeSummary: {},
    volumeSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeSummaryError: null,
    error: null,
    
  },
  reducers: {
    resetAccordianFormVolumeList: (state) => {
      state.volumesListOptionsitems = []
      state.volumesListOptionsStatus = 'idle',
      state.volumeSummaryStatus = 'idle';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccFormVolumeList.pending, (state) => {
        state.volumesListOptionsStatus = 'loading';
      })
      .addCase(fetchAccFormVolumeList.fulfilled, (state, action) => {
        state.volumesListOptionsStatus = 'succeeded';
        state.volumesListOptionsitems = action.payload;
      })
      .addCase(fetchAccFormVolumeList.rejected, (state, action) => {
        state.volumesListOptionsStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })

    // Fetch volume summary
          .addCase(fetchVolumeSummary.pending, (state) => {
              state.volumeSummaryStatus = 'loading';
          })
          .addCase(fetchVolumeSummary.fulfilled, (state, action) => {
              state.volumeSummaryStatus = 'succeeded';
              state.volumeSummary = action.payload; // The data returned by the payloadCreator
          })
          .addCase(fetchVolumeSummary.rejected, (state, action) => {
              state.volumeSummaryStatus = 'failed';
              state.volumeSummaryError = (action.payload || action.error.message) as any; // Use custom payload or default error message
          });
  }
});

export const {
  resetAccordianFormVolumeList
} = accordianFormVolumeListSlice.actions;
export default accordianFormVolumeListSlice.reducer;