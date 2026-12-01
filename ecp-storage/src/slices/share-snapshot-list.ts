// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface DataItemType {
  refresh?: boolean;
}

interface shareSnapshotType {
  id: string;
  name: string;
  description: string;
  size: string;
  status: string; 
  source_share: string;
  share_id: string;
}

interface shareSnapshotDetailType {
  name: string;
  id: string;
  description: string;
  status: string;
  size: string;
  created_at: string;
  source: string;
  source_share_id: string;
}

interface shareSnapshotDetailResponse {
  data: {
    core: shareSnapshotDetailType;
  };
}



// Define API response structure
interface shareSnapshotResponse {
  data: shareSnapshotType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface shareSnapshotState {
  items: shareSnapshotResponse | null;
  details: Record<string, shareSnapshotDetailType | null>;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

//====Initial State ===
const initialState: shareSnapshotState = {
  items: null,
  details: {},
  status: "idle",
  error: null,
};


export const fetchShareSnapshotList = createAsyncThunk<shareSnapshotResponse, DataItemType>(
  "shareSnapshot/fetchList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get("/shares/snapshots/share_snapshots", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });

      console.log("API response data:", response.data); // Log the response here
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || error?.message || "Failed to fetch share snapshot list"
      );
    }
  }
);

//Details Share-snapshot
export const detailsShareSnapshot = createAsyncThunk<
  { data: shareSnapshotDetailType; snapShotId: string },
  string
>(
   "shareSnapshot/fetchDetailsShareSnap",
    async (snapShotId: string, { rejectWithValue }) => {
        try{
            const response = await api.get(`/shares/snapshots/${snapShotId}`,{
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            console.log('Details API Response:', response.data);
            // Extract the core data from the nested response
            const coreData = response.data.data.core;
            return { data: coreData, snapShotId };
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to read share Snapshot Details.")
        }
    }  
);


// List Group Snapshot
const shareSnapshotSlice = createSlice({
  name: "shareSnapshotSlice",
  initialState: initialState,
  reducers: {
    resetShareSnapshotList: (state) => {
      state.items = null
      state.status = 'idle'
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchShareSnapshotList.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
     .addCase(fetchShareSnapshotList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        })
      .addCase(fetchShareSnapshotList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      // Detail List
      .addCase(detailsShareSnapshot.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
     .addCase(detailsShareSnapshot.fulfilled, (state, action) => {
        state.status = "succeeded";
        const { snapShotId, data } = action.payload;
        state.details[snapShotId] = { core: data };
        // Also store in 'core' key for current row expansion
        state.details.core = { core: data };
        })
      .addCase(detailsShareSnapshot.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
  }
});


export const {
  resetShareSnapshotList
} =shareSnapshotSlice.actions;

export default shareSnapshotSlice.reducer;