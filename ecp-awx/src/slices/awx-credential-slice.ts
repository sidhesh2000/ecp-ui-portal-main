// @ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

export interface AwxCredential {
  id: number;
  name: string;
  display_name?: string;
  description?: string;
  organization: number;
  organization_name?: string;
  credential_type: number | string;
  kind?: string;
  username?: string;
  password?: string;
  token?: string;
  ssh_key_data?: string;
  ssh_key_sign?: string;
  ssh_key_unlock?: string;
  become_method?: string;
  become_username?: string;
  become_password?: string;
  created: string;
  modified: string;
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const CREDENTIALS_URL = "/awx/credentials";
const CREDENTIAL_TYPES_URL = "/awx/credential-types";

// Credential kind used by the unified credentials API.
// Confirm the exact value via GET /awx/credential-types.
export const ECP_CREDENTIAL_KIND = "openstack";

const JSON_HEADERS = {
  "Content-Type": "application/json;charset=utf-8",
  accept: "application/json;charset=utf-8",
};

// Handles both the old error shape and the 422 validation shape:
// { data: [], status: { code, message }, error: { type, details: [{ msg, loc }] } }
const getErrorMessage = (error: any, fallback: string) => {
  const data = error?.response?.data;
  const detail = data?.error?.details;
  const detailMsg = detail
    ? `${detail.loc?.slice(1).join(".") || "request"}: ${detail.msg}`
    : null;

  return (
    detailMsg ||
    data?.error?.details ||
    data?.message ||
    (typeof data?.error === "string" ? data.error : null) ||
    data?.status?.message ||
    error?.message ||
    fallback
  );
};

// ─── ASYNC THUNKS ─────────────────────────────────────────────────────────────

// GET /awx/credentials
export const fetchAwxCredentialsList = createAsyncThunk(
  "awxCredential/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(CREDENTIALS_URL, {
        params: { page: 1, page_size: 25, kind: ECP_CREDENTIAL_KIND },
        headers: JSON_HEADERS,
      });
      const raw = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const items = Array.isArray(raw) ? raw : [];
      const total = response.data?.meta?.total ?? items.length;
      return { items, total: total || 0 };
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch ECP credentials"));
    }
  }
);

// GET /awx/credential-types
export const fetchAwxCredentialTypes = createAsyncThunk(
  "awxCredential/fetchTypes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(CREDENTIAL_TYPES_URL, {
        headers: JSON_HEADERS,
      });
      const data = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      return Array.isArray(data) ? data : [];
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch credential types"));
    }
  }
);

