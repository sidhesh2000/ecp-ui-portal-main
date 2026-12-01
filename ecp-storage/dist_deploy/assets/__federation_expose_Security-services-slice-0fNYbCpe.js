import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchsecurityServicesList = createAsyncThunk(
  "securityServices/fetchList",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/security/security_services", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response.data || "Failed to fetch Security Services data"
      );
    }
  }
);
const fetchdetailsSecurityServices = createAsyncThunk(
  "securityServices/detailsList",
  async (security_service_id, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/shares/security/${security_service_id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to read Security Services details"
      );
    }
  }
);
const fetchSecurityServicesTypes = createAsyncThunk(
  "securityServices/types",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(
        "/shares/security/security_services/types",
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Security Services types."
      );
    }
  }
);
const createSecurityServices = createAsyncThunk(
  "securityServices/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/security/security_services",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to edit Security Services."
      );
    }
  }
);
const editSecurityServices = createAsyncThunk(
  "securityServices/edit",
  async ({ security_service_id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/shares/security/${security_service_id}/edit`,
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to edit Security Services."
      );
    }
  }
);
const securityServicesSingleDelete = createAsyncThunk(
  "securityServices/delete",
  async (security_service_id, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/shares/security/${security_service_id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to delete Security Service"
      );
    }
  }
);
const securityServicesBulkDelete = createAsyncThunk(
  "securityServices/bulkDelete",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/security/security_services/delete",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || "Failed to delete Security Services."
      );
    }
  }
);
const initialState = {
  items: {
    securityServicesList: null,
    securityServicesDetails: null,
    securityServicesTypes: null
  },
  status: {
    securityServicesListStatus: "idle",
    sslDetailsStatus: "idle",
    secServcCreateStatus: "idle",
    secServcEditStatus: "idle",
    secServcTypesStatus: "idle",
    secServcSingleDeleteStatus: "idle",
    secServcBulkDeleteStatus: "idle"
  },
  error: null
};
const securityServicesSlice = createSlice({
  name: "securityServices",
  initialState,
  reducers: {
    resetSecurityServices: (state) => {
      state.items = {
        securityServicesList: null,
        securityServicesDetails: null,
        securityServicesTypes: null
      };
      state.status = {
        securityServicesListStatus: "idle",
        sslDetailsStatus: "idle",
        secServcCreateStatus: "idle",
        secServcEditStatus: "idle",
        secServcTypesStatus: "idle",
        secServcSingleDeleteStatus: "idle",
        secServcBulkDeleteStatus: "idle"
      };
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchsecurityServicesList.pending, (state) => {
      state.status.securityServicesListStatus = "loading";
    }).addCase(fetchsecurityServicesList.fulfilled, (state, action) => {
      state.items.securityServicesList = action.payload;
      state.status.securityServicesListStatus = "succeeded";
    }).addCase(fetchsecurityServicesList.rejected, (state, action) => {
      state.status.securityServicesListStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchdetailsSecurityServices.pending, (state) => {
      state.status.sslDetailsStatus = "loading";
    }).addCase(fetchdetailsSecurityServices.fulfilled, (state, action) => {
      state.items.securityServicesDetails = action.payload;
      state.status.sslDetailsStatus = "succeeded";
    }).addCase(fetchdetailsSecurityServices.rejected, (state, action) => {
      state.status.sslDetailsStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(fetchSecurityServicesTypes.pending, (state) => {
      state.status.secServcTypesStatus = "loading";
    }).addCase(fetchSecurityServicesTypes.fulfilled, (state, action) => {
      state.items.securityServicesTypes = action.payload;
      state.status.secServcTypesStatus = "succeeded";
    }).addCase(fetchSecurityServicesTypes.rejected, (state, action) => {
      state.status.secServcTypesStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(createSecurityServices.pending, (state) => {
      state.status.secServcCreateStatus = "loading";
    }).addCase(createSecurityServices.fulfilled, (state) => {
      state.status.secServcCreateStatus = "succeeded";
    }).addCase(createSecurityServices.rejected, (state, action) => {
      state.status.secServcCreateStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(editSecurityServices.pending, (state) => {
      state.status.secServcEditStatus = "loading";
    }).addCase(editSecurityServices.fulfilled, (state) => {
      state.status.secServcEditStatus = "succeeded";
    }).addCase(editSecurityServices.rejected, (state, action) => {
      state.status.secServcEditStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(securityServicesSingleDelete.pending, (state) => {
      state.status.secServcSingleDeleteStatus = "loading";
    }).addCase(securityServicesSingleDelete.fulfilled, (state) => {
      state.status.secServcSingleDeleteStatus = "succeeded";
    }).addCase(securityServicesSingleDelete.rejected, (state, action) => {
      state.status.secServcSingleDeleteStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(securityServicesBulkDelete.pending, (state) => {
      state.status.secServcBulkDeleteStatus = "loading";
    }).addCase(securityServicesBulkDelete.fulfilled, (state) => {
      state.status.secServcBulkDeleteStatus = "succeeded";
    }).addCase(securityServicesBulkDelete.rejected, (state, action) => {
      state.status.secServcBulkDeleteStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetSecurityServices } = securityServicesSlice.actions;
const securityServicesSlice_default = securityServicesSlice.reducer;

export { createSecurityServices, securityServicesSlice_default as default, editSecurityServices, fetchSecurityServicesTypes, fetchdetailsSecurityServices, fetchsecurityServicesList, resetSecurityServices, securityServicesBulkDelete, securityServicesSingleDelete };
