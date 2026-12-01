import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault, c as createAsyncThunk, b as createSlice } from './redux-toolkit.modern-Dl-zQMYg.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchAwxCredentialsList = createAsyncThunk(
  "awxCredential/fetchList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/credentials/openstack", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      return { items: Array.isArray(items) ? items : [], total: total || 0 };
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch OpenStack credentials";
      return rejectWithValue(msg);
    }
  }
);
const fetchAwxCredentialSchema = createAsyncThunk(
  "awxCredential/fetchSchema",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/credentials/openstack/schema", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to fetch OpenStack credential schema";
      return rejectWithValue(msg);
    }
  }
);
const createAwxCredential = createAsyncThunk(
  "awxCredential/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/awx/credentials/openstack", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to create OpenStack credential";
      return rejectWithValue(msg);
    }
  }
);
const patchAwxCredential = createAsyncThunk(
  "awxCredential/patch",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/awx/credentials/openstack/${id}`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      const data = response.data?.data?.[0] || response.data?.data || { id, ...payload };
      return data;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to update OpenStack credential";
      return rejectWithValue(msg);
    }
  }
);
const deleteAwxCredential = createAsyncThunk(
  "awxCredential/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/awx/credentials/openstack/${id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8"
        }
      });
      return id;
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to delete OpenStack credential";
      return rejectWithValue(msg);
    }
  }
);
const initialState = {
  items: {
    credentialsList: [],
    totalCredentials: 0,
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
      state.items.credentialsList = [];
      state.items.totalCredentials = 0;
      state.items.schema = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAwxCredentialsList.pending, (state) => {
      state.status.credentialsListStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxCredentialsList.fulfilled, (state, action) => {
      state.status.credentialsListStatus = "succeeded";
      state.items.credentialsList = action.payload.items || [];
      state.items.totalCredentials = action.payload.total || 0;
    }).addCase(fetchAwxCredentialsList.rejected, (state, action) => {
      state.status.credentialsListStatus = "failed";
      state.items.credentialsList = [];
      state.items.totalCredentials = 0;
      state.error = action.payload || action.error?.message;
    }).addCase(fetchAwxCredentialSchema.pending, (state) => {
      state.status.schemaStatus = "loading";
      state.error = null;
    }).addCase(fetchAwxCredentialSchema.fulfilled, (state, action) => {
      state.status.schemaStatus = "succeeded";
      state.items.schema = action.payload;
    }).addCase(fetchAwxCredentialSchema.rejected, (state, action) => {
      state.status.schemaStatus = "failed";
      state.error = action.payload || action.error?.message;
    }).addCase(createAwxCredential.pending, (state) => {
      state.status.createCredentialStatus = "loading";
      state.error = null;
    }).addCase(createAwxCredential.fulfilled, (state, action) => {
      state.status.createCredentialStatus = "succeeded";
      if (action.payload) {
        state.items.credentialsList.unshift(action.payload);
        state.items.totalCredentials += 1;
      }
    }).addCase(createAwxCredential.rejected, (state, action) => {
      state.status.createCredentialStatus = "failed";
      state.error = action.payload || action.error?.message;
    }).addCase(patchAwxCredential.pending, (state) => {
      state.status.patchCredentialStatus = "loading";
      state.error = null;
    }).addCase(patchAwxCredential.fulfilled, (state, action) => {
      state.status.patchCredentialStatus = "succeeded";
      if (action.payload) {
        const idx = state.items.credentialsList.findIndex((c) => String(c.id) === String(action.payload.id));
        if (idx !== -1) {
          state.items.credentialsList[idx] = { ...state.items.credentialsList[idx], ...action.payload };
        }
      }
    }).addCase(patchAwxCredential.rejected, (state, action) => {
      state.status.patchCredentialStatus = "failed";
      state.error = action.payload || action.error?.message;
    }).addCase(deleteAwxCredential.pending, (state) => {
      state.status.deleteCredentialStatus = "loading";
      state.error = null;
    }).addCase(deleteAwxCredential.fulfilled, (state, action) => {
      state.status.deleteCredentialStatus = "succeeded";
      state.items.credentialsList = state.items.credentialsList.filter((c) => String(c.id) !== String(action.payload));
      state.items.totalCredentials = Math.max(0, state.items.totalCredentials - 1);
    }).addCase(deleteAwxCredential.rejected, (state, action) => {
      state.status.deleteCredentialStatus = "failed";
      state.error = action.payload || action.error?.message;
    });
  }
});
const { resetCredentialPageStatus, resetAllCredentialState } = awxCredentialSlice.actions;
const awxCredentialSlice_default = awxCredentialSlice.reducer;

export { createAwxCredential, awxCredentialSlice_default as default, deleteAwxCredential, fetchAwxCredentialSchema, fetchAwxCredentialsList, patchAwxCredential, resetAllCredentialState, resetCredentialPageStatus };