// GET /awx/credential-types/{kind}/schema
export const fetchAwxCredentialSchema = createAsyncThunk(
  "awxCredential/fetchSchema",
  async (kind: string = ECP_CREDENTIAL_KIND, { rejectWithValue }) => {
    try {
      const response = await api.get(`${CREDENTIAL_TYPES_URL}/${kind}/schema`, {
        headers: JSON_HEADERS,
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch ECP credential schema"));
    }
  }
);

// GET /awx/credentials/{credential_id}
export const fetchAwxCredentialDetails = createAsyncThunk(
  "awxCredential/fetchDetails",
  async (credential_id: number | string, { rejectWithValue }) => {
    try {
      const response = await api.get(`${CREDENTIALS_URL}/${credential_id}`, {
        headers: JSON_HEADERS,
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch credential details"));
    }
  }
);

// POST /awx/credentials
export const createAwxCredential = createAsyncThunk(
  "awxCredential/create",
  async (
    payload: {
      credential_type: string;
      name: string;
      description?: string;
      username?: string;
      password?: string;
      token?: string;
      ssh_key_data?: string;
      ssh_key_sign?: string;
      ssh_key_unlock?: string;
      become_method?: string;
      become_username?: string;
      become_password?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(CREDENTIALS_URL, payload, {
        headers: JSON_HEADERS,
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, "Failed to create credential"));
    }
  }
);

// PATCH /awx/credentials/{credential_id}
export const patchAwxCredential = createAsyncThunk(
  "awxCredential/patch",
  async (
    { id, payload }: { id: number | string; payload: { name?: string; description?: string; username?: string; password?: string; token?: string; ssh_key_data?: string; ssh_key_sign?: string; ssh_key_unlock?: string; become_method?: string; become_username?: string; become_password?: string } },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patch(`${CREDENTIALS_URL}/${id}`, payload, {
        headers: JSON_HEADERS,
      });
      const data = response.data?.data?.[0] || response.data?.data || { id, ...payload };
      return data;
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, "Failed to update credential"));
    }
  }
);

// DELETE /awx/credentials/{credential_id}
export const deleteAwxCredential = createAsyncThunk(
  "awxCredential/delete",
  async (id: number | string, { rejectWithValue }) => {
    try {
      await api.delete(`${CREDENTIALS_URL}/${id}`, { headers: JSON_HEADERS });
      return id;
    } catch (error: any) {
      return rejectWithValue(getErrorMessage(error, "Failed to delete ECP credential"));
    }
  }
);

// ─── INITIAL STATE ────────────────────────────────────────────────────────────

const initialState = {
  items: {
    credentialsList: [] as AwxCredential[],
    totalCredentials: 0,
    schema: null as any,
    credentialDetails: null as any,
    credentialTypes: [] as any[],
  },
  status: {
    credentialsListStatus: "idle",
    createCredentialStatus: "idle",
    patchCredentialStatus: "idle",
    deleteCredentialStatus: "idle",
    schemaStatus: "idle",
    credentialDetailsStatus: "idle",
    credentialTypesStatus: "idle",
  },
  error: null as any,
};

// ─── SLICE ────────────────────────────────────────────────────────────────────

const awxCredentialSlice = createSlice({
  name: "awxCredential",
  initialState,
  reducers: {
    resetCredentialPageStatus: (state) => {
      state.status.createCredentialStatus = "idle";
      state.status.patchCredentialStatus = "idle";
      state.status.deleteCredentialStatus = "idle";
      state.error = null;
    },
    resetAllCredentialState: (state) => {
      state.status = {
        credentialsListStatus: "idle",
        createCredentialStatus: "idle",
        patchCredentialStatus: "idle",
        deleteCredentialStatus: "idle",
        schemaStatus: "idle",
      };
      state.items.credentialsList = [];
      state.items.totalCredentials = 0;
      state.items.schema = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchAwxCredentialsList.pending, (state) => {
        state.status.credentialsListStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxCredentialsList.fulfilled, (state, action) => {
        state.status.credentialsListStatus = "succeeded";
        state.items.credentialsList = action.payload.items || [];
        state.items.totalCredentials = action.payload.total || 0;
      })
      .addCase(fetchAwxCredentialsList.rejected, (state, action) => {
        state.status.credentialsListStatus = "failed";
        state.items.credentialsList = [];
        state.items.totalCredentials = 0;
        state.error = action.payload || action.error?.message;
      })

      // Fetch Schema
      .addCase(fetchAwxCredentialSchema.pending, (state) => {
        state.status.schemaStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxCredentialSchema.fulfilled, (state, action) => {
        state.status.schemaStatus = "succeeded";
        state.items.schema = action.payload;
      })
      .addCase(fetchAwxCredentialSchema.rejected, (state, action) => {
        state.status.schemaStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Credential Details
      .addCase(fetchAwxCredentialDetails.pending, (state) => {
        state.status.credentialDetailsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxCredentialDetails.fulfilled, (state, action) => {
        state.status.credentialDetailsStatus = "succeeded";
        state.items.credentialDetails = action.payload;
      })
      .addCase(fetchAwxCredentialDetails.rejected, (state, action) => {
        state.status.credentialDetailsStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Credential Types
      .addCase(fetchAwxCredentialTypes.pending, (state) => {
        state.status.credentialTypesStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxCredentialTypes.fulfilled, (state, action) => {
        state.status.credentialTypesStatus = "succeeded";
        state.items.credentialTypes = action.payload;
      })
      .addCase(fetchAwxCredentialTypes.rejected, (state, action) => {
        state.status.credentialTypesStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Create Credential
      .addCase(createAwxCredential.pending, (state) => {
        state.status.createCredentialStatus = "loading";
        state.error = null;
      })
      .addCase(createAwxCredential.fulfilled, (state, action) => {
        state.status.createCredentialStatus = "succeeded";
        if (action.payload) {
          state.items.credentialsList.unshift(action.payload);
          state.items.totalCredentials += 1;
        }
      })
      .addCase(createAwxCredential.rejected, (state, action) => {
        state.status.createCredentialStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Patch Credential
      .addCase(patchAwxCredential.pending, (state) => {
        state.status.patchCredentialStatus = "loading";
        state.error = null;
      })
      .addCase(patchAwxCredential.fulfilled, (state, action) => {
        state.status.patchCredentialStatus = "succeeded";
        if (action.payload) {
          const idx = state.items.credentialsList.findIndex(
            (c) => String(c.id) === String(action.payload.id)
          );
          if (idx !== -1) {
            state.items.credentialsList[idx] = {
              ...state.items.credentialsList[idx],
              ...action.payload,
            };
          }
        }
      })
      .addCase(patchAwxCredential.rejected, (state, action) => {
        state.status.patchCredentialStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Delete Credential
      .addCase(deleteAwxCredential.pending, (state) => {
        state.status.deleteCredentialStatus = "loading";
        state.error = null;
      })
      .addCase(deleteAwxCredential.fulfilled, (state, action) => {
        state.status.deleteCredentialStatus = "succeeded";
        state.items.credentialsList = state.items.credentialsList.filter(
          (c) => String(c.id) !== String(action.payload)
        );
        state.items.totalCredentials = Math.max(0, state.items.totalCredentials - 1);
      })
      .addCase(deleteAwxCredential.rejected, (state, action) => {
        state.status.deleteCredentialStatus = "failed";
        state.error = action.payload || action.error?.message;
      });
  },
});

export const { resetCredentialPageStatus, resetAllCredentialState } = awxCredentialSlice.actions;
export default awxCredentialSlice.reducer;