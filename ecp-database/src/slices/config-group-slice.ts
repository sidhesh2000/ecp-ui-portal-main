import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

export interface CreateConfigGroupPayload {
  name: string;
  datastore_type: string;
  datastore_version: string;
  description?: string;
  // Optional fallbacks for backward compatibility
  datastore_id?: string;
  datastore_version_id?: string;
}

export interface DeleteConfigGroupPayload {
  ids: string[];
}

export interface UpdateConfigGroupPayload {
  configuration_id: string;
  name: string;
  description: string;
}

export interface DuplicateConfigGroupPayload {
  configuration_id: string;
  name: string;
  description: string;
}

// ------------------------------------------------------------
// State – stores the full API response
// ------------------------------------------------------------
const initialState = {
  items: null as any,        // full response object { data: [...], meta, status }
  listStatus: 'idle',        // 'idle' | 'loading' | 'succeeded' | 'failed'
  createStatus: 'idle',
  deleteStatus: 'idle',
  updateStatus: 'idle',
  duplicateStatus: 'idle',
  error: null as string | null,
};

// ------------------------------------------------------------
// Async thunks – return full response
// ------------------------------------------------------------

interface FetchConfigGroupParams {
  refresh?: boolean;
  page?: number;
  per_page?: number;
  sort?: string;
}
export const fetchConfigGroupList = createAsyncThunk(
  "configGroups/fetchList",
  async (payload: FetchConfigGroupParams = {}, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/configuration_groups", {
        params: payload,
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to fetch");
    }
  }
);
export const createConfigGroup = createAsyncThunk(
  "configGroups/create",
  async (payload: CreateConfigGroupPayload, { rejectWithValue }) => {
    try {
      const body = {
        name: payload.name,
        datastore_type: payload.datastore_type || payload.datastore_id || "",
        datastore_version: payload.datastore_version || payload.datastore_version_id || "",
        description: payload.description || "",
      };
      const response = await api.post("/trove/configuration_groups", body, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

// Deletes each configuration group via:
//   DELETE /trove/configuration_groups/{configuration_group_id}
export const deleteConfigGroup = createAsyncThunk(
  "configGroups/delete",
  async (payload: DeleteConfigGroupPayload, { rejectWithValue }) => {
    try {
      // Execute DELETE request for each configuration_group_id in payload
      const deletePromises = payload.ids.map((configuration_group_id) =>
        api.delete(`/trove/configuration_groups/${configuration_group_id}`, {
          headers: { "Content-Type": "application/json;charset=utf-8" },
        })
      );
      const results = await Promise.all(deletePromises);
      return results[0]?.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

// Update configuration group via:
//   PUT /trove/configuration_groups/{configuration_id}
export const updateConfigGroup = createAsyncThunk(
  "configGroups/update",
  async (payload: UpdateConfigGroupPayload, { rejectWithValue }) => {
    try {
      const response = await api.put(
        `/trove/configuration_groups/${payload.configuration_id}`,
        {
          name: payload.name,
          description: payload.description,
        },
        {
          headers: { "Content-Type": "application/json;charset=utf-8" },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

// Duplicate configuration group via:
//   POST /trove/configuration_groups/{configuration_id}/replicate
export const duplicateConfigGroup = createAsyncThunk(
  "configGroups/duplicate",
  async (payload: DuplicateConfigGroupPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/trove/configuration_groups/${payload.configuration_id}/replicate`,
        {
          name: payload.name,
          description: payload.description,
        },
        {
          headers: { "Content-Type": "application/json;charset=utf-8" },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

// ------------------------------------------------------------
// Slice
// ------------------------------------------------------------
const configGroupSlice = createSlice({
  name: "configGroup",
  initialState,
  reducers: {
    resetConfigGroupList: (state) => {
      state.items = null;
      state.listStatus = 'idle';
      state.createStatus = 'idle';
      state.deleteStatus = 'idle';
      state.updateStatus = 'idle';
      state.duplicateStatus = 'idle';
      state.error = null;
    },
    resetConfigGroupPageStatus: (state) => {
      state.createStatus = 'idle';
      state.deleteStatus = 'idle';
      state.updateStatus = 'idle';
      state.duplicateStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // List
      .addCase(fetchConfigGroupList.pending, (state) => {
        state.listStatus = 'loading';
      })
      .addCase(fetchConfigGroupList.fulfilled, (state, action) => {
        state.listStatus = 'succeeded';
        state.items = action.payload; // full response
      })
      .addCase(fetchConfigGroupList.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.error = (action.payload || action.error.message) as string;
      })
      // Create
      .addCase(createConfigGroup.pending, (state) => {
        state.createStatus = 'loading';
      })
      .addCase(createConfigGroup.fulfilled, (state) => {
        state.createStatus = 'succeeded';
      })
      .addCase(createConfigGroup.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.error = (action.payload || action.error.message) as string;
      })
      // Delete
      .addCase(deleteConfigGroup.pending, (state) => {
        state.deleteStatus = 'loading';
      })
      .addCase(deleteConfigGroup.fulfilled, (state) => {
        state.deleteStatus = 'succeeded';
      })
      .addCase(deleteConfigGroup.rejected, (state, action) => {
        state.deleteStatus = 'failed';
        state.error = (action.payload || action.error.message) as string;
      })
      // Update
      .addCase(updateConfigGroup.pending, (state) => {
        state.updateStatus = 'loading';
      })
      .addCase(updateConfigGroup.fulfilled, (state) => {
        state.updateStatus = 'succeeded';
      })
      .addCase(updateConfigGroup.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.error = (action.payload || action.error.message) as string;
      })
      // Duplicate
      .addCase(duplicateConfigGroup.pending, (state) => {
        state.duplicateStatus = 'loading';
      })
      .addCase(duplicateConfigGroup.fulfilled, (state) => {
        state.duplicateStatus = 'succeeded';
      })
      .addCase(duplicateConfigGroup.rejected, (state, action) => {
        state.duplicateStatus = 'failed';
        state.error = (action.payload || action.error.message) as string;
      });
  },
});

export const { resetConfigGroupList, resetConfigGroupPageStatus } = configGroupSlice.actions;
export default configGroupSlice.reducer;