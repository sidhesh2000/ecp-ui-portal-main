import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  networkId?: string,
  portId?: string | Array<string>
}

interface PortType {
  network_id: string
  name: string
  admin_state_up: boolean,
  ip_mode: string,
  subnet_id: string
  fixed_ip: string
  mac_address: string
  port_security_enabled: boolean,
  vnic_type: string
  security_groups: [""]
}

interface PortsState {
  items: any | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  createdItems: any | null;
  createStatus: "idle" | "loading" | "succeeded" | "failed";
  createError: string | null;
  editedItems: any | null;
  editStatus: "idle" | "loading" | "succeeded" | "failed";
  editError: string | null;
  deletedItemsBulk: any | null;
  deleteStatusBulk: "idle" | "loading" | "succeeded" | "failed";
  deleteErrorBulk: string | null;
  deletedItems: any | null;
  deleteStatus: "idle" | "loading" | "succeeded" | "failed";
  deleteError: string | null;
  securityItems: any | null;
  securityStatus: "idle" | "loading" | "succeeded" | "failed";
  securityError: string | null;
}

// Initial State
const initialState: PortsState = {
  items: null,
  status: "idle",
  error: null,
  createdItems: null,
  createStatus: "idle",
  createError: null,
  editedItems: null,
  editStatus: "idle",
  editError: null,
  deletedItemsBulk: null,
  deleteStatusBulk: "idle",
  deleteErrorBulk: null,
  deletedItems: null,
  deleteStatus: "idle",
  deleteError: null,
  securityItems: null,
  securityStatus: "idle",
  securityError: null,
}

export const fetchPortsList = createAsyncThunk(
  'network/PortsList', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/neutron/ports/' + dataItemType?.networkId, {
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

export const createPort = createAsyncThunk(
  'network/CreatePort', // Action type prefix
  async (createPortData: PortType, { rejectWithValue }) => {
    try {
      const response = await api.post('/neutron/create_port', createPortData, {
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

export const editPort = createAsyncThunk(
  'network/EditPort', // Action type prefix
  async (editPortData: PortType & { portId: string }, { rejectWithValue }) => {
    try {
      const { portId, ...payload } = editPortData; // Extract portId from payload
      const response = await api.post('/neutron/edit_port/' + portId, payload, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deletePort = createAsyncThunk(
  'network/DeletePort', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.delete('/neutron/port/' + dataItemType?.portId, {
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

export const deletePortBulk = createAsyncThunk(
  'network/DeletePortBulk', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post('/neutron/ports/delete', {
        port_ids: dataItemType?.portId
      }, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchSecurityGroupList = createAsyncThunk(
  'network/FetchSecurityGroups', // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/neutron/security-groups?refresh=true', {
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

const portsListSlice = createSlice({
  name: "portsList",
  initialState: initialState,
  reducers: {
    resetPortsList: (state) => {
      state.items = []
      state.error = null,
        state.status = 'idle'
      state.createdItems = []
      state.createError = null,
        state.createStatus = 'idle'
      state.editedItems = []
      state.editError = null,
        state.editStatus = 'idle'
      state.deletedItems = []
      state.deleteError = null,
        state.deleteStatus = 'idle'
      state.deletedItemsBulk = []
      state.deleteErrorBulk = null,
        state.deleteStatusBulk = 'idle'
      state.securityItems = []
      state.securityError = null,
        state.securityStatus = 'idle'
    },
    resetCreateStatus: (state) => {
      state.createStatus = 'idle'
      state.createError = null
    },
    resetEditStatus: (state) => {
      state.editStatus = 'idle'
      state.editError = null
    },
    resetDeleteStatus: (state) => {
      state.deleteStatus = 'idle'
      state.deleteError = null,
        state.deleteErrorBulk = null,
        state.deleteStatusBulk = 'idle'
    },

  },
  extraReducers: (builder) => {
    builder
      //Port List
      .addCase(fetchPortsList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchPortsList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchPortsList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      // Create port
      .addCase(createPort.pending, (state) => {
        state.createStatus = 'loading';
      })
      .addCase(createPort.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createdItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(createPort.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      //Update Ports
      .addCase(editPort.pending, (state) => {
        state.editStatus = 'loading';
      })
      .addCase(editPort.fulfilled, (state, action) => {
        state.editStatus = 'succeeded';
        state.editedItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(editPort.rejected, (state, action) => {
        state.editStatus = 'failed';
        state.editError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      // Delete Port
      .addCase(deletePort.pending, (state) => {
        state.deleteStatus = 'loading';
      })
      .addCase(deletePort.fulfilled, (state, action) => {
        state.deleteStatus = 'succeeded';
        state.deletedItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(deletePort.rejected, (state, action) => {
        state.deleteStatus = 'failed';
        state.deleteError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      // Bulk Delete Port
      .addCase(deletePortBulk.pending, (state) => {
        state.deleteStatusBulk = 'loading';
      })
      .addCase(deletePortBulk.fulfilled, (state, action) => {
        state.deleteStatusBulk = 'succeeded';
        state.deletedItemsBulk = action.payload; // The data returned by the payloadCreator
      })
      .addCase(deletePortBulk.rejected, (state, action) => {
        state.deleteStatusBulk = 'failed';
        state.deleteErrorBulk = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })
      // Securiry Group List
      .addCase(fetchSecurityGroupList.pending, (state) => {
        state.securityStatus = 'loading';
      })
      .addCase(fetchSecurityGroupList.fulfilled, (state, action) => {
        state.securityStatus = 'succeeded';
        state.securityItems = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchSecurityGroupList.rejected, (state, action) => {
        state.securityStatus = 'failed';
        state.securityError = (action.payload || action.error.message) as any; // Use custom payload or default error message
      });
  }
});

export const {
  resetPortsList,
  resetCreateStatus,
  resetEditStatus,
  resetDeleteStatus
} = portsListSlice.actions;
export default portsListSlice.reducer;