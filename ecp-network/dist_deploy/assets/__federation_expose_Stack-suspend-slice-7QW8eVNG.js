import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DsHqHhrk.js';
import { a as createAsyncThunk, c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const postValidateStack = createAsyncThunk(
  "orchestration/validateStack",
  // Action type prefix
  async (formDataForStack, { rejectWithValue }) => {
    try {
      console.log("Inside validateStack api formDataForStack", formDataForStack);
      const response = await api.post("/orchestration/stacks/validate", formDataForStack, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      console.log("response.data *****", response.data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const postCheckStack = createAsyncThunk(
  "orchestration/checkStack",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}/check`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const postSuspendStack = createAsyncThunk(
  "orchestration/suspendStack",
  // Action type prefix
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}/suspend`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const postResumeStack = createAsyncThunk(
  "orchestration/resumeStack",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}/resume`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const postChangeStackTemplate = createAsyncThunk(
  "orchestration/changeStackTemplate",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const postDeleteStack = createAsyncThunk(
  "orchestration/delete",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const postBulkStack = createAsyncThunk(
  "orchestration/checkBulkStack",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post(`/orchestration/stacks/actions/bulk`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const suspendStackSlice = createSlice({
  name: "SuspendStack",
  initialState: {
    item: {},
    status: {
      suspendStack: "idle",
      resumeStack: "idle",
      changeStackTemplate: "idle",
      deleteStack: "idle",
      bulkDeleteStack: "idle",
      bulkStack: "idle",
      validateStack: "idle"
    },
    error: null
  },
  reducers: {
    suspendStackList: (state) => {
      state.item = {};
      state.status.suspendStack = "idle";
    },
    resetValidateStack: (state) => {
      state.status.validateStack = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(postSuspendStack.pending, (state) => {
      state.status.suspendStack = "loading";
    }).addCase(postSuspendStack.fulfilled, (state, action) => {
      state.status.suspendStack = "succeeded";
      state.item = action.payload;
    }).addCase(postSuspendStack.rejected, (state, action) => {
      state.status.suspendStack = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(postResumeStack.pending, (state) => {
      state.status.resumeStack = "loading";
    }).addCase(postResumeStack.fulfilled, (state, action) => {
      state.status.resumeStack = "succeeded";
      state.item = action.payload;
    }).addCase(postResumeStack.rejected, (state, action) => {
      state.status.resumeStack = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(postChangeStackTemplate.pending, (state) => {
      state.status.changeStackTemplate = "loading";
    }).addCase(postChangeStackTemplate.fulfilled, (state, action) => {
      state.status.changeStackTemplate = "succeeded";
      state.item = action.payload;
    }).addCase(postChangeStackTemplate.rejected, (state, action) => {
      state.status.changeStackTemplate = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(postDeleteStack.pending, (state) => {
      state.status.deleteStack = "loading";
    }).addCase(postDeleteStack.fulfilled, (state, action) => {
      state.status.deleteStack = "succeeded";
      state.item = action.payload;
    }).addCase(postDeleteStack.rejected, (state, action) => {
      state.status.deleteStack = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(postBulkStack.pending, (state) => {
      state.status.bulkStack = "loading";
    }).addCase(postBulkStack.fulfilled, (state, action) => {
      state.status.bulkStack = "succeeded";
      state.item = action.payload;
    }).addCase(postBulkStack.rejected, (state, action) => {
      state.status.bulkStack = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(postValidateStack.pending, (state) => {
      state.status.validateStack = "loading";
    }).addCase(postValidateStack.fulfilled, (state, action) => {
      state.status.validateStack = "succeeded";
      state.item = action.payload;
    }).addCase(postValidateStack.rejected, (state, action) => {
      state.status.validateStack = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  suspendStackList,
  resetValidateStack
} = suspendStackSlice.actions;
const stackSuspendSlice = suspendStackSlice.reducer;

export { stackSuspendSlice as default, postBulkStack, postChangeStackTemplate, postCheckStack, postDeleteStack, postResumeStack, postSuspendStack, postValidateStack, resetValidateStack, suspendStackList };
