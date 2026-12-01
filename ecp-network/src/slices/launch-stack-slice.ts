import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface LaunchStackParams {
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
}

export const LaunchStack = createAsyncThunk(
  "stack/LaunchStack",
  async (params: LaunchStackParams, { rejectWithValue }) => {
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

      const response = await api.post(`/orchestration/stacks`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          accept: "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const LaunchStackSlice = createSlice({
  name: "LaunchStack",
  initialState: {
    items: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    unsavedFormInfo: null,
    unsavedConfigaration:null,
    error: null,
  },
  reducers: {
    resetLaunchStack: (state) => {
      state.items = [];
      state.status = "idle";
    },
    setUnsavedStackFormInfo: (state, action) => {
      state.unsavedFormInfo = action.payload;
    },
    resetUnsavedStackFormInfo: (state) => {
      state.unsavedFormInfo = null;
    },
    setUnsavedConfigaration: (state, action) => {
      state.unsavedConfigaration = action.payload;
    },
    resetUnsavedConfigaration: (state) => {
      state.unsavedConfigaration = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(LaunchStack.pending, (state) => {
        state.status = "loading";
      })
      .addCase(LaunchStack.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(LaunchStack.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as any;
      });
  },
});

export const { resetLaunchStack,setUnsavedStackFormInfo,resetUnsavedStackFormInfo,setUnsavedConfigaration,resetUnsavedConfigaration } = LaunchStackSlice.actions;
export default LaunchStackSlice.reducer;
