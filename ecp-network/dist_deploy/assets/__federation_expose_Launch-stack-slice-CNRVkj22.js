import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const LaunchStack = createAsyncThunk(
  "stack/LaunchStack",
  async (params, { rejectWithValue }) => {
    try {
      const formData = new FormData();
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
          accept: "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const LaunchStackSlice = createSlice({
  name: "LaunchStack",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    unsavedFormInfo: null,
    unsavedConfigaration: null,
    error: null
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
    builder.addCase(LaunchStack.pending, (state) => {
      state.status = "loading";
    }).addCase(LaunchStack.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(LaunchStack.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetLaunchStack, setUnsavedStackFormInfo, resetUnsavedStackFormInfo, setUnsavedConfigaration, resetUnsavedConfigaration } = LaunchStackSlice.actions;
const launchStackSlice = LaunchStackSlice.reducer;

export { LaunchStack, LaunchStackSlice, launchStackSlice as default, resetLaunchStack, resetUnsavedConfigaration, resetUnsavedStackFormInfo, setUnsavedConfigaration, setUnsavedStackFormInfo };
