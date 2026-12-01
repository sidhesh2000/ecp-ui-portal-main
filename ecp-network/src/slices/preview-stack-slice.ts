import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface StackPreviewParams {
  // Step 1 data - Template Source
  template_source: string;
  template_file: File | null;
  template_data: string;
  template_url: string;

  // Step 1 data - Environment Source
  environment_source: string;
  environment_file: File | null;
  environment_data: string;

  // Step 2 data - Configuration details
  stack_name: string;
  timeout_mins: number;
  rollback_on_failure: boolean;
  user_password: string;
  parameters: Record<string, any>;

  // Additional context
}

export const StackPreview = createAsyncThunk(
  "stack/stackPreview",
  async (params: StackPreviewParams, { rejectWithValue }) => {
    try {
      const formData = new FormData();

      // Handle Template Source
      formData.append("template_source", params.template_source);
      if (params.template_source === "file" && params.template_file) {
        formData.append("template_file", params.template_file);
        formData.append("template_data", "");
        formData.append("template_url", "");
      } else if (params.template_source === "direct_input") {
        formData.append("template_file", "");
        formData.append("template_data", params.template_data);
        formData.append("template_url", "");
      } else if (params.template_source === "url") {
        formData.append("template_file", "");
        formData.append("template_data", "");
        formData.append("template_url", params.template_url);
      } else {
        formData.append("template_file", "");
        formData.append("template_data", "");
        formData.append("template_url", "");
      }

      // Handle Environment Source
      formData.append("environment_source", params.environment_source);
      if (params.environment_source === "file" && params.environment_file) {
        formData.append("environment_file", params.environment_file);
        formData.append("environment_data", "");
      } else if (params.environment_source === "direct_input") {
        formData.append("environment_file", "");
        formData.append("environment_data", params.environment_data);
      } else {
        formData.append("environment_file", "");
        formData.append("environment_data", "");
      }

      // Configuration data
      formData.append("stack_name", params.stack_name);
      formData.append("timeout_mins", String(params.timeout_mins));
      formData.append(
        "rollback_on_failure",
        String(params.rollback_on_failure)
      );
      formData.append("user_password", params.user_password);
      formData.append("parameters", JSON.stringify(params.parameters));

      const response = await api.post(
        `/orchestration/stacks/preview`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const StackPreviewSlice = createSlice({
  name: "StackPreview",
  initialState: {
    items: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetStackPreview: (state) => {
      state.items = [];
      state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(StackPreview.pending, (state) => {
        state.status = "loading";
      })
      .addCase(StackPreview.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(StackPreview.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as any;
      });
  },
});

export const { resetStackPreview } = StackPreviewSlice.actions;
export default StackPreviewSlice.reducer;
