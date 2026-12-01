import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Types
export interface ShareTypeType {
  id: string;
  name: string;
}

export interface ShareTypeByGroupType {
  id: string;
  name: string;
  visibility: string;
  network_handling_enabled: boolean;
}

export interface ShareTypesResponse {
  data: ShareTypeType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

export interface ShareTypesByGroupTypeResponse {
  data: ShareTypeByGroupType[];
  status?: { code: number; message: string };
  error?: string | null;
}

export interface AvailabilityZoneType {
  name: string;
}

export interface AvailabilityZonesResponse {
  data: AvailabilityZoneType[];
  status?: { code: number; message: string };
  error?: string | null;
}

// Async thunk for fetching share types
export const fetchShareTypes = createAsyncThunk(
  'shareTypes/fetchShareTypes',
  async (dataItemType: { refresh?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/shares/share_types', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk for fetching share types by share group type ID
export const fetchShareTypesByGroupType = createAsyncThunk(
  'shareTypes/fetchShareTypesByGroupType',
  async ({ shareGroupTypeId, refresh }: { shareGroupTypeId: string; refresh?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/shares/groups/share_group_types/${shareGroupTypeId}/share_types`, {
        params: { refresh },
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunk for fetching availability zones
export const fetchAvailabilityZones = createAsyncThunk(
  'shareTypes/fetchAvailabilityZones',
  async (dataItemType: { refresh?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.get('/shares/shares/availability_zones', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Initial state
const initialState = {
  items: [] as ShareTypeType[],
  status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
  error: null as string | null,
  meta: null as any,
  shareTypesByGroupType: [] as ShareTypeByGroupType[],
  shareTypesByGroupTypeStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
  shareTypesByGroupTypeError: null as string | null,
  availabilityZones: [] as AvailabilityZoneType[],
  availabilityZonesStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
  availabilityZonesError: null as string | null
};

// Slice
const shareTypesSlice = createSlice({
  name: 'shareTypes',
  initialState,
  reducers: {
    clearShareTypesErrors: (state) => {
      state.error = null;
    },
    resetShareTypes: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
      state.meta = null;
    },
    clearShareTypesByGroupTypeErrors: (state) => {
      state.shareTypesByGroupTypeError = null;
    },
    resetShareTypesByGroupType: (state) => {
      state.shareTypesByGroupType = [];
      state.shareTypesByGroupTypeStatus = 'idle';
      state.shareTypesByGroupTypeError = null;
    },
    clearAvailabilityZonesErrors: (state) => {
      state.availabilityZonesError = null;
    },
    resetAvailabilityZones: (state) => {
      state.availabilityZones = [];
      state.availabilityZonesStatus = 'idle';
      state.availabilityZonesError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Share Types
      .addCase(fetchShareTypes.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchShareTypes.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.data || [];
        state.meta = action.payload.meta || null;
      })
      .addCase(fetchShareTypes.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      // Fetch Share Types by Group Type
      .addCase(fetchShareTypesByGroupType.pending, (state) => {
        state.shareTypesByGroupTypeStatus = 'loading';
        state.shareTypesByGroupTypeError = null;
      })
      .addCase(fetchShareTypesByGroupType.fulfilled, (state, action) => {
        state.shareTypesByGroupTypeStatus = 'succeeded';
        state.shareTypesByGroupType = action.payload.data || [];
      })
      .addCase(fetchShareTypesByGroupType.rejected, (state, action) => {
        state.shareTypesByGroupTypeStatus = 'failed';
        state.shareTypesByGroupTypeError = action.payload as string;
      })
      // Fetch Availability Zones
      .addCase(fetchAvailabilityZones.pending, (state) => {
        state.availabilityZonesStatus = 'loading';
        state.availabilityZonesError = null;
      })
      .addCase(fetchAvailabilityZones.fulfilled, (state, action) => {
        state.availabilityZonesStatus = 'succeeded';
        state.availabilityZones = action.payload.data || [];
      })
      .addCase(fetchAvailabilityZones.rejected, (state, action) => {
        state.availabilityZonesStatus = 'failed';
        state.availabilityZonesError = action.payload as string;
      });
  }
});

export const { 
  clearShareTypesErrors, 
  resetShareTypes, 
  clearShareTypesByGroupTypeErrors, 
  resetShareTypesByGroupType, 
  clearAvailabilityZonesErrors, 
  resetAvailabilityZones 
} = shareTypesSlice.actions;

export default shareTypesSlice.reducer;