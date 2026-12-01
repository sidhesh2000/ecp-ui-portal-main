import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";
import type {  ShareGroupSnapshotType } from "../pages/share-group-snapshot/Type/types";

interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

type bulkDeleteShareGroupSnapshotPayload = {
  ids: string[];
};


// Define API response structure
interface ShareGroupSnapshotApiResponse {
  data: ShareGroupSnapshotType[];
  meta?: {
    total: number;
    cache?: {
      last_updated: string;
    };
  };
  status?: { code: number; message: string };
  error?: string | null;
}

// Define detailed response structure
interface ShareGroupSnapshotDetailResponse {
  data: ShareGroupSnapshotType;
  status?: { code: number; message: string };
  error?: string | null;
}

interface ShareGroupSnapshotState {
  items: ShareGroupSnapshotApiResponse | null;
  details: Record<string, ShareGroupSnapshotDetailResponse  | null>;
  status: "idle" | "loading" | "succeeded" | "failed"; // fetch
  editStatus: "idle" | "loading" | "succeeded" | "failed"; // edit
  singleShareGroupSnapshotDeleteStatus:"idle" | "loading" | "succeeded" | "failed"; //single delete
  bulkShareGroupSnapshotDeleteStatus:"idle" | "loading" | "succeeded" | "failed"; // bulk delete
  error: string | null;
}

//====Initial State ===
const initialState: ShareGroupSnapshotState = {
  items: null,
  details: {}, 
  status: "idle",
  editStatus: "idle",
  singleShareGroupSnapshotDeleteStatus:"idle",
  bulkShareGroupSnapshotDeleteStatus:"idle",
  error: null,
};



//To read share group snapshot data from table list.
export const fetchShareGroupSnapshotList = createAsyncThunk(
    "shareGroupSnapshot/fetchShareGroupSnapshotList",
   async (dataItemType: DataItemType, { rejectWithValue }) => {
        try{
            const response = await api.get(`/shares/group_snapshots/share_group_snapshots`,{
               params: dataItemType,
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch Share Group Snapshot data")
        }
    }  
);

//Details Share Group Snapshot
export const detailsShareGroupSnapshotList = createAsyncThunk(
    "shareGroupSnapshot/detailsShareGroupSnapshotList",
    async (id: string, { rejectWithValue }) => {
        try{
            const response = await api.get(`/shares/group_snapshots/share_group_snapshots/${id}`,{
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to read Share Group Snapshot details")
        }
    }  
);


// Edit share group snapshot
export const editShareGroupSnapshot = createAsyncThunk(
  "shareGroupSnapshot/editShareGroupSnapshot",
  async ({ id, name, description }: { id: string; name: string; description?: string }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shares/group_snapshots/share_group_snapshots/${id}`, {
        name: name.trim(),
        description: description?.trim() || ""
      }, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      console.log('Edit API Response:', response.data);
      return { data: response.data, editedId: id };
    } catch (error: any) {
      console.error('Edit API Error:', error);
      // Better error message extraction
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          error.message || 
                          "Failed to update share group snapshot";
      return rejectWithValue(errorMessage);
    }
  }
);


//single Delete share group snapshot
export const singleDeleteShareGroupSnapshot = createAsyncThunk(
  "shareGroupSnapshot/deleteShareGroupSnapshot",
   async (id: string, { rejectWithValue }) => {
    try{
        const response = await api.delete(`/shares/group_snapshots/share_group_snapshots/${id}`,{
        headers:{
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      console.log('Delete API Response:', response.data);
      return { data: response.data, deletedId: id };
     }catch(error: any){
      console.error('Delete API Error:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);


//bulk delete
export const bulkDeleteShareGroupSnapshot = createAsyncThunk(
  "shareGroupSnapshot/bulkDeleteShareGroupSnapshot",
   async ( payload :bulkDeleteShareGroupSnapshotPayload ,  { rejectWithValue })=> {
        try{
      const response = await api.post("/shares/share_group_snapshots/delete",payload ,{
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to details
       return rejectWithValue(error?.response?.data || "Failed to Delete Share Group snapshot")
    }
  }
);




const shareGroupSnapshotListSlice = createSlice({
  name: "ShareGroupSnapshotList",
  initialState: initialState,
  reducers: {
    resetShareGroupSnapshotList: (state) => {
      state.items = null
      state.status = 'idle'
    },
    resetShareGroupSnapshotActStatus:(state)=>{
      state.editStatus = "idle";
      state.singleShareGroupSnapshotDeleteStatus = "idle";
      state.bulkShareGroupSnapshotDeleteStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder

      // Fetch List
      .addCase(fetchShareGroupSnapshotList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchShareGroupSnapshotList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchShareGroupSnapshotList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Details Share Group Snapshot List
      .addCase(detailsShareGroupSnapshotList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(detailsShareGroupSnapshotList.fulfilled, (state, action) => {
        state.status = "succeeded";
        const id = action.meta.arg; // ← row.id passed to thunk

        state.details[id] = {
          data: action.payload.data,
          status: action.payload.status,
          error: action.payload.error ?? null,
        };
      })
      .addCase(detailsShareGroupSnapshotList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })


      // Edit share group snapshot
      .addCase(editShareGroupSnapshot.pending, (state) => {
        state.editStatus = 'loading';
      })
      .addCase(editShareGroupSnapshot.fulfilled, (state, action) => {
        state.editStatus = "succeeded";
        const { editedId, data } = action.payload;
        if (state.items?.data) {
          const index = state.items.data.findIndex((item: ShareGroupSnapshotType) => item.id === editedId);
          if (index !== -1 && data.data) {
            state.items.data[index] = {
              ...state.items.data[index],
              name: data.data.name,
              description: data.data.description
            };
          }
        }
        state.error = null;
      })
      .addCase(editShareGroupSnapshot.rejected, (state, action) => {
        state.editStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })


       //delete List // === DELETE ===
      .addCase(singleDeleteShareGroupSnapshot.pending, (state) => {
        state.singleShareGroupSnapshotDeleteStatus = 'loading';
      })
      .addCase(singleDeleteShareGroupSnapshot.fulfilled, (state, action) => {
        state.singleShareGroupSnapshotDeleteStatus = "succeeded";
        const { deletedId } = action.payload;
        if (state.items?.data) {
          state.items.data = state.items.data.filter(
            (item: ShareGroupSnapshotType) => item.id !== deletedId
          );
        }
        state.error = null;
      })
      .addCase(singleDeleteShareGroupSnapshot.rejected, (state, action) => {
        state.singleShareGroupSnapshotDeleteStatus = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })

      //bulk delete snapshot
            .addCase(bulkDeleteShareGroupSnapshot.pending,(state)=>{
              state.bulkShareGroupSnapshotDeleteStatus="idle";
            })
            .addCase(bulkDeleteShareGroupSnapshot.fulfilled,(state)=>{
              state.bulkShareGroupSnapshotDeleteStatus = 'succeeded';
            })
            .addCase(bulkDeleteShareGroupSnapshot.rejected,(state,action)=>{
              state.bulkShareGroupSnapshotDeleteStatus = 'failed';
              state.error = action.payload as string;
            })
  }
});

export const {
  resetShareGroupSnapshotList,
  resetShareGroupSnapshotActStatus
} = shareGroupSnapshotListSlice.actions;

export default shareGroupSnapshotListSlice.reducer;