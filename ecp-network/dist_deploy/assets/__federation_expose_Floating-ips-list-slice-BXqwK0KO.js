import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: {
    floatingIPList: null,
    poolsList: null,
    fipAssociatePortList: null
  },
  status: {
    floatingIPListStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    poolListStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    allocateIPStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    associateStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    fetchAssociateIPStatus: "idle",
    disassociateStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    releaseIPStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    releaseAllipStatus: "idle"
    // 'idle' | 'loading' | 'succeeded' | 'failed'
  },
  error: null
};
const fetchFloatingIpsList = createAsyncThunk(
  "floatingIps/fetchList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/floating-ips", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Floating IPs data"
      );
    }
  }
);
const fetchFloatingIpPoolList = createAsyncThunk(
  "floatingIps/fetchPoolList",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/floating-ips/pools", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
          //  accept: 'application/json;charset=utf-8',
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Floating IPs pool data"
      );
    }
  }
);
const allocateIP = createAsyncThunk(
  "floatingIps/allocateIP",
  async (allocateIpPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/allocate",
        allocateIpPayload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const fetchFIpAssociatePorts = createAsyncThunk(
  "floatingIps/fetchFIpAssociatePorts",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/neutron/floating-ips/associate/ports", {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
          //  accept: 'application/json;charset=utf-8',
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Floating IPs pool data"
      );
    }
  }
);
const associateFIpbyAddrss = createAsyncThunk(
  "floatingIps/associateIP",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/associate",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const disassociateFIpbyAddrss = createAsyncThunk(
  "floatingIps/disassociateFIp",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/disassociate",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const releaseFIp = createAsyncThunk(
  "floatingIps/releaseFIP",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/release",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const bulkReleaseFIp = createAsyncThunk(
  "floatingIps/releaseBulkIP",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/neutron/floating-ips/release/bulk",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const floatingIpsListSlice = createSlice({
  name: "floatingIpsList",
  initialState,
  reducers: {
    resetFloatingIpsList: (state) => {
      state.items = {
        floatingIPList: null,
        poolsList: null,
        fipAssociatePortList: null
      };
      state.status = {
        floatingIPListStatus: "idle",
        poolListStatus: "idle",
        allocateIPStatus: "idle",
        associateStatus: "idle",
        fetchAssociateIPStatus: "idle",
        disassociateStatus: "idle",
        releaseIPStatus: "idle",
        releaseAllipStatus: "idle"
      };
    },
    resetFloatingIPpageStatus: (state) => {
      state.status.allocateIPStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchFloatingIpsList.pending, (state) => {
      state.status.floatingIPListStatus = "loading";
    }).addCase(fetchFloatingIpsList.fulfilled, (state, action) => {
      state.status.floatingIPListStatus = "succeeded";
      state.items.floatingIPList = action.payload;
    }).addCase(fetchFloatingIpsList.rejected, (state, action) => {
      state.status.floatingIPListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchFloatingIpPoolList.pending, (state) => {
      state.status.poolListStatus = "loading";
    }).addCase(fetchFloatingIpPoolList.fulfilled, (state, action) => {
      state.status.poolListStatus = "succeeded";
      state.items.poolsList = action.payload;
    }).addCase(fetchFloatingIpPoolList.rejected, (state, action) => {
      state.status.poolListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(allocateIP.pending, (state) => {
      state.status.allocateIPStatus = "loading";
    }).addCase(allocateIP.fulfilled, (state) => {
      state.status.allocateIPStatus = "succeeded";
    }).addCase(allocateIP.rejected, (state, action) => {
      state.status.allocateIPStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchFIpAssociatePorts.pending, (state) => {
      state.status.fetchAssociateIPStatus = "loading";
    }).addCase(fetchFIpAssociatePorts.fulfilled, (state, action) => {
      state.status.fetchAssociateIPStatus = "succeeded";
      state.items.fipAssociatePortList = action.payload;
    }).addCase(fetchFIpAssociatePorts.rejected, (state, action) => {
      state.status.fetchAssociateIPStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(associateFIpbyAddrss.pending, (state) => {
      state.status.associateStatus = "loading";
    }).addCase(associateFIpbyAddrss.fulfilled, (state) => {
      state.status.associateStatus = "succeeded";
    }).addCase(associateFIpbyAddrss.rejected, (state, action) => {
      state.status.associateStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(disassociateFIpbyAddrss.pending, (state) => {
      state.status.disassociateStatus = "loading";
    }).addCase(disassociateFIpbyAddrss.fulfilled, (state) => {
      state.status.disassociateStatus = "succeeded";
    }).addCase(disassociateFIpbyAddrss.rejected, (state, action) => {
      state.status.disassociateStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(releaseFIp.pending, (state) => {
      state.status.releaseIPStatus = "loading";
    }).addCase(releaseFIp.fulfilled, (state) => {
      state.status.releaseIPStatus = "succeeded";
    }).addCase(releaseFIp.rejected, (state, action) => {
      state.status.releaseIPStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(bulkReleaseFIp.pending, (state) => {
      state.status.releaseAllipStatus = "loading";
    }).addCase(bulkReleaseFIp.fulfilled, (state) => {
      state.status.releaseAllipStatus = "succeeded";
    }).addCase(bulkReleaseFIp.rejected, (state, action) => {
      state.status.releaseAllipStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetFloatingIpsList } = floatingIpsListSlice.actions;
const floatingIpsListSlice_default = floatingIpsListSlice.reducer;

export { allocateIP, associateFIpbyAddrss, bulkReleaseFIp, floatingIpsListSlice_default as default, disassociateFIpbyAddrss, fetchFIpAssociatePorts, fetchFloatingIpPoolList, fetchFloatingIpsList, releaseFIp, resetFloatingIpsList };
