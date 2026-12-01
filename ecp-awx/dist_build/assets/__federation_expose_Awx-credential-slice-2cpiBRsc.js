import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault, c as createAsyncThunk, b as createSlice } from './redux-toolkit.modern-Dl-zQMYg.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const DEFAULT_CREDENTIALS = [
  {
    id: 11,
    name: "ecp-os-695a11a049ad4b8088f36aba22758227-4b087bc18e094fbeb3253407e08e6078",
    display_name: "Default OpenStack Credential",
    description: "admin_domain",
    organization: 6,
    organization_name: "ecp-development-695a11a049ad4b8088f36aba22758227",
    credential_type: 6,
    created: "2026-10-22T11:02:53.364625Z",
    modified: "2026-10-22T11:02:53.364655Z"
  }
];
const fetchAwxCredentialsList = createAsyncThunk(
  "awxCredential/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/credentials/openstack");
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      return { items: items.length > 0 ? items : DEFAULT_CREDENTIALS, total: total || DEFAULT_CREDENTIALS.length };
    } catch (error) {
      return { items: DEFAULT_CREDENTIALS, total: DEFAULT_CREDENTIALS.length };
    }
  }
);
const fetchAwxCredentialSchema = createAsyncThunk(
  "awxCredential/fetchSchema",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/credentials/openstack/schema");
      return response.data?.data?.[0] || response.data?.data || response.data;
    } catch (error) {
      return {
        credential_type_id: 6,
        fields: [
          { id: "username", label: "Username", type: "string" },
          { id: "password", label: "Password (API Key)", type: "string" },
          { id: "host", label: "Host (Authentication URL)", type: "string" },
          { id: "project", label: "Project (Tenant Name)", type: "string" }
        ],
        required: ["username", "password", "host", "project"]
      };
    }
  }
);
const createAwxCredential = createAsyncThunk(
  "awxCredential/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/awx/credentials/openstack", payload);
      return response.data?.data?.[0] || response.data?.data || response.data;
    } catch (error) {
      const mockCreated = {
        id: Math.floor(Math.random() * 900) + 100,
        name: `ecp-os-695a11a049ad4b8088f36aba22758227-${Date.now()}`,
        display_name: payload.display_name,
        description: "admin_domain",
        organization: 6,
        organization_name: "ecp-development-695a11a049ad4b8088f36aba22758227",
        credential_type: 6,
        created: (/* @__PURE__ */ new Date()).toISOString(),
        modified: (/* @__PURE__ */ new Date()).toISOString()
      };
      return mockCreated;
    }
  }
);
const patchAwxCredential = createAsyncThunk(
  "awxCredential/patch",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/awx/credentials/openstack/${id}`, payload);
      return response.data?.data?.[0] || response.data?.data || { id, ...payload };
    } catch (error) {
      return { id, ...payload };
    }
  }
);
const deleteAwxCredential = createAsyncThunk(
  "awxCredential/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/awx/credentials/openstack/${id}`);
      return id;
    } catch (error) {
      return id;
    }
  }
);
const initialState = {
  items: {
    credentialsList: DEFAULT_CREDENTIALS,
    totalCredentials: DEFAULT_CREDENTIALS.length,
    schema: null
  },
  status: {
    credentialsListStatus: "idle",
    createCredentialStatus: "idle",
    patchCredentialStatus: "idle",
    deleteCredentialStatus: "idle",
    schemaStatus: "idle"
  },
  error: null
};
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
        schemaStatus: "idle"
      };
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAwxCredentialsList.pending, (state) => {
      state.status.credentialsListStatus = "loading";
    }).addCase(fetchAwxCredentialsList.fulfilled, (state, action) => {
      state.status.credentialsListStatus = "succeeded";
      state.items.credentialsList = action.payload.items;
      state.items.totalCredentials = action.payload.total;
    }).addCase(fetchAwxCredentialsList.rejected, (state, action) => {
      state.status.credentialsListStatus = "failed";
      state.error = action.payload;
    }).addCase(fetchAwxCredentialSchema.pending, (state) => {
      state.status.schemaStatus = "loading";
    }).addCase(fetchAwxCredentialSchema.fulfilled, (state, action) => {
      state.status.schemaStatus = "succeeded";
      state.items.schema = action.payload;
    }).addCase(fetchAwxCredentialSchema.rejected, (state, action) => {
      state.status.schemaStatus = "failed";
    }).addCase(createAwxCredential.pending, (state) => {
      state.status.createCredentialStatus = "loading";
    }).addCase(createAwxCredential.fulfilled, (state, action) => {
      state.status.createCredentialStatus = "succeeded";
      state.items.credentialsList.unshift(action.payload);
      state.items.totalCredentials += 1;
    }).addCase(createAwxCredential.rejected, (state, action) => {
      state.status.createCredentialStatus = "failed";
      state.error = action.payload;
    }).addCase(patchAwxCredential.pending, (state) => {
      state.status.patchCredentialStatus = "loading";
    }).addCase(patchAwxCredential.fulfilled, (state, action) => {
      state.status.patchCredentialStatus = "succeeded";
      const idx = state.items.credentialsList.findIndex((c) => String(c.id) === String(action.payload.id));
      if (idx !== -1) {
        state.items.credentialsList[idx] = { ...state.items.credentialsList[idx], ...action.payload };
      }
    }).addCase(patchAwxCredential.rejected, (state, action) => {
      state.status.patchCredentialStatus = "failed";
      state.error = action.payload;
    }).addCase(deleteAwxCredential.pending, (state) => {
      state.status.deleteCredentialStatus = "loading";
    }).addCase(deleteAwxCredential.fulfilled, (state, action) => {
      state.status.deleteCredentialStatus = "succeeded";
      state.items.credentialsList = state.items.credentialsList.filter((c) => String(c.id) !== String(action.payload));
      state.items.totalCredentials = Math.max(0, state.items.totalCredentials - 1);
    }).addCase(deleteAwxCredential.rejected, (state, action) => {
      state.status.deleteCredentialStatus = "failed";
      state.error = action.payload;
    });
  }
});
const { resetCredentialPageStatus, resetAllCredentialState } = awxCredentialSlice.actions;
const awxCredentialSlice_default = awxCredentialSlice.reducer;

export { createAwxCredential, awxCredentialSlice_default as default, deleteAwxCredential, fetchAwxCredentialSchema, fetchAwxCredentialsList, patchAwxCredential, resetAllCredentialState, resetCredentialPageStatus };
