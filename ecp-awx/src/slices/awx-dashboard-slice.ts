// @ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

// Credential kind used by the unified credentials API (same value as
// ECP_CREDENTIAL_KIND in the credentials slice).
const ECP_CREDENTIAL_KIND = "openstack";

const JSON_HEADERS = {
  "Content-Type": "application/json;charset=utf-8",
  accept: "application/json;charset=utf-8",
};

// ─── ASYNC THUNKS ─────────────────────────────────────────────────────────────

// GET /awx/overview
export const fetchAwxDashboardSummary = createAsyncThunk(
  "awxDashboard/fetchSummary",
  async (refresh = false, { rejectWithValue }) => {
    try {
      const response = await api.get("/awx/overview", {
        params: { refresh },
        headers: JSON_HEADERS,
      });
      const data = response.data?.data?.[0] || response.data?.data || response.data;
      return data;
    } catch (error: any) {
      const msg =
        error.response?.data?.error?.details ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to load dashboard summary";
      return rejectWithValue(msg);
    }
  }
);

// ─── INITIAL STATE ────────────────────────────────────────────────────────────

const initialState = {
  summary: {
    project: null as any,
    organization: null as any,
    summary: {
      inventories: 0,
      hosts: 0,
      machine_credentials: 0,
      gitlab_credentials: 0,
      scm_projects: 0,
      job_templates: 0,
      total_jobs: 0,
      running_jobs: 0,
      successful_jobs: 0,
      failed_jobs: 0,
    },
    recent_jobs: [] as any[],
  },
  status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null as any,
};

// ─── SLICE ────────────────────────────────────────────────────────────────────

const awxDashboardSlice = createSlice({
  name: "awxDashboard",
  initialState,
  reducers: {
    resetDashboardState: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAwxDashboardSummary.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAwxDashboardSummary.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.summary = action.payload;
      })
      .addCase(fetchAwxDashboardSummary.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error?.message;
      });
  },
});

export const { resetDashboardState } = awxDashboardSlice.actions;
export default awxDashboardSlice.reducer;