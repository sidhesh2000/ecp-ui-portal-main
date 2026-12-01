

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";
import type {  ShareGroupType } from "../slices/share-network-slice";

interface StatusType {
  code: number;
  message: string;
}

interface ShareGroupsResponse {
  data: ShareGroupType[];
  status: StatusType;
  error: string | null;
}


interface ShareGroupUpdateData {
  id?: string;
  share_group_id: string;
  name?: string;
  description?: string;
  
}

interface ShareGroupUpdateResponse {
  data: {
    id: string;
    name: string;
    description: string;
    status: string;
    availability_zone: string;
    share_network_id: string;
    share_network_name: string;
    source_share_group_snapshot_id: string;
    created_at: string;
    consistent_snapshot_support: boolean;
  };
  status: StatusType;
  error: string | null;
}

interface ShareGroupState{
    items: ShareGroupsResponse | null;
  editStatus: "idle" | "loading" | "succeeded" | "failed"; // edit
   updatedShareGroup: ShareGroupUpdateResponse | null; // for update response
   updateError: string | null; // separate error for 
  singleShareGroupDeleteStatus:"idle" | "loading" | "succeeded" | "failed"; //single delete
  error: string | null;
}

// Initial state
const initialDelState: ShareGroupState = {
  items:null,
  editStatus: "idle",
  singleShareGroupDeleteStatus:"idle",
  error: null,
  updatedShareGroup: null,
  updateError: null
};




//single Delete share group snapshot
export const singleDeleteShareGroups = createAsyncThunk(
  "shareGroups/deleteShareGroups",
   async (id: string, { rejectWithValue }) => {
    try{
        const response = await api.delete(`/shares/groups/share_groups/${id}`,{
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


// Update/Edit share group

// Update/Edit share group
export const updateShareGroup = createAsyncThunk(
  "shareGroups/updateShareGroup",
  async (updateData: ShareGroupUpdateData, { rejectWithValue }) => {
    try {
      // Handle both share_group_id and id fields
      const shareGroupId = updateData.share_group_id || updateData.id;
      
      if (!shareGroupId) {
        throw new Error('No share group ID provided');
      }
      
      // Create request body with only the fields to update (excluding IDs)
      const requestBody: { id?: string; name?: string; description?: string } = {};
      
      if (updateData.name !== undefined) {
        requestBody.name = updateData.name;
      }
      if (updateData.description !== undefined) {
        requestBody.description = updateData.description;
      }
      
      console.log('Update API Request:', {
        shareGroupId,
        requestBody,
        url: `/shares/groups/share_groups/${shareGroupId}`
      });
      
      const response = await api.post(`/shares/groups/share_groups/${shareGroupId}`, requestBody, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      
      console.log('Update API Response:', response.data);
      return { data: response.data, updatedId: shareGroupId };
    } catch (error: any) {
      console.error('Update API Error:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);


// Slice
const shareGroupDeleteSlice = createSlice({
  name: 'shareGroupDelete',
  initialState:initialDelState,
  reducers: {
    resetDeleteShareGroup: (state) => {
      state.singleShareGroupDeleteStatus = 'idle';
      state.error = null;
    },
    resetUpdateShareGroup: (state) => {
      state.editStatus = 'idle';
      state.updateError = null;
      state.updatedShareGroup = null;
    },
    clearUpdateErrors: (state) => {
      state.updateError = null;
  }
},
  extraReducers: (builder) => {
    builder
          //delete List // === DELETE ===
            .addCase(singleDeleteShareGroups.pending, (state) => {
              state.singleShareGroupDeleteStatus = 'loading';
            })
            .addCase(singleDeleteShareGroups.fulfilled, (state, action) => {
              state.singleShareGroupDeleteStatus = "succeeded";
              const { deletedId } = action.payload;
              if (state.items?.data) {
                state.items.data = state.items.data.filter(
                  (item: ShareGroupType) => item.id !== deletedId
                );
              }
              state.error = null;
            })
            .addCase(singleDeleteShareGroups.rejected, (state, action) => {
              state.singleShareGroupDeleteStatus = 'failed';
              state.error = (action.payload || action.error.message) as any;
            })

             // === UPDATE ===
            .addCase(updateShareGroup.pending, (state) => {
              state.editStatus = 'loading';
              state.updateError = null;
            })
            .addCase(updateShareGroup.fulfilled, (state, action) => {
              state.editStatus = 'succeeded';
              state.updatedShareGroup = action.payload.data;
              
              // Update the item in the local state if it exists
              const { updatedId } = action.payload;
              if (state.items?.data) {
                const itemIndex = state.items.data.findIndex(
                  (item: ShareGroupType) => item.id === updatedId
                );
                if (itemIndex !== -1) {
                  // Update the item with new data
                  state.items.data[itemIndex] = {
                    ...state.items.data[itemIndex],
                    ...action.payload.data
                  };
                }
              }
              state.updateError = null;
            })
            .addCase(updateShareGroup.rejected, (state, action) => {
              state.editStatus = 'failed';
              state.updateError = (action.payload || action.error.message) as any;
            })
            }
});

export const {
  resetDeleteShareGroup,
  resetUpdateShareGroup,
  clearUpdateErrors
} = shareGroupDeleteSlice.actions;

export default shareGroupDeleteSlice.reducer;
