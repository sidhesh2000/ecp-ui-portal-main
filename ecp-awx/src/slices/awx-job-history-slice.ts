// @ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

export interface AwxJob {
  id: number;
  job_kind: string;
  name: string;
  job_template_id: number | null;
  job_template_name: string | null;
  status: string;
  failed: boolean;
  job_type: string;
  playbook: string | null;
  inventory_id: number | null;
  inventory_name: string | null;
  project_id: number | null;
  project_name: string | null;
  started: string;
  finished: string;
  created: string;
  elapsed: number;
  launch_type: string;
  scm_revision: string;
  inventory?: number;
  project?: number;
  job_template?: number;
  execution_node?: string;
  instance_group?: number;
  job_explanation?: string;
  artifacts?: any;
  summary_fields?: any;
}

export interface AwxJobEvent {
  id: number;
  event: string;
  event_display: string;
  host_name: string;
  task: string;
  play: string;
  counter: number;
  created: string;
  start_line: number;
  end_line: number;
  stdout: string;
  failed: boolean;
  changed: boolean;
  event_data: any;
}

// ─── ASYNC THUNKS ─────────────────────────────────────────────────────────────

// GET /awx/jobs
export const fetchAwxJobsList = createAsyncThunk(
  "awxJobHistory/fetchList",
  async (
    {
      page = 1,
      page_size = 25,
      per_page = null,
      refresh = false,
      status = null,
      job_kind = null,
      search = null,
      sort_by = "finished",
      sort_dir = "desc",
    }: {
      page?: number;
      page_size?: number;
      per_page?: string | null;
      refresh?: boolean;
      status?: string | null;
      job_kind?: string | null;
      search?: string | null;
      sort_by?: string;
      sort_dir?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const params: any = { page, page_size, refresh, sort_by, sort_dir };
      if (per_page !== null) params.per_page = per_page;
      if (status !== null) params.status = status;
      if (job_kind !== null) params.job_kind = job_kind;
      if (search !== null) params.search = search;

      const response = await api.get("/awx/jobs", {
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
        "Failed to fetch jobs";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/jobs/{job_id}
export const fetchAwxJobDetails = createAsyncThunk(
  "awxJobHistory/fetchDetails",
  async (job_id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/jobs/${job_id}`, {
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
        "Failed to fetch job details";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/jobs/{job_id}/stdout
// Accepts either a plain job id (existing callers) or { job_id, silent: true }
// for background polling, so a failed poll doesn't flash a loader or an error.
export const fetchAwxJobStdout = createAsyncThunk(
  "awxJobHistory/fetchStdout",
  async (arg: number | { job_id: number; silent?: boolean }, { rejectWithValue }) => {
    const job_id = typeof arg === "object" ? arg.job_id : arg;
    try {
      const response = await api.get(`/awx/jobs/${job_id}/stdout`, {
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
        "Failed to fetch job stdout";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/jobs/{job_id}/events
export const fetchAwxJobEvents = createAsyncThunk(
  "awxJobHistory/fetchEvents",
  async (
    {
      job_id,
      page = 1,
      page_size = 25,
      search = null,
    }: {
      job_id: number;
      page?: number;
      page_size?: number;
      search?: string | null;
    },
    { rejectWithValue }
  ) => {
    try {
      const params: any = { page, page_size };
      if (search !== null) params.search = search;

      const response = await api.get(`/awx/jobs/${job_id}/events`, {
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
        "Failed to fetch job events";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/jobs/{job_id}/cancel
export const cancelAwxJob = createAsyncThunk(
  "awxJobHistory/cancel",
  async (job_id: number, { rejectWithValue }) => {
    try {
      const response = await api.post(`/awx/jobs/${job_id}/cancel`, {}, {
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
        "Failed to cancel job";
      return rejectWithValue(msg);
    }
  }
);

// POST /awx/jobs/{job_id}/relaunch
export const relaunchAwxJob = createAsyncThunk(
  "awxJobHistory/relaunch",
  async (job_id: number, { rejectWithValue }) => {
    try {
      const response = await api.post(`/awx/jobs/${job_id}/relaunch`, {}, {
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
        "Failed to relaunch job";
      return rejectWithValue(msg);
    }
  }
);

// DELETE /awx/jobs/{job_id}
export const deleteAwxJob = createAsyncThunk(
  "awxJobHistory/delete",
  async ({ job_id, job_kind }: { job_id: number; job_kind: string }, { rejectWithValue }) => {
    try {
      await api.delete(`/awx/jobs/${job_id}`, {
        params: { job_kind },
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });
      return job_id;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to delete job";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/jobs/scm-updates/{update_id}
export const fetchAwxScmUpdateDetails = createAsyncThunk(
  "awxJobHistory/fetchScmUpdateDetails",
  async (update_id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/jobs/scm-updates/${update_id}`, {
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
        "Failed to fetch SCM update details";
      return rejectWithValue(msg);
    }
  }
);

// GET /awx/jobs/scm-updates/{update_id}/stdout
export const fetchAwxScmUpdateStdout = createAsyncThunk(
  "awxJobHistory/fetchScmUpdateStdout",
  async (update_id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/awx/jobs/scm-updates/${update_id}/stdout`, {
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
        "Failed to fetch SCM update stdout";
      return rejectWithValue(msg);
    }
  }
);

// Initial State
const initialState = {
  items: {
    jobsList: [] as AwxJob[],
    totalJobs: 0,
    jobDetails: null as AwxJob | null,
    jobStdout: null as any,
    jobEvents: [] as AwxJobEvent[],
    totalJobEvents: 0,
    scmUpdateDetails: null as AwxJob | null,
    scmUpdateStdout: null as any,
  },
  status: {
    jobsListStatus: "idle",
    jobDetailsStatus: "idle",
    jobStdoutStatus: "idle",
    jobEventsStatus: "idle",
    cancelJobStatus: "idle",
    relaunchJobStatus: "idle",
    deleteJobStatus: "idle",
    scmUpdateDetailsStatus: "idle",
    scmUpdateStdoutStatus: "idle",
  },
  error: null as any,
};

const awxJobHistorySlice = createSlice({
  name: "awxJobHistory",
  initialState,
  reducers: {
    resetJobHistoryPageStatus: (state) => {
      state.status.cancelJobStatus = "idle";
      state.status.relaunchJobStatus = "idle";
      state.status.deleteJobStatus = "idle";
      state.error = null;
    },
    // NEW: clears leftover output when opening a different job
    resetJobStdout: (state) => {
      state.items.jobStdout = null;
      state.status.jobStdoutStatus = "idle";
    },
    resetAllJobHistoryState: (state) => {
      state.status = {
        jobsListStatus: "idle",
        jobDetailsStatus: "idle",
        jobStdoutStatus: "idle",
        jobEventsStatus: "idle",
        cancelJobStatus: "idle",
        relaunchJobStatus: "idle",
        deleteJobStatus: "idle",
        scmUpdateDetailsStatus: "idle",
        scmUpdateStdoutStatus: "idle",
      };
      state.items.jobsList = [];
      state.items.totalJobs = 0;
      state.items.jobDetails = null;
      state.items.jobStdout = null;
      state.items.jobEvents = [];
      state.items.totalJobEvents = 0;
      state.items.scmUpdateDetails = null;
      state.items.scmUpdateStdout = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchAwxJobsList.pending, (state) => {
        state.status.jobsListStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxJobsList.fulfilled, (state, action) => {
        state.status.jobsListStatus = "succeeded";
        state.items.jobsList = action.payload.items || [];
        state.items.totalJobs = action.payload.total || 0;
      })
      .addCase(fetchAwxJobsList.rejected, (state, action) => {
        state.status.jobsListStatus = "failed";
        state.items.jobsList = [];
        state.items.totalJobs = 0;
        state.error = action.payload || action.error?.message;
      })

      // Fetch Job Details
      // CHANGED: while polling the same job, keep showing existing data (no loader flash)
      .addCase(fetchAwxJobDetails.pending, (state, action) => {
        const sameJob =
          state.items.jobDetails &&
          String(state.items.jobDetails.id) === String(action.meta.arg);
        if (!sameJob) state.status.jobDetailsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxJobDetails.fulfilled, (state, action) => {
        state.status.jobDetailsStatus = "succeeded";
        state.items.jobDetails = action.payload;
      })
      .addCase(fetchAwxJobDetails.rejected, (state, action) => {
        state.status.jobDetailsStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch Job Stdout
      // CHANGED: silent polls don't show loading, and a failed poll keeps the existing output
      .addCase(fetchAwxJobStdout.pending, (state, action) => {
        const silent = typeof action.meta.arg === "object" && action.meta.arg?.silent;
        if (!silent) {
          state.status.jobStdoutStatus = "loading";
          state.error = null;
        }
      })
      .addCase(fetchAwxJobStdout.fulfilled, (state, action) => {
        state.status.jobStdoutStatus = "succeeded";
        state.items.jobStdout = action.payload;
      })
      .addCase(fetchAwxJobStdout.rejected, (state, action) => {
        const silent = typeof action.meta.arg === "object" && action.meta.arg?.silent;
        state.status.jobStdoutStatus = "failed";
        if (!silent) {
          state.items.jobStdout = null;
          state.error = action.payload || action.error?.message;
        }
      })

      // Fetch Job Events
      .addCase(fetchAwxJobEvents.pending, (state) => {
        state.status.jobEventsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxJobEvents.fulfilled, (state, action) => {
        state.status.jobEventsStatus = "succeeded";
        state.items.jobEvents = action.payload.items || [];
        state.items.totalJobEvents = action.payload.total || 0;
      })
      .addCase(fetchAwxJobEvents.rejected, (state, action) => {
        state.status.jobEventsStatus = "failed";
        state.items.jobEvents = [];
        state.items.totalJobEvents = 0;
        state.error = action.payload || action.error?.message;
      })

      // Cancel Job
      .addCase(cancelAwxJob.pending, (state) => {
        state.status.cancelJobStatus = "loading";
        state.error = null;
      })
      .addCase(cancelAwxJob.fulfilled, (state) => {
        state.status.cancelJobStatus = "succeeded";
      })
      .addCase(cancelAwxJob.rejected, (state, action) => {
        state.status.cancelJobStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Relaunch Job
      .addCase(relaunchAwxJob.pending, (state) => {
        state.status.relaunchJobStatus = "loading";
        state.error = null;
      })
      .addCase(relaunchAwxJob.fulfilled, (state) => {
        state.status.relaunchJobStatus = "succeeded";
      })
      .addCase(relaunchAwxJob.rejected, (state, action) => {
        state.status.relaunchJobStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Delete Job
      .addCase(deleteAwxJob.pending, (state) => {
        state.status.deleteJobStatus = "loading";
        state.error = null;
      })
      .addCase(deleteAwxJob.fulfilled, (state, action) => {
        state.status.deleteJobStatus = "succeeded";
        state.items.jobsList = state.items.jobsList.filter((job) => job.id !== action.payload);
        state.items.totalJobs = Math.max(0, state.items.totalJobs - 1);
      })
      .addCase(deleteAwxJob.rejected, (state, action) => {
        state.status.deleteJobStatus = "failed";
        state.error = action.payload || action.error?.message;
      })

      // Fetch SCM Update Details
      .addCase(fetchAwxScmUpdateDetails.pending, (state) => {
        state.status.scmUpdateDetailsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxScmUpdateDetails.fulfilled, (state, action) => {
        state.status.scmUpdateDetailsStatus = "succeeded";
        state.items.scmUpdateDetails = action.payload;
      })
      .addCase(fetchAwxScmUpdateDetails.rejected, (state, action) => {
        state.status.scmUpdateDetailsStatus = "failed";
        state.items.scmUpdateDetails = null;
        state.error = action.payload || action.error?.message;
      })

      // Fetch SCM Update Stdout
      .addCase(fetchAwxScmUpdateStdout.pending, (state) => {
        state.status.scmUpdateStdoutStatus = "loading";
        state.error = null;
      })
      .addCase(fetchAwxScmUpdateStdout.fulfilled, (state, action) => {
        state.status.scmUpdateStdoutStatus = "succeeded";
        state.items.scmUpdateStdout = action.payload;
      })
      .addCase(fetchAwxScmUpdateStdout.rejected, (state, action) => {
        state.status.scmUpdateStdoutStatus = "failed";
        state.items.scmUpdateStdout = null;
        state.error = action.payload || action.error?.message;
      });
  },
});

export const { resetJobHistoryPageStatus, resetJobStdout, resetAllJobHistoryState } =
  awxJobHistorySlice.actions;
export default awxJobHistorySlice.reducer;