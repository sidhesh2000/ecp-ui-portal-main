// @ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

export interface AwxJobTemplate {
  id: number;
  name: string;
  description: string;
  organization: number;
  job_type: string;
  inventory_id: number;
  project_id: number;
  playbook: string;
  forks: number;
  limit: string;
  verbosity: number;
  job_tags: string;
  skip_tags: string;
  timeout: number;
  become_enabled: boolean;
  diff_mode: boolean;
  status: string;
  created: string;
  modified: string;
  machine_credential_id?: number;
  extra_vars?: any;
}

// ─── ASYNC THUNKS ─────────────────────────────────────────────────────────────

// GET /awx/job-templates
export const fetchAwxJobTemplatesList = createAsyncThunk(
  "awxJobTemplates/fetchList",
  async (
    {
      page = 1,
      page_size = 25,
      refresh = false,
    }: {
      page?: number;
      page_size?: number;
      refresh?: boolean;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get("/awx/job-templates", {
        params: { page, page_size, refresh },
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
        "Failed to fetch job templates";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/job-templates
export const createAwxJobTemplate = createAsyncThunk(
  "awxJobTemplates/create",
  async (
    payload: {
      name: string;
      description: string;
      job_type: string;
      inventory_id: number;
      project_id: number;
      playbook: string;
      machine_credential_id: number;
      forks: number;
      limit: string;
      verbosity: number;
      job_tags: string;
      skip_tags: string;
      timeout: number;
      become_enabled: boolean;
      diff_mode: boolean;
      extra_vars: any;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post("/awx/job-templates", payload, {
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
        "Failed to create job template";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/job-templates/{template_id}
export const fetchAwxJobTemplateDetails = createAsyncThunk(
  "awxJobTemplates/fetchDetails",
  async (template_id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/job-templates/${template_id}`, {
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
        "Failed to fetch job template details";
      return rejectWithValue(msg);
    }
  }
);

// PATCH /awx/job-templates/{template_id}
export const patchAwxJobTemplate = createAsyncThunk(
  "awxJobTemplates/patch",
  async (
    {
      template_id,
      payload,
    }: {
      template_id: number;
      payload: {
        name?: string;
        description?: string;
        job_type?: string;
        inventory_id?: number;
        project_id?: number;
        playbook?: string;
        machine_credential_id?: number;
        forks?: number;
        limit?: string;
        verbosity?: number;
        job_tags?: string;
        skip_tags?: string;
        timeout?: number;
        become_enabled?: boolean;
        diff_mode?: boolean;
        extra_vars?: any;
      };
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patch(`/awx/job-templates/${template_id}`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const data = response.data?.data?.[0] || response.data?.data || { id: template_id, ...payload };
      return data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to update job template";
      return rejectWithValue(msg);
    }
  }
);

// DELETE /awx/job-templates/{template_id}
export const deleteAwxJobTemplate = createAsyncThunk(
  "awxJobTemplates/delete",
  async (template_id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/awx/job-templates/${template_id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return template_id;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to delete job template";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/job-templates/{template_id}/launch
export const launchAwxJobTemplate = createAsyncThunk(
  "awxJobTemplates/launch",
  async (template_id: number, { rejectWithValue }) => {
    try {
      const response = await api.post(`/awx/job-templates/${template_id}/launch`, {}, {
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
        "Failed to launch job template";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/job-templates/{template_id}/jobs
export const fetchAwxJobTemplateJobs = createAsyncThunk(
  "awxJobTemplates/fetchTemplateJobs",
  async (
    {
      template_id,
      page = 1,
      page_size = 25,
    }: {
      template_id: number;
      page?: number;
      page_size?: number;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get(`/awx/job-templates/${template_id}/jobs`, {
        params: { page, page_size },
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
        "Failed to fetch job template jobs";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/job-templates/{template_id}/jobs (for list view - stores in map)
export const fetchAwxJobTemplateJobsForList = createAsyncThunk(
  "awxJobTemplates/fetchTemplateJobsForList",
  async (
    {
      template_id,
      page = 1,
      page_size = 25,
    }: {
      template_id: number;
      page?: number;
      page_size?: number;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.get(`/awx/job-templates/${template_id}/jobs`, {
        params: { page, page_size },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      const items = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      return { template_id, items: Array.isArray(items) ? items : [] };
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to fetch job template jobs";
      return rejectWithValue(msg);
    }
  }
);

// Initial State
const initialState = {
  items: {
    jobTemplatesList: [] as AwxJobTemplate[],
    totalJobTemplates: 0,
    templateDetails: null as AwxJobTemplate | null,
    templateJobs: [] as any[],
    totalTemplateJobs: 0,
    templateJobsMap: {} as Record<number, any[]>,
  },
  status: {
    jobTemplatesListStatus: "idle",
    createJobTemplateStatus: "idle",
    templateDetailsStatus: "idle",
    patchJobTemplateStatus: "idle",
    deleteJobTemplateStatus: "idle",
    launchJobTemplateStatus: "idle",
    templateJobsStatus: "idle",
    templateJobsMapStatus: "idle",
  },
  error: null as any,
};

const awxJobTemplatesSlice = createSlice({
  name: "awxJobTemplates",
  initialState,
  reducers: {
    resetJobTemplatesPageStatus: (state) => {
      state.status.createJobTemplateStatus = "idle";
      state.status.patchJobTemplateStatus = "idle";
      state.status.deleteJobTemplateStatus = "idle";
      state.status.launchJobTemplateStatus = "idle";
      state.status.templateJobsStatus = "idle";
      state.status.templateJobsMapStatus = "idle";
      state.error = null;
    },
    resetAllJobTemplatesState: (state) => {
      state.status = {
        jobTemplatesListStatus: "idle",
        createJobTemplateStatus: "idle",
        templateDetailsStatus: "idle",
        patchJobTemplateStatus: "idle",
        deleteJobTemplateStatus: "idle",
        launchJobTemplateStatus: "idle",
        templateJobsStatus: "idle",
        templateJobsMapStatus: "idle",
      };
      state.items.jobTemplatesList = [];
      state.items.totalJobTemplates = 0;
      state.items.templateDetails = null;
      state.items.templateJobs = [];
      state.items.totalTemplateJobs = 0;
      state.items.templateJobsMap = {};
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchAwxJobTemplatesList.pending, (state) => {
        state.status.jobTemplatesListStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxJobTemplatesList.fulfilled, (state, action) => {
        state.status.jobTemplatesListStatus = "succeeded";
        state.items.jobTemplatesList = action.payload.items || [];
        state.items.totalJobTemplates = action.payload.total || 0;
      })
      .addCase(fetchAwxJobTemplatesList.rejected, (state, action) => {
        state.status.jobTemplatesListStatus = "failed";
        state.items.jobTemplatesList = [];
        state.items.totalJobTemplates = 0;
        state.error = action.payload || action.error?.message;
      })

      // Create Template
      .addCase(createAwxJobTemplate.pending, (state) => {
        state.status.createJobTemplateStatus = "loading";
        state.error = null;
      })
      .addCase(createAwxJobTemplate.fulfilled, (state, action) => {
        state.status.createJobTemplateStatus = "succeeded";
        if (action.payload) {
          state.items.jobTemplatesList.unshift(action.payload);
          state.items.totalJobTemplates += 1;
        }
      })
      .addCase(createAwxJobTemplate.rejected, (state, action) => {
        state.status.createJobTemplateStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Template Details
      .addCase(fetchAwxJobTemplateDetails.pending, (state) => {
        state.status.templateDetailsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxJobTemplateDetails.fulfilled, (state, action) => {
        state.status.templateDetailsStatus = "succeeded";
        state.items.templateDetails = action.payload;
      })
      .addCase(fetchAwxJobTemplateDetails.rejected, (state, action) => {
        state.status.templateDetailsStatus = "failed";
        state.items.templateDetails = null;
        state.error = action.payload || action.error?.message;
      })

      // Patch Template
      .addCase(patchAwxJobTemplate.pending, (state) => {
        state.status.patchJobTemplateStatus = "loading";
        state.error = null;
      })
      .addCase(patchAwxJobTemplate.fulfilled, (state, action) => {
        state.status.patchJobTemplateStatus = "succeeded";
        if (action.payload) {
          const idx = state.items.jobTemplatesList.findIndex(
            (t) => String(t.id) === String(action.payload.id)
          );
          if (idx !== -1) {
            state.items.jobTemplatesList[idx] = {
              ...state.items.jobTemplatesList[idx],
              ...action.payload,
            };
          }
          if (state.items.templateDetails && String(state.items.templateDetails.id) === String(action.payload.id)) {
            state.items.templateDetails = {
              ...state.items.templateDetails,
              ...action.payload,
            };
          }
        }
      })
      .addCase(patchAwxJobTemplate.rejected, (state, action) => {
        state.status.patchJobTemplateStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Delete Template
      .addCase(deleteAwxJobTemplate.pending, (state) => {
        state.status.deleteJobTemplateStatus = "loading";
        state.error = null;
      })
      .addCase(deleteAwxJobTemplate.fulfilled, (state, action) => {
        state.status.deleteJobTemplateStatus = "succeeded";
        state.items.jobTemplatesList = state.items.jobTemplatesList.filter(
          (t) => String(t.id) !== String(action.payload)
        );
        state.items.totalJobTemplates = Math.max(0, state.items.totalJobTemplates - 1);
      })
      .addCase(deleteAwxJobTemplate.rejected, (state, action) => {
        state.status.deleteJobTemplateStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Launch Template
      .addCase(launchAwxJobTemplate.pending, (state) => {
        state.status.launchJobTemplateStatus = "loading";
        state.error = null;
      })
      .addCase(launchAwxJobTemplate.fulfilled, (state) => {
        state.status.launchJobTemplateStatus = "succeeded";
      })
      .addCase(launchAwxJobTemplate.rejected, (state, action) => {
        state.status.launchJobTemplateStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Template Jobs
      .addCase(fetchAwxJobTemplateJobs.pending, (state) => {
        state.status.templateJobsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxJobTemplateJobs.fulfilled, (state, action) => {
        state.status.templateJobsStatus = "succeeded";
        state.items.templateJobs = action.payload.items || [];
        state.items.totalTemplateJobs = action.payload.total || 0;
      })
      .addCase(fetchAwxJobTemplateJobs.rejected, (state, action) => {
        state.status.templateJobsStatus = "failed";
        state.items.templateJobs = [];
        state.items.totalTemplateJobs = 0;
        state.error = action.payload || action.error?.message;
      })

      // Fetch Template Jobs for List (stores in map)
      .addCase(fetchAwxJobTemplateJobsForList.pending, (state) => {
        state.status.templateJobsMapStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxJobTemplateJobsForList.fulfilled, (state, action) => {
        state.status.templateJobsMapStatus = "succeeded";
        const { template_id, items } = action.payload;
        state.items.templateJobsMap[template_id] = items;
      })
      .addCase(fetchAwxJobTemplateJobsForList.rejected, (state, action) => {
        state.status.templateJobsMapStatus = "failed";
        state.error = action.payload || action.error?.message;
      });
  },
});

export const { resetJobTemplatesPageStatus, resetAllJobTemplatesState } = awxJobTemplatesSlice.actions;
export default awxJobTemplatesSlice.reducer;
