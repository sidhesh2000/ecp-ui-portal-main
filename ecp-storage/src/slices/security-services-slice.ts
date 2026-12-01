import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";
import type {
  bulkDelSecSrvcsPayload,
  DataItemType,
  editPayloadType,
  security_service_id,
  securityservicesCreatePayload,
  SecurityServicesInitialStateType,
} from "../pages/security-services/type/security-services-types";

// Api calls
// fethcing security services list
export const fetchsecurityServicesList = createAsyncThunk(
  "securityServices/fetchList", // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/security/security_services", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(
        error.response.data || "Failed to fetch Security Services data"
      );
    }
  }
);

//Security services details
export const fetchdetailsSecurityServices = createAsyncThunk(
  "securityServices/detailsList",
  async (security_service_id: security_service_id, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/shares/security/${security_service_id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to read Security Services details"
      );
    }
  }
);

//fetch security servuces types
export const fetchSecurityServicesTypes = createAsyncThunk(
  "securityServices/types",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(
        "/shares/security/security_services/types",
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to fetch Security Services types."
      );
    }
  }
);

//Security services create
export const createSecurityServices = createAsyncThunk(
  "securityServices/create",
  async (payload: securityservicesCreatePayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/security/security_services",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to edit Security Services."
      );
    }
  }
);

//Security services edit
export const editSecurityServices = createAsyncThunk(
  "securityServices/edit",
  async (
    { security_service_id, payload }: editPayloadType,
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        `/shares/security/${security_service_id}/edit`,
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to edit Security Services."
      );
    }
  }
);

//Security services single delete
export const securityServicesSingleDelete = createAsyncThunk(
  "securityServices/delete",
  async (security_service_id: security_service_id, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/shares/security/${security_service_id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to delete Security Service"
      );
    }
  }
);

//Security services bulk delete
export const securityServicesBulkDelete = createAsyncThunk(
  "securityServices/bulkDelete",
  async (payload: bulkDelSecSrvcsPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/security/security_services/delete",
        payload,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Failed to delete Security Services."
      );
    }
  }
);

const initialState: SecurityServicesInitialStateType = {
  items: {
    securityServicesList: null,
    securityServicesDetails: null,
    securityServicesTypes: null,
  },
  status: {
    securityServicesListStatus: "idle",
    sslDetailsStatus: "idle",
    secServcCreateStatus: "idle",
    secServcEditStatus: "idle",
    secServcTypesStatus: "idle",
    secServcSingleDeleteStatus: "idle",
    secServcBulkDeleteStatus: "idle",
  },
  error: null,
};
const securityServicesSlice = createSlice({
  name: "securityServices",
  initialState: initialState,
  reducers: {
    resetSecurityServices: (state) => {
      state.items = {
        securityServicesList: null,
        securityServicesDetails: null,
        securityServicesTypes: null,
      };
      state.status = {
        securityServicesListStatus: "idle",
        sslDetailsStatus: "idle",
        secServcCreateStatus: "idle",
        secServcEditStatus: "idle",
        secServcTypesStatus: "idle",
        secServcSingleDeleteStatus: "idle",
        secServcBulkDeleteStatus: "idle",
      };
    },
  },
  extraReducers: (builder) => {
    builder
      //security services list
      .addCase(fetchsecurityServicesList.pending, (state) => {
        state.status.securityServicesListStatus = "loading";
      })
      .addCase(fetchsecurityServicesList.fulfilled, (state, action) => {
        state.items.securityServicesList = action.payload; // The data returned by the payloadCreator
        state.status.securityServicesListStatus = "succeeded";
      })
      .addCase(fetchsecurityServicesList.rejected, (state, action) => {
        state.status.securityServicesListStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      //security services details
      .addCase(fetchdetailsSecurityServices.pending, (state) => {
        state.status.sslDetailsStatus = "loading";
      })
      .addCase(fetchdetailsSecurityServices.fulfilled, (state, action) => {
        state.items.securityServicesDetails = action.payload; // The data returned by the payloadCreator
        state.status.sslDetailsStatus = "succeeded";
      })
      .addCase(fetchdetailsSecurityServices.rejected, (state, action) => {
        state.status.sslDetailsStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      //fetch security services types
      .addCase(fetchSecurityServicesTypes.pending, (state) => {
        state.status.secServcTypesStatus = "loading";
      })
      .addCase(fetchSecurityServicesTypes.fulfilled, (state, action) => {
        state.items.securityServicesTypes = action.payload; // The data returned by the payloadCreator
        state.status.secServcTypesStatus = "succeeded";
      })
      .addCase(fetchSecurityServicesTypes.rejected, (state, action) => {
        state.status.secServcTypesStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      //security services create
      .addCase(createSecurityServices.pending, (state) => {
        state.status.secServcCreateStatus = "loading";
      })
      .addCase(createSecurityServices.fulfilled, (state) => {
        state.status.secServcCreateStatus = "succeeded";
      })
      .addCase(createSecurityServices.rejected, (state, action) => {
        state.status.secServcCreateStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      //security services edit
      .addCase(editSecurityServices.pending, (state) => {
        state.status.secServcEditStatus = "loading";
      })
      .addCase(editSecurityServices.fulfilled, (state) => {
        state.status.secServcEditStatus = "succeeded";
      })
      .addCase(editSecurityServices.rejected, (state, action) => {
        state.status.secServcEditStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      //security services single delete
      .addCase(securityServicesSingleDelete.pending, (state) => {
        state.status.secServcSingleDeleteStatus = "loading";
      })
      .addCase(securityServicesSingleDelete.fulfilled, (state) => {
        state.status.secServcSingleDeleteStatus = "succeeded";
      })
      .addCase(securityServicesSingleDelete.rejected, (state, action) => {
        state.status.secServcSingleDeleteStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      //security services bulk delete
      .addCase(securityServicesBulkDelete.pending, (state) => {
        state.status.secServcBulkDeleteStatus = "loading";
      })
      .addCase(securityServicesBulkDelete.fulfilled, (state) => {
        state.status.secServcBulkDeleteStatus = "succeeded";
      })
      .addCase(securityServicesBulkDelete.rejected, (state, action) => {
        state.status.secServcBulkDeleteStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      });
  },
});

export const { resetSecurityServices } = securityServicesSlice.actions;
export default securityServicesSlice.reducer;
