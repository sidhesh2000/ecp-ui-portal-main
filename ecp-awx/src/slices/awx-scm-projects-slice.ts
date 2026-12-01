// @ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

export interface AwxScmProject {
  id: number;
  name: string;
  description: string;
  organization: number;
  organization_name: string;
  scm_type: string;
  scm_url: string;
  scm_branch: string;
  scm_refspec: string;
  scm_credential_id: number;
  scm_clean: boolean;
  scm_delete_on_update: boolean;
  scm_update_on_launch: boolean;
  allow_override: boolean;
  status: string;
  scm_revision: string;
  created: string;
  modified: string;
}

export interface ScmSyncStatus {
  project_id: number;
  update_id: number;
  status: string;
  failed: boolean;
  complete: boolean;
  successful: boolean;
  started: string;
  finished: string;
  scm_revision: string;
  project_status: string;
  project_scm_revision: string;
}

export interface ScmSyncStdout {
  project_id: number;
  update_id: number;
  status: string;
  stdout: string;
}

// ─── ASYNC THUNKS ─────────────────────────────────────────────────────────────

// GET /awx/projects
export const fetchAwxScmProjectsList = createAsyncThunk(
  "awxScmProjects/fetchList",
  async (
    {
      page = 1,
      page_size = 25,
      per_page = null,
      refresh = false,
    }: {
      page?: number;
      page_size?: number;
      per_page?: string | null;
      refresh?: boolean;
    },
    { rejectWithValue }
  ) => {
    try {
      const params: any = { page, page_size, refresh };
      if (per_page) params.per_page = per_page;

      const response = await api.get("/awx/projects", {
        params,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      const total = response.data?.meta?.total ?? items.length;
      return { items: Array.isArray(items) ? items : [], total: total || 0 };
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch SCM projects";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/projects
export const createAwxScmProject = createAsyncThunk(
  "awxScmProjects/create",
  async (
    payload: {
      name: string;
      description: string;
      scm_url: string;
      scm_branch: string;
      scm_credential_id: number;
      scm_refspec: string;
      scm_clean: boolean;
      scm_delete_on_update: boolean;
      scm_update_on_launch: boolean;
      allow_override: boolean;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post("/awx/projects", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to create SCM project";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/projects/{scm_project_id}
export const fetchAwxScmProjectDetails = createAsyncThunk(
  "awxScmProjects/fetchDetails",
  async (scm_project_id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/projects/${scm_project_id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch SCM project details";
      return rejectWithValue(msg);
    }
  }
);

// PATCH /awx/projects/{scm_project_id}
export const patchAwxScmProject = createAsyncThunk(
  "awxScmProjects/patch",
  async (
    {
      scm_project_id,
      payload,
    }: {
      scm_project_id: number;
      payload: {
        name?: string;
        description?: string;
        scm_url?: string;
        scm_branch?: string;
        scm_credential_id?: number;
        scm_refspec?: string;
        scm_clean?: boolean;
        scm_delete_on_update?: boolean;
        scm_update_on_launch?: boolean;
        allow_override?: boolean;
      };
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patch(`/awx/projects/${scm_project_id}`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || { id: scm_project_id, ...payload };
      return data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to update SCM project";
      return rejectWithValue(msg);
    }
  }
);

// DELETE /awx/projects/{scm_project_id}
export const deleteAwxScmProject = createAsyncThunk(
  "awxScmProjects/delete",
  async (scm_project_id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/awx/projects/${scm_project_id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return scm_project_id;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to delete SCM project";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/projects/{scm_project_id}/sync
export const syncAwxScmProject = createAsyncThunk(
  "awxScmProjects/sync",
  async (scm_project_id: number, { rejectWithValue }) => {
    try {
      const response = await api.post(`/awx/projects/${scm_project_id}/sync`, {}, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to sync SCM project";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/projects/{scm_project_id}/sync-status
export const fetchAwxScmSyncStatus = createAsyncThunk(
  "awxScmProjects/fetchSyncStatus",
  async (
    {
      scm_project_id,
      update_id,
    }: {
      scm_project_id: number;
      update_id?: number | null;
    },
    { rejectWithValue }
  ) => {
    try {
      const params: any = {};
      if (update_id) params.update_id = update_id;

      const response = await api.get(`/awx/projects/${scm_project_id}/sync-status`, {
        params,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch sync status";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/projects/{scm_project_id}/sync-stdout
export const fetchAwxScmSyncStdout = createAsyncThunk(
  "awxScmProjects/fetchSyncStdout",
  async (
    {
      scm_project_id,
      update_id,
    }: {
      scm_project_id: number;
      update_id?: number | null;
    },
    { rejectWithValue }
  ) => {
    try {
      const params: any = {};
      if (update_id) params.update_id = update_id;

      const response = await api.get(`/awx/projects/${scm_project_id}/sync-stdout`, {
        params,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data || null;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch sync stdout";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/projects/{scm_project_id}/playbooks
export const fetchAwxScmPlaybooks = createAsyncThunk(
  "awxScmProjects/fetchPlaybooks",
  async (scm_project_id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/projects/${scm_project_id}/playbooks`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      return Array.isArray(data) ? data : [];
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch playbooks";
      return rejectWithValue(msg);
    }
  }
);

// Initial State
const initialState = {
  items: {
    scmProjectsList: [] as AwxScmProject[],
    totalScmProjects: 0,
    projectDetails: null as AwxScmProject | null,
    syncStatus: null as ScmSyncStatus | null,
    syncStdout: null as ScmSyncStdout | null,
    playbooks: [] as string[],
  },
  status: {
    scmProjectsListStatus: "idle",
    createScmProjectStatus: "idle",
    projectDetailsStatus: "idle",
    patchScmProjectStatus: "idle",
    deleteScmProjectStatus: "idle",
    syncScmProjectStatus: "idle",
    syncStatusStatus: "idle",
    syncStdoutStatus: "idle",
    playbooksStatus: "idle",
  },
  error: null as any,
};

const awxScmProjectsSlice = createSlice({
  name: "awxScmProjects",
  initialState,
  reducers: {
    resetScmProjectsPageStatus: (state) => {
      state.status.createScmProjectStatus = "idle";
      state.status.patchScmProjectStatus = "idle";
      state.status.deleteScmProjectStatus = "idle";
      state.status.syncScmProjectStatus = "idle";
      state.error = null;
    },
    resetAllScmProjectsState: (state) => {
      state.status = {
        scmProjectsListStatus: "idle",
        createScmProjectStatus: "idle",
        projectDetailsStatus: "idle",
        patchScmProjectStatus: "idle",
        deleteScmProjectStatus: "idle",
        syncScmProjectStatus: "idle",
        syncStatusStatus: "idle",
        syncStdoutStatus: "idle",
        playbooksStatus: "idle",
      };
      state.items.scmProjectsList = [];
      state.items.totalScmProjects = 0;
      state.items.projectDetails = null;
      state.items.syncStatus = null;
      state.items.syncStdout = null;
      state.items.playbooks = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchAwxScmProjectsList.pending, (state) => {
        state.status.scmProjectsListStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxScmProjectsList.fulfilled, (state, action) => {
        state.status.scmProjectsListStatus = "succeeded";
        state.items.scmProjectsList = action.payload.items || [];
        state.items.totalScmProjects = action.payload.total || 0;
      })
      .addCase(fetchAwxScmProjectsList.rejected, (state, action) => {
        state.status.scmProjectsListStatus = "failed";
        state.items.scmProjectsList = [];
        state.items.totalScmProjects = 0;
        state.error = action.payload || action.error?.message;
      })

      // Create Project
      .addCase(createAwxScmProject.pending, (state) => {
        state.status.createScmProjectStatus = "loading";
        state.error = null;
      })
      .addCase(createAwxScmProject.fulfilled, (state, action) => {
        state.status.createScmProjectStatus = "succeeded";
        if (action.payload) {
          state.items.scmProjectsList.unshift(action.payload);
          state.items.totalScmProjects += 1;
        }
      })
      .addCase(createAwxScmProject.rejected, (state, action) => {
        state.status.createScmProjectStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Project Details
      .addCase(fetchAwxScmProjectDetails.pending, (state) => {
        state.status.projectDetailsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxScmProjectDetails.fulfilled, (state, action) => {
        state.status.projectDetailsStatus = "succeeded";
        state.items.projectDetails = action.payload;
      })
      .addCase(fetchAwxScmProjectDetails.rejected, (state, action) => {
        state.status.projectDetailsStatus = "failed";
        state.items.projectDetails = null;
        state.error = action.payload || action.error?.message;
      })

      // Patch Project
      .addCase(patchAwxScmProject.pending, (state) => {
        state.status.patchScmProjectStatus = "loading";
        state.error = null;
      })
      .addCase(patchAwxScmProject.fulfilled, (state, action) => {
        state.status.patchScmProjectStatus = "succeeded";
        if (action.payload) {
          const idx = state.items.scmProjectsList.findIndex(
            (p) => String(p.id) === String(action.payload.id)
          );
          if (idx !== -1) {
            state.items.scmProjectsList[idx] = {
              ...state.items.scmProjectsList[idx],
              ...action.payload,
            };
          }
          if (state.items.projectDetails && String(state.items.projectDetails.id) === String(action.payload.id)) {
            state.items.projectDetails = {
              ...state.items.projectDetails,
              ...action.payload,
            };
          }
        }
      })
      .addCase(patchAwxScmProject.rejected, (state, action) => {
        state.status.patchScmProjectStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Delete Project
      .addCase(deleteAwxScmProject.pending, (state) => {
        state.status.deleteScmProjectStatus = "loading";
        state.error = null;
      })
      .addCase(deleteAwxScmProject.fulfilled, (state, action) => {
        state.status.deleteScmProjectStatus = "succeeded";
        state.items.scmProjectsList = state.items.scmProjectsList.filter(
          (p) => String(p.id) !== String(action.payload)
        );
        state.items.totalScmProjects = Math.max(0, state.items.totalScmProjects - 1);
      })
      .addCase(deleteAwxScmProject.rejected, (state, action) => {
        state.status.deleteScmProjectStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Sync Project
      .addCase(syncAwxScmProject.pending, (state) => {
        state.status.syncScmProjectStatus = "loading";
        state.error = null;
      })
      .addCase(syncAwxScmProject.fulfilled, (state) => {
        state.status.syncScmProjectStatus = "succeeded";
      })
      .addCase(syncAwxScmProject.rejected, (state, action) => {
        state.status.syncScmProjectStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Sync Status
      .addCase(fetchAwxScmSyncStatus.pending, (state) => {
        state.status.syncStatusStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxScmSyncStatus.fulfilled, (state, action) => {
        state.status.syncStatusStatus = "succeeded";
        state.items.syncStatus = action.payload;
      })
      .addCase(fetchAwxScmSyncStatus.rejected, (state, action) => {
        state.status.syncStatusStatus = "failed";
        state.items.syncStatus = null;
        state.error = action.payload || action.error?.message;
      })

      // Fetch Sync Stdout
      .addCase(fetchAwxScmSyncStdout.pending, (state) => {
        state.status.syncStdoutStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxScmSyncStdout.fulfilled, (state, action) => {
        state.status.syncStdoutStatus = "succeeded";
        state.items.syncStdout = action.payload;
      })
      .addCase(fetchAwxScmSyncStdout.rejected, (state, action) => {
        state.status.syncStdoutStatus = "failed";
        state.items.syncStdout = null;
        state.error = action.payload || action.error?.message;
      })

      // Fetch Playbooks
      .addCase(fetchAwxScmPlaybooks.pending, (state) => {
        state.status.playbooksStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxScmPlaybooks.fulfilled, (state, action) => {
        state.status.playbooksStatus = "succeeded";
        state.items.playbooks = action.payload || [];
      })
      .addCase(fetchAwxScmPlaybooks.rejected, (state, action) => {
        state.status.playbooksStatus = "failed";
        state.items.playbooks = [];
        state.error = action.payload || action.error?.message;
      });
  },
});

export const { resetScmProjectsPageStatus, resetAllScmProjectsState } = awxScmProjectsSlice.actions;
export default awxScmProjectsSlice.reducer;
