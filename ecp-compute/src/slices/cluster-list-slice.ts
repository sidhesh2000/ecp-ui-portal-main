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
export const fetchClusterSummary = createAsyncThunk(
  'cluster/ClusterSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/clusters/clusters/summary', {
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
export const fetchClusterList = createAsyncThunk(
  'cluster/ClusterList', 
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/clusters/clusters', {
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

export const fetchClusterImageList = createAsyncThunk(
  'cluster/ClusterImageList', 
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get('/clusters/clusters/images', {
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

export const createCluster = createAsyncThunk(
  'cluster/createCluster',
  async (payload: any, { rejectWithValue }) => {
    try {
      const response = await api.post('/clusters/create_cluster', payload, {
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

export const fetchClusterDetails = createAsyncThunk(
  'cluster/ClusterDetails',
  async (clusterId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/clusters/cluster/${clusterId}`, {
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

export const fetchClusterCertificate = createAsyncThunk(
  'cluster/ClusterCertificate',
  async (clusterId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/clusters/${clusterId}/show_certificate`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const signCertificate = createAsyncThunk(
  'cluster/signCertificate',
  async ({ clusterId, payload }: { clusterId: string; payload: FormData }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/clusters/${clusterId}/sign_certificate`, payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
          accept: 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const updateCluster = createAsyncThunk(
  'cluster/updateCluster',
  async ({ clusterId, payload }: { clusterId: string; payload: any }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/clusters/cluster/${clusterId}`, payload, {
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

export const upgradeCluster = createAsyncThunk(
  'cluster/upgradeCluster',
  async ({ clusterId, payload }: { clusterId: string; payload: any }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/clusters/${clusterId}/upgrade`, payload, {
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

export const resizeCluster = createAsyncThunk(
  'cluster/resizeCluster',
  async ({ clusterId, payload }: { clusterId: string; payload: any }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/clusters/${clusterId}/resize`, payload, {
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

export const deleteClusterById = createAsyncThunk(
  'cluster/deleteClusterById',
  async (clusterId: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/clusters/cluster/${clusterId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8'
        }
      });
      return { data: response.data, clusterId };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const bulkDeleteClusters = createAsyncThunk(
  'cluster/bulkDeleteClusters',
  async (clusterIds: string[] | string, { rejectWithValue }) => {
    try {
      const idsArray = Array.isArray(clusterIds) ? clusterIds : [clusterIds];
      
      const response = await api.post(`/clusters/cluster/delete`, {
        cluster_ids: idsArray,  
      }, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          accept: 'application/json;charset=utf-8'
        }
      });
      return { data: response.data, clusterIds: idsArray };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

export const getClusterConfig = createAsyncThunk(
  "cluster/ClusterConfig",
  async (clusterId: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/clusters/${clusterId}/get_cluster_config`,{        
        headers: {
          'Content-Type': 'application/json;charset=utf-8',
          'accept': 'application/json;charset=utf-8'
        }
      }
      );
      return response.data;      
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error.message);
    }
  }
);

const clusterListSlice = createSlice({
  name: "clusterList",
  initialState: {
    items: [],
    details: null,
    status: 'idle',
    clusterSummary: null,
  clusterSummaryStatus: 'idle',
    detailsStatus: 'idle',
    clusterImageListData: null,
    clusterImageListStatus: 'idle',
    createClusterData: null,
    createClusterStatus: 'idle',
    updateClusterData: null,
    updateClusterStatus: 'idle',
    upgradeClusterData: null,
    upgradeClusterStatus: 'idle',
    resizeClusterData: null,
    resizeClusterStatus: 'idle',
    deleteClusterByIdData: null,
    deleteClusterByIdStatus: 'idle',
    bulkDeleteClustersData: null,
    bulkDeleteClustersStatus: 'idle',
    certificateData: null,
    certificateStatus: 'idle',
    signCertificateData: null,
    signCertificateStatus: 'idle',
    getClusterConfigData: null,
    getClusterConfigStatus: 'idle',
    unsavedFormInfo:null,
    error: null,
    subTab : 0
  },
  reducers: {
    resetClusterList: (state) => {
      state.items = []
      state.status = 'idle'
    },
    resetCreateCluster: (state) => {     
      state.createClusterData = null,
      state.createClusterStatus = 'idle'
    },
    resetClusterDetails: (state) => {
      state.details = null
      state.detailsStatus = 'idle'      
      state.subTab = 0
    },
    setClusterDetails: (state, action) => {
      state.details = action.payload
      state.detailsStatus = 'succeeded'
    },
    setClusterDetailsStatus: (state, action) => {
      state.detailsStatus = action.payload;
    },
    resetUpdateCluster: (state) => {
      state.updateClusterData = null;
      state.updateClusterStatus = 'idle';
    },
    resetUpgradeCluster: (state) => {
      state.upgradeClusterData = null;
      state.upgradeClusterStatus = 'idle';
    },
    resetResizeCluster: (state) => {
      state.resizeClusterData = null;
      state.resizeClusterStatus = 'idle';
    },
    resetDeleteClusterById: (state) => {
      state.deleteClusterByIdData = null;
      state.deleteClusterByIdStatus = 'idle';
    },
    resetBulkDeleteClusters: (state) => {
      state.bulkDeleteClustersData = null;
      state.bulkDeleteClustersStatus = 'idle';
    },
    resetCertificate: (state) => {
      state.certificateData = null;
      state.certificateStatus = 'idle';
    },
    resetSignCertificate: (state) => {
      state.signCertificateData = null;
      state.signCertificateStatus = 'idle';
    },
    resetGetClusterConfig: (state) => {
      state.getClusterConfigData = null;
      state.getClusterConfigStatus = 'idle';
    },
    setUnsavedClusterFormInfo: (state, action) => {
      state.unsavedFormInfo = action.payload;
    },
    resetUnsavedClusterFormInfo: (state) => {
      state.unsavedFormInfo = null;
    },
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClusterList.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchClusterList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchClusterList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(fetchClusterImageList.pending, (state) => {
        state.clusterImageListStatus = 'loading';
      })
      .addCase(fetchClusterImageList.fulfilled, (state, action) => {
        state.clusterImageListStatus = 'succeeded';
        state.clusterImageListData = action.payload;
      })
      .addCase(fetchClusterImageList.rejected, (state, action) => {
        state.clusterImageListStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(fetchClusterDetails.pending, (state) => {
        state.detailsStatus = 'loading';
      })
      .addCase(fetchClusterDetails.fulfilled, (state, action) => {
        state.detailsStatus = 'succeeded';
        state.details = action.payload;
      })
      .addCase(fetchClusterDetails.rejected, (state, action) => {
        state.detailsStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(fetchClusterCertificate.pending, (state) => {
        state.certificateStatus = 'loading';
      })
      .addCase(fetchClusterCertificate.fulfilled, (state, action) => {
        state.certificateStatus = 'succeeded';
        state.certificateData = action.payload;
      })
      .addCase(fetchClusterCertificate.rejected, (state, action) => {
        state.certificateStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(signCertificate.pending, (state) => {
        state.signCertificateStatus = 'loading';
      })
      .addCase(signCertificate.fulfilled, (state, action) => {
        state.signCertificateStatus = 'succeeded';
        state.signCertificateData = action.payload;
      })
      .addCase(signCertificate.rejected, (state, action) => {
        state.signCertificateStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(createCluster.pending, (state) => {
        state.createClusterStatus = 'loading';
      })
      .addCase(createCluster.fulfilled, (state, action) => {
        state.createClusterStatus = 'succeeded';
        state.createClusterData = action.payload;
      })
      .addCase(createCluster.rejected, (state, action) => {
        state.createClusterStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(updateCluster.pending, (state) => {
        state.updateClusterStatus = 'loading';
      })
      .addCase(updateCluster.fulfilled, (state, action) => {
        state.updateClusterStatus = 'succeeded';
        state.updateClusterData = action.payload;
        if (state.details) {
          state.details = { ...state.details, ...action.payload };
        }
      })
      .addCase(updateCluster.rejected, (state, action) => {
        state.updateClusterStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(upgradeCluster.pending, (state) => {
        state.upgradeClusterStatus = 'loading';
      })
      .addCase(upgradeCluster.fulfilled, (state, action) => {
        state.upgradeClusterStatus = 'succeeded';
        state.upgradeClusterData = action.payload;
      })
      .addCase(upgradeCluster.rejected, (state, action) => {
        state.upgradeClusterStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(resizeCluster.pending, (state) => {
        state.resizeClusterStatus = 'loading';
      })
      .addCase(resizeCluster.fulfilled, (state, action) => {
        state.resizeClusterStatus = 'succeeded';
        state.resizeClusterData = action.payload;
      })
      .addCase(resizeCluster.rejected, (state, action) => {
        state.resizeClusterStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(deleteClusterById.pending, (state) => {
        state.deleteClusterByIdStatus = 'loading';
      })
      .addCase(deleteClusterById.fulfilled, (state, action) => {
        state.deleteClusterByIdStatus = 'succeeded';
        state.deleteClusterByIdData = action.payload;
       
      })
       .addCase(fetchClusterSummary.pending, (state) => {
    state.clusterSummaryStatus = 'loading';
  })
  .addCase(fetchClusterSummary.fulfilled, (state, action) => {
    state.clusterSummaryStatus = 'succeeded';
    state.clusterSummary = action.payload;
  })
  .addCase(fetchClusterSummary.rejected, (state, action) => {
    state.clusterSummaryStatus = 'failed';
    state.error = (action.payload || action.error.message) as any;
  })
      .addCase(deleteClusterById.rejected, (state, action) => {
        state.deleteClusterByIdStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(bulkDeleteClusters.pending, (state) => {
        state.bulkDeleteClustersStatus = 'loading';
      })
      .addCase(bulkDeleteClusters.fulfilled, (state, action) => {
        state.bulkDeleteClustersStatus = 'succeeded';
        state.bulkDeleteClustersData = action.payload;
        const deletedIds = action.payload.clusterIds;
      
        if (state.details && deletedIds.includes((state.details as any).id)) {
          state.details = null;
          state.detailsStatus = 'idle';
        }
      })
      .addCase(bulkDeleteClusters.rejected, (state, action) => {
        state.bulkDeleteClustersStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
      .addCase(getClusterConfig.pending, (state) => {
        state.getClusterConfigStatus = 'loading';
      })
      .addCase(getClusterConfig.fulfilled, (state, action) => {
        state.getClusterConfigStatus = 'succeeded';
        state.getClusterConfigData = action.payload;
      })
      .addCase(getClusterConfig.rejected, (state, action) => {
        state.getClusterConfigStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      });
  }
});

export const {
  resetClusterList,
  resetCreateCluster,
  resetClusterDetails,
  setClusterDetails,
  setClusterDetailsStatus,
  resetUpdateCluster,
  resetUpgradeCluster,
  resetResizeCluster,
  resetDeleteClusterById,
  resetBulkDeleteClusters,
  resetCertificate,
  resetSignCertificate,
  setUnsavedClusterFormInfo,
  resetUnsavedClusterFormInfo,
  resetGetClusterConfig,
  setSliceSubTab
} = clusterListSlice.actions;
export default clusterListSlice.reducer;