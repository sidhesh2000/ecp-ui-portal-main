import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  stack_name: string,
  id: string,
  action: string
}

//Create stack api

export const postValidateStack = createAsyncThunk(
  'orchestration/validateStack', // Action type prefix
  async (formDataForStack: FormData, { rejectWithValue }) => {
    try {
      console.log("Inside validateStack api formDataForStack", formDataForStack);
      const response = await api.post("/orchestration/stacks/validate", formDataForStack, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("response.data *****", response.data);
      return response.data;
    } catch(error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

//Check stack api
export const postCheckStack = createAsyncThunk(
  'orchestration/checkStack', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}/check`)
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Suspend Stack api
export const postSuspendStack = createAsyncThunk(
  'orchestration/suspendStack', // Action type prefix
  async (dataItemType: DataItemType, { rejectWithValue }) => {
    try {
      const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}/suspend`)
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Resume Stack api
export const postResumeStack = createAsyncThunk(
    'orchestration/resumeStack',
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try {
            const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}/resume`)
            return response.data;
        } catch (error: any) {
           return rejectWithValue(error.response?.data || error.message); 
        }
    }
)

// Change Stack template api
export const postChangeStackTemplate = createAsyncThunk(
    'orchestration/changeStackTemplate',
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try {
            const response = await api.post(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}`)
            return response.data;
        } catch (error: any) {
           return rejectWithValue(error.response?.data || error.message); 
        }
    }
)

//Delete stack
export const postDeleteStack = createAsyncThunk(
    'orchestration/delete',
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try {
            const response = await api.delete(`/orchestration/stacks/${dataItemType.stack_name}/${dataItemType.id}`)
            return response.data;
        } catch (error: any) {
           return rejectWithValue(error.response?.data || error.message); 
        }
    }
)

//Other Bulk Operations 
export const postBulkStack = createAsyncThunk(
  'orchestration/checkBulkStack',
  async (payload: any, {rejectWithValue}) => {
      try {
        const response = await api.post(`/orchestration/stacks/actions/bulk`, payload)
            return response.data;
      }  catch (error: any) {
        return rejectWithValue(error.response?.data || error.message);
      }   
  }
)

const suspendStackSlice = createSlice({
    name: "SuspendStack",
    initialState: {
        item: {},
        status: {
            suspendStack: 'idle',
            resumeStack: 'idle',
            changeStackTemplate: 'idle',
            deleteStack: 'idle',
            bulkDeleteStack: 'idle',
            bulkStack: 'idle',
            validateStack: 'idle'
        },
        error: null,
  },
  reducers: {
    suspendStackList: (state) => {
      state.item = {}
      state.status.suspendStack = 'idle'
    },
    resetValidateStack: (state) => {
      state.status.validateStack = "idle";
      },
    },
      extraReducers: (builder) => {
        builder
        //suspend stack
          .addCase(postSuspendStack.pending, (state) => {
            state.status.suspendStack = 'loading';
          })
          .addCase(postSuspendStack.fulfilled, (state, action) => {
            state.status.suspendStack = 'succeeded';
            state.item = action.payload; // The data returned by the payloadCreator
          })
          .addCase(postSuspendStack.rejected, (state, action) => {
            state.status.suspendStack = 'failed';
            state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
          })
        //resume stack
          .addCase(postResumeStack.pending, (state) => {
            state.status.resumeStack = 'loading';
          })
          .addCase(postResumeStack.fulfilled, (state, action) => {
            state.status.resumeStack = 'succeeded';
            state.item = action.payload; // The data returned by the payloadCreator
          })
          .addCase(postResumeStack.rejected, (state, action) => {
            state.status.resumeStack = 'failed';
            state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
          })
        //change stack template 
          .addCase(postChangeStackTemplate.pending, (state) => {
            state.status.changeStackTemplate = 'loading';
          })
          .addCase(postChangeStackTemplate.fulfilled, (state, action) => {
            state.status.changeStackTemplate = 'succeeded';
            state.item = action.payload; // The data returned by the payloadCreator
          })
          .addCase(postChangeStackTemplate.rejected, (state, action) => {
            state.status.changeStackTemplate = 'failed';
            state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
          })
        //delete
          .addCase(postDeleteStack.pending, (state) => {
            state.status.deleteStack = 'loading';
          })
          .addCase(postDeleteStack.fulfilled, (state, action) => {
            state.status.deleteStack = 'succeeded';
            state.item = action.payload; // The data returned by the payloadCreator
          })
          .addCase(postDeleteStack.rejected, (state, action) => {
            state.status.deleteStack = 'failed';
            state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
          })
        //other bulk operations
          .addCase(postBulkStack.pending, (state)=> {
            state.status.bulkStack = 'loading';
          })
          .addCase(postBulkStack.fulfilled, (state, action) => {
            state.status.bulkStack = 'succeeded';
            state.item = action.payload; // The data returned by the payloadCreator
          })
          .addCase(postBulkStack.rejected, (state, action) => {
            state.status.bulkStack = 'failed';
            state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
          })
        //validate stack 
          .addCase(postValidateStack.pending, (state)=> {
            state.status.validateStack = 'loading';
          })
          .addCase(postValidateStack.fulfilled, (state, action) => {
            state.status.validateStack = 'succeeded';
            state.item = action.payload; // The data returned by the payloadCreator
          })
          .addCase(postValidateStack.rejected, (state, action) => {
            state.status.validateStack = 'failed';
            state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
          })
    }
});

export const {
  suspendStackList,
  resetValidateStack
} = suspendStackSlice.actions;
export default suspendStackSlice.reducer;