import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";
import type { bulkDelVolSnapshotPayload, DataItemType, EditVolSanpshotType, UpdateMetadataPayload, VolumeSnapshotState } from '../pages/volumes/snapshots/Type/types';

 //====Initial State ===
const initialState: VolumeSnapshotState = {
  items:null,
  details: {},
  status: {
    volSnapshotListStatus: "idle",
    volSnapShotDetailsStatus:"idle",
    volSnapShotEditStatus:"idle",
    volSnapShotUpdateMetadata: "idle" ,
    volSnapShotSingleDeleteStatus:"idle",
    volSnapShotBulkDeleteStatus:"idle"
  },
  error: null,
  subTab: 0
};


 
//To read Volume Snapshot data from table list.
export const fetchVolumeSnapshotList = createAsyncThunk(
    "volumeSnapshot/fetchVolumeSnapshotList",
    async (dataItemType: DataItemType, {rejectWithValue}) => {
        try{
            const response = await api.get(`/cinder/volume_snapshots`,{
               params: dataItemType,
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch Key Pair data")
        }
    }  
);


// //To get details of Volume snapshot deata

export const fetchVolumeSnapshotDetails = createAsyncThunk(
  'volumeSnapshot/fetchDetail', // Action type prefix
   async ( snapshotId :string , {rejectWithValue})=> {
        try{
      const response = await api.get(`/cinder/volume_snapshots/${snapshotId}`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to details
       return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot details")
    }
  }
);

//edit group snapshot

export const editVolumeSnapshot=createAsyncThunk(
  'volumeSnapshot/edit', // Action type prefix
   async ( {snapshotId,editPayload}:EditVolSanpshotType , {rejectWithValue})=> {
        try{
      const response = await api.post(`/cinder/volume_snapshots/${snapshotId}/edit`, editPayload,{
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to details
       return rejectWithValue(error?.response?.data || "Failed to update volume snapshot")
    }
  }
);

//update metadata
export const updateVolSnapshotMetaData = createAsyncThunk(
  "volumeSnapshot/updateMetadata",
  async ({ snapshot_id, payload }: UpdateMetadataPayload, { rejectWithValue }) => {
    try {
      const response = await api.post(`/cinder/volume_snapshots/${snapshot_id}/metadata`, payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "Failed to update volume snapshot meta data");
    }
  }
);

//single delete
export const singleDeleteVolumeSnapshot = createAsyncThunk(
  'volumeSnapshot/singleDelete', // Action type prefix
   async ( snapshotId :string , {rejectWithValue})=> {
        try{
      const response = await api.delete(`/cinder/volume_snapshots/${snapshotId}`, {
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to details
       return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot details")
    }
  }
);


//bulk delete
export const bulkDeleteVolumeSnapshot = createAsyncThunk(
  'volumeSnapshot/bulkDelete', // Action type prefix
   async ( payload :bulkDelVolSnapshotPayload , {rejectWithValue})=> {
        try{
      const response = await api.post("/cinder/volume_snapshots/delete_snapshots",payload ,{
        headers: {
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to details
       return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot details")
    }
  }
);


//List Volume Snapshot
const volumeSnapshotSlice = createSlice({
  name: "VolumeSnapshotList",
  initialState: initialState,
  reducers: {
    resetVolumeSnapshotList: (state) => {
      state.items = null
      state.status.volSnapshotListStatus = 'idle'
    },
    resetVolumeSnapshotDetails: (state) =>{
      state.details = {};
      state.status.volSnapShotDetailsStatus = "idle";
      state.subTab = 0;
    },
    resetVolumeSnapshotStatus:(state)=>{
      state.status.volSnapShotEditStatus = "idle";
      state.status.volSnapShotSingleDeleteStatus = "idle";
      state.status.volSnapShotBulkDeleteStatus = "idle";
    },    
    setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder 

      // Fetch List
      .addCase(fetchVolumeSnapshotList.pending, (state) => {
        state.status.volSnapshotListStatus = "loading";
      })
      .addCase(fetchVolumeSnapshotList.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status.volSnapshotListStatus = "succeeded";
      })
      .addCase(fetchVolumeSnapshotList.rejected, (state, action) => {
        state.status.volSnapshotListStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })


      //Details cases
      .addCase(fetchVolumeSnapshotDetails.pending, (state) => {
        state.status.volSnapShotDetailsStatus = "loading";
      })
      .addCase(fetchVolumeSnapshotDetails.fulfilled, (state, action) => {
        state.status.volSnapShotDetailsStatus = 'succeeded';
        state.details = action.payload;
      })
      .addCase(fetchVolumeSnapshotDetails.rejected, (state, action) => {
        state.status.volSnapShotDetailsStatus = "failed";
        state.error = action.payload as string;
       // state.error = action.error.message || "Failed to fetch snapshot details";
      })

      //edit snapshot
      .addCase(editVolumeSnapshot.pending,(state)=>{
        state.status.volSnapShotEditStatus="idle";
      })
      .addCase(editVolumeSnapshot.fulfilled,(state)=>{
        state.status.volSnapShotEditStatus = 'succeeded';
      })
      .addCase(editVolumeSnapshot.rejected,(state,action)=>{
        state.status.volSnapShotEditStatus = 'failed';
        state.error = action.payload as string;
      })

      //update metadata snapshot
      .addCase(updateVolSnapshotMetaData.pending,(state)=>{
        state.status.volSnapShotUpdateMetadata="idle";
      })
      .addCase(updateVolSnapshotMetaData.fulfilled,(state)=>{
        state.status.volSnapShotUpdateMetadata = 'succeeded';
      })
      .addCase(updateVolSnapshotMetaData.rejected,(state,action)=>{
        state.status.volSnapShotUpdateMetadata = 'failed';
        state.error = action.payload as string;
      })

      //single delete snapshot
      .addCase(singleDeleteVolumeSnapshot.pending,(state)=>{
        state.status.volSnapShotSingleDeleteStatus="idle";
      })
      .addCase(singleDeleteVolumeSnapshot.fulfilled,(state)=>{
        state.status.volSnapShotSingleDeleteStatus = 'succeeded';
      })
      .addCase(singleDeleteVolumeSnapshot.rejected,(state,action)=>{
        state.status.volSnapShotSingleDeleteStatus = 'failed';
        state.error = action.payload as string;
      })

      //bulk delete snapshot
      .addCase(bulkDeleteVolumeSnapshot.pending,(state)=>{
        state.status.volSnapShotBulkDeleteStatus="idle";
      })
      .addCase(bulkDeleteVolumeSnapshot.fulfilled,(state)=>{
        state.status.volSnapShotBulkDeleteStatus = 'succeeded';
      })
      .addCase(bulkDeleteVolumeSnapshot.rejected,(state,action)=>{
        state.status.volSnapShotBulkDeleteStatus = 'failed';
        state.error = action.payload as string;
      })
    }
      });

export const {
  resetVolumeSnapshotList,resetVolumeSnapshotDetails,resetVolumeSnapshotStatus,setSliceSubTab
} = volumeSnapshotSlice.actions;

export default volumeSnapshotSlice.reducer;