import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";
import type {
  allocateIpType,
  AssociateIPPayload,
  DataItemType,
  DisassociatePayload,
  FIpsInitialStateType,
  releaseBulkFIPPayload,
  releaseFIPPayload,
} from "../pages/instances/associate-disssociate-modal/type/floating-ip-types"

//Initial State
const initialState: FIpsInitialStateType = {
  items: {
    floatingIPList: null,
    poolsList: null,
    fipAssociatePortList: null,
  },
  status: {
    floatingIPListStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    poolListStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    allocateIPStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    associateStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    fetchAssociateIPStatus: "idle",
    disassociateStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    releaseIPStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    releaseAllipStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  },
  error: null,
};

// Api calls
//fething floating IP list table data
export const fetchFloatingIpsList = createAsyncThunk(
  "floatingIps/fetchList", // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/floating-ips", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(
        error.response.data || "Failed to fetch Floating IPs data"
      );
    }
  }
);

//fethcing accordion floating ip pools data
export const fetchFloatingIpPoolList = createAsyncThunk(
  "floatingIps/fetchPoolList", // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/floating-ips/pools", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          //  accept: 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(
        error.response.data || "Failed to fetch Floating IPs pool data"
      );
    }
  }
);

//allocate floating IP from pool accordion

export const allocateIP = createAsyncThunk(
  "floatingIps/allocateIP",
  async (allocateIpPayload: allocateIpType, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/allocate",
        allocateIpPayload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

// fetch floating ip associate ports
export const fetchFIpAssociatePorts = createAsyncThunk(
  "floatingIps/fetchFIpAssociatePorts", // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/floating-ips/associate/ports", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          //  accept: 'application/json;charset=utf-8',
        },
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(
        error.response.data || "Failed to fetch Floating IPs pool data"
      );
    }
  }
);

//associate FIp by IP address POST call
export const associateFIpbyAddrss = createAsyncThunk(
  "floatingIps/associateIP",
  async (payload: AssociateIPPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/associate",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

//disassociate FIp by IP address POST call
export const disassociateFIpbyAddrss = createAsyncThunk(
  "floatingIps/disassociateFIp",
  async (payload: DisassociatePayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/disassociate",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

//release single Fip by IP address POST call
export const releaseFIp = createAsyncThunk(
  "floatingIps/releaseFIP",
  async (payload: releaseFIPPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/release",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

//release multiple Fip by IP address POST call
export const bulkReleaseFIp = createAsyncThunk(
  "floatingIps/releaseBulkIP",
  async (payload: releaseBulkFIPPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/release/bulk",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

const floatingIpsListSlice = createSlice({
  name: "floatingIpsList",
  initialState: initialState,
  reducers: {
    resetFloatingIpsList: (state) => {
      state.items = {
        floatingIPList: null,
        poolsList: null,
        fipAssociatePortList: null,
      };
      state.status = {
        floatingIPListStatus: "idle",
        poolListStatus: "idle",
        allocateIPStatus: "idle",
        associateStatus: "idle",
        fetchAssociateIPStatus: "idle",
        disassociateStatus: "idle",
        releaseIPStatus: "idle",
        releaseAllipStatus: "idle",
      };
    },
    resetFloatingIPpageStatus: (state) => {
      state.status.allocateIPStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      //listing floating ip list
      .addCase(fetchFloatingIpsList.pending, (state) => {
        state.status.floatingIPListStatus = "loading";
      })
      .addCase(fetchFloatingIpsList.fulfilled, (state, action) => {
        state.status.floatingIPListStatus = "succeeded";
        state.items.floatingIPList = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchFloatingIpsList.rejected, (state, action) => {
        state.status.floatingIPListStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //listing pools for floating ip
      .addCase(fetchFloatingIpPoolList.pending, (state) => {
        state.status.poolListStatus = "loading";
      })
      .addCase(fetchFloatingIpPoolList.fulfilled, (state, action) => {
        state.status.poolListStatus = "succeeded";
        state.items.poolsList = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchFloatingIpPoolList.rejected, (state, action) => {
        state.status.poolListStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //allocating floating IP
      .addCase(allocateIP.pending, (state) => {
        state.status.allocateIPStatus = "loading";
      })
      .addCase(allocateIP.fulfilled, (state) => {
        state.status.allocateIPStatus = "succeeded";
      })
      .addCase(allocateIP.rejected, (state, action) => {
        state.status.allocateIPStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //fetch floating IP associate list
      .addCase(fetchFIpAssociatePorts.pending, (state) => {
        state.status.fetchAssociateIPStatus = "loading";
      })
      .addCase(fetchFIpAssociatePorts.fulfilled, (state, action) => {
        state.status.fetchAssociateIPStatus = "succeeded";
        state.items.fipAssociatePortList = action.payload;
      })
      .addCase(fetchFIpAssociatePorts.rejected, (state, action) => {
        state.status.fetchAssociateIPStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //associate floating IP
      .addCase(associateFIpbyAddrss.pending, (state) => {
        state.status.associateStatus = "loading";
      })
      .addCase(associateFIpbyAddrss.fulfilled, (state) => {
        state.status.associateStatus = "succeeded";
      })
      .addCase(associateFIpbyAddrss.rejected, (state, action) => {
        state.status.associateStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //disassociate floating IP
      .addCase(disassociateFIpbyAddrss.pending, (state) => {
        state.status.disassociateStatus = "loading";
      })
      .addCase(disassociateFIpbyAddrss.fulfilled, (state) => {
        state.status.disassociateStatus = "succeeded";
      })
      .addCase(disassociateFIpbyAddrss.rejected, (state, action) => {
        state.status.disassociateStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //release floating IP
      .addCase(releaseFIp.pending, (state) => {
        state.status.releaseIPStatus = "loading";
      })
      .addCase(releaseFIp.fulfilled, (state) => {
        state.status.releaseIPStatus = "succeeded";
      })
      .addCase(releaseFIp.rejected, (state, action) => {
        state.status.releaseIPStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //release bulk floating IP
      .addCase(bulkReleaseFIp.pending, (state) => {
        state.status.releaseAllipStatus = "loading";
      })
      .addCase(bulkReleaseFIp.fulfilled, (state) => {
        state.status.releaseAllipStatus = "succeeded";
      })
      .addCase(bulkReleaseFIp.rejected, (state, action) => {
        state.status.releaseAllipStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      });
  },
});

export const { resetFloatingIpsList } = floatingIpsListSlice.actions;
export default floatingIpsListSlice.reducer;
