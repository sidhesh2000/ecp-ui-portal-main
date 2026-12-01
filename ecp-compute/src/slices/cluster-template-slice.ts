// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  page?: number,
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

export const fetchClusterTemplateList = createAsyncThunk(
  'clusterTemplate/ClusterTemplateList',
    async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/clusters/templates/cluster_templates', {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const fetchClusterTemplateDetails = createAsyncThunk(
  'cluster/ClusterDetails', // Action type prefix
  async (clusterId: string, rejectWithValue: any) => {
    try {
      const response = await api.get(`/clusters/templates/cluster_templates/${clusterId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const fetchClusterTemplatesChoices = createAsyncThunk(
  'cluster/ClusterTemplatesChoices', // Action type prefix
  async (dataItemType: DataItemType, rejectWithValue: any) => {
    try {
      const response = await api.get(`/clusters/templates/choices`, {
        params: dataItemType,
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      })
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const createClusterTemplate = createAsyncThunk(
  'clusters/createClusterTemplate',
    async (payload: any, { rejectWithValue }) => {
    try {
      const response = await api.post('/clusters/templates/cluster_templates', payload, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

// Bulk delete cluster templates
export const deleteBulkClusterTemplates = createAsyncThunk(
  'clusters/deleteBulkClusterTemplates',
  async (templateIds: string[], { rejectWithValue }: any) => {
    try {
      const response = await api.post('/clusters/cluster_templates/delete', 
        { template_ids: templateIds }, // Assuming the endpoint expects an object with template_ids array
        {
          headers: {
            'Content-Type': 'application/json;charset=utf-8',
            accept: 'application/json;charset=utf-8'
          }
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

// Delete single cluster template by ID
export const deleteClusterTemplateById = createAsyncThunk(
  'clusters/deleteClusterTemplateById',
  async (templateId: string, { rejectWithValue }: any) => {
    try {
      const response = await api.delete(`/clusters/templates/cluster_templates/${templateId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8'
        }
      });
      return { data: response.data, templateId }; // Return templateId to identify which was deleted
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

// Update cluster template by ID
export const updateClusterTemplate = createAsyncThunk(
  'clusters/updateClusterTemplate',
  async ({ templateId, payload }: { templateId: string; payload: any }, { rejectWithValue }: any) => {
    try {
      const response = await api.post(`/clusters/templates/cluster_templates/${templateId}`, payload, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

const clusterTemplateListSlice = createSlice({
  name: "clusterTemplateList",
  initialState: {
    items: [],
    details: null,
    status: 'idle',
    detailsStatus: 'idle',
    clusterTemplateChoicesData: null,
    clusterTemplateChoicesStatus: 'idle',
    createClusterTemplateData: null,
    createClusterTemplateStatus: 'idle',
    deleteBulkClusterTemplatesData: null,
    deleteBulkClusterTemplatesStatus: 'idle',
    deleteClusterTemplateByIdData: null,
    deleteClusterTemplateByIdStatus: 'idle',
    updateClusterTemplateData: null,
    updateClusterTemplateStatus: 'idle',
    unsavedFormInfo: null,
    error: null,
    subTab: 0
  },
  reducers: {
    resetTemplateClusterList: (state) => {
      state.items = []
      state.status = 'idle'
    },
    resetTemplateClusterDetails: (state) => {
      state.details = null
      state.detailsStatus = 'idle'
      state.subTab = 0
    },
    resetTemplateChoiceList: (state) => {
      state.clusterTemplateChoicesData = null
      state.clusterTemplateChoicesStatus = 'idle'
    },
    resetCreateClusterTemplate: (state) => {     
      state.createClusterTemplateData = null,
      state.createClusterTemplateStatus = 'idle'
    },
    resetDeleteBulkClusterTemplates: (state) => {     
      state.deleteBulkClusterTemplatesData = null,
      state.deleteBulkClusterTemplatesStatus = 'idle'
    },
    resetDeleteClusterTemplateById: (state) => {     
      state.deleteClusterTemplateByIdData = null,
      state.deleteClusterTemplateByIdStatus = 'idle'
    },
    resetUpdateClusterTemplate: (state) => {     
      state.updateClusterTemplateData = null,
      state.updateClusterTemplateStatus = 'idle'
    },
    setClusterDetails: (state, action) => {
      state.details = action.payload
      state.detailsStatus = 'succeeded'
    },
    // Helper reducer to remove deleted template from items array
    removeTemplateFromList: (state, action) => {
      const templateId = action.payload;
      state.items = state.items.filter((item: any) => item.id !== templateId);
    },
    // Helper reducer to remove multiple templates from items array
    removeTemplatesFromList: (state, action) => {
      const templateIds = action.payload;
      state.items = state.items.filter((item: any) => !templateIds.includes(item.id));
    },
    setUnsavedClusterTemplateFormInfo: (state, action) => {
      state.unsavedFormInfo = action.payload;
    },
    resetUnsavedClusterTemplateFormInfo: (state) => {
      state.unsavedFormInfo = null;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClusterTemplateList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchClusterTemplateList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchClusterTemplateList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(fetchClusterTemplateDetails.pending, (state) => {
        state.detailsStatus = 'loading';
      })
      .addCase(fetchClusterTemplateDetails.fulfilled, (state, action) => {
        state.detailsStatus = 'succeeded';
        state.details = action.payload;
      })
      .addCase(fetchClusterTemplateDetails.rejected, (state, action) => {
        state.detailsStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(fetchClusterTemplatesChoices.pending, (state) => {
        state.clusterTemplateChoicesStatus = 'loading';
      })
      .addCase(fetchClusterTemplatesChoices.fulfilled, (state, action) => {
        state.clusterTemplateChoicesStatus = 'succeeded';
        state.clusterTemplateChoicesData = action.payload;
      })
      .addCase(fetchClusterTemplatesChoices.rejected, (state, action) => {
        state.clusterTemplateChoicesStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(createClusterTemplate.pending, (state) => {
        state.createClusterTemplateStatus = 'loading';
      })
      .addCase(createClusterTemplate.fulfilled, (state, action) => {
        state.createClusterTemplateStatus = 'succeeded';
        state.createClusterTemplateData = action.payload;
        // Optionally add the newly created template to the items list
        if (state.items && Array.isArray(state.items)) {
          state.items.push(action.payload);
        }
      })
      .addCase(createClusterTemplate.rejected, (state, action) => {
        state.createClusterTemplateStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(deleteBulkClusterTemplates.pending, (state) => {
        state.deleteBulkClusterTemplatesStatus = 'loading';
      })
      .addCase(deleteBulkClusterTemplates.fulfilled, (state, action) => {
        state.deleteBulkClusterTemplatesStatus = 'succeeded';
        state.deleteBulkClusterTemplatesData = action.payload;
        // Note: Bulk deletion from items array should be handled in component
        // using the removeTemplatesFromList reducer
      })
      .addCase(deleteBulkClusterTemplates.rejected, (state, action) => {
        state.deleteBulkClusterTemplatesStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(deleteClusterTemplateById.pending, (state) => {
        state.deleteClusterTemplateByIdStatus = 'loading';
      })
      .addCase(deleteClusterTemplateById.fulfilled, (state, action) => {
        state.deleteClusterTemplateByIdStatus = 'succeeded';
        state.deleteClusterTemplateByIdData = action.payload;
      })
      .addCase(deleteClusterTemplateById.rejected, (state, action) => {
        state.deleteClusterTemplateByIdStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(updateClusterTemplate.pending, (state) => {
        state.updateClusterTemplateStatus = 'loading';
      })
      .addCase(updateClusterTemplate.fulfilled, (state, action) => {
        state.updateClusterTemplateStatus = 'succeeded';
        state.updateClusterTemplateData = action.payload;
        // Update the template in items array if it exists there
        if (state.items && Array.isArray(state.items)) {
          const index = state.items.findIndex((item: any) => item.id === action.payload.id);
          if (index !== -1) {
            state.items[index] = action.payload;
          }
        }
        // Also update details if this is the currently viewed template
        if (state.details && state.details.id === action.payload.id) {
          state.details = action.payload;
        }
      })
      .addCase(updateClusterTemplate.rejected, (state, action) => {
        state.updateClusterTemplateStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetTemplateClusterList,
  resetTemplateClusterDetails,
  resetTemplateChoiceList,
  resetCreateClusterTemplate,
  resetDeleteBulkClusterTemplates,
  resetDeleteClusterTemplateById,
  resetUpdateClusterTemplate,
  setClusterDetails,
  removeTemplateFromList,
  removeTemplatesFromList,
  setUnsavedClusterTemplateFormInfo,
  resetUnsavedClusterTemplateFormInfo,
  setSliceSubTab
} = clusterTemplateListSlice.actions;
export default clusterTemplateListSlice.reducer;