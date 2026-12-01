import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface dataItemType {
  instanceId: string;
  force?: boolean;
}

interface ServerPortsParams {
  serverId: string;
}

// ---------------------------------------------------------------------------
// Repeat-call guard for fetchInterfaceList.

const MIN_GAP_MS = 2000;
const inFlight = new Set<string>();
const lastFinishedAt = new Map<string, number>();

export const fetchInterfaceList = createAsyncThunk(
  'compute/interfaceList', // Action type prefix
  async (dataItem: dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/nova/servers/' + dataItem?.instanceId + '/interfaces', {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    } finally {
      inFlight.delete(dataItem.instanceId);
      lastFinishedAt.set(dataItem.instanceId, Date.now());
    }
  },
  {
    condition: (dataItem) => {
      const id = dataItem?.instanceId;
      if (!id) return false;
      const blocked =
        inFlight.has(id) ||
        (!dataItem.force && Date.now() - (lastFinishedAt.get(id) ?? 0) < MIN_GAP_MS);
      if (blocked) {
        // TEMP: remove once the source of the repeat calls is found. The stack shows who is calling.
       
        return false;
      }
      inFlight.add(id);
      return true;
    },
  }
);

// New thunk for fetching server ports using POST method
export const fetchServerPorts = createAsyncThunk(
  'compute/fetchServerPorts',
  async (params: ServerPortsParams, { rejectWithValue }) => {
    try {
      const response = await api.post(`/nova/fip/${params.serverId}`, {}, {
        withCredentials: true,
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

interface InterfaceState {
  items: any;
  serverPorts: any; // New state for server ports
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: InterfaceState = {
  items: [],
  serverPorts: null,
  status: 'idle',
  error: null,
};

const computeInterfaceListSlice = createSlice({
  name: "computeInterfaceList",
  initialState,
  reducers: {
    resetInterfaceDetail: (state) => {
      state.items = [];
      state.serverPorts = null;
      state.status = 'idle';
      state.error = null;
    },
    resetServerPorts: (state) => {
      state.serverPorts = null;
    }
  },
  extraReducers: (builder) => {
    builder
      
      .addCase(fetchInterfaceList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchInterfaceList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchInterfaceList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as string;
      })
      
      // New fetchServerPorts reducers
      .addCase(fetchServerPorts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchServerPorts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.serverPorts = action.payload; // Store the entire response
      })
      .addCase(fetchServerPorts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as string;
        state.serverPorts = {
          data: { ports: [] },
          status: { code: 500, message: "Failed to fetch ports" },
          error: state.error
        };
      });
  }
});

export const {
  resetInterfaceDetail,
  resetServerPorts
} = computeInterfaceListSlice.actions;

export default computeInterfaceListSlice.reducer;