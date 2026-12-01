import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";


export interface InitialStateType {
  subTab:number;
  items: {
    snapshotRestoreDetails: any | null;
  };
  status: {
    snapshotRestoreDetailsStatus: "idle" | "loading" | "succeeded" | "failed";
  };
  error: string | null;
}

//Initial State
const initialState :InitialStateType= {
  subTab:0,
  items: {
    snapshotRestoreDetails: null,
  },
  status: {
    snapshotRestoreDetailsStatus: "idle",
  },
  error: null,
};

// Api calls

//fething snapshot restore details 
export const fetchRestoreDetails = createAsyncThunk(
  "workload/snapshotRestoreDetails", // Action type prefix
  async (snapshot_id:string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/backups/workloads/snapshot/${snapshot_id}`);
      return response.data;
    } catch (error: any) {
      // Use rejectWithValue to pass a custom error payload
      return rejectWithValue(
        error.response.data || "Failed to fetch workloads data"
      );
    }
  }
);

const workloadListSlice = createSlice({
  name: "workloadRestore",
  initialState: initialState,
  reducers: {
    resetSnapshotRestoreDetails:(state)=>{
      state.items.snapshotRestoreDetails = null;
      state.status.snapshotRestoreDetailsStatus =  "idle";
    },
     setSliceSubTab: (state, action) => {
      state.subTab = action.payload;
    },

  },
  extraReducers: (builder) => {
    builder
      //snapshot restore details
       .addCase(fetchRestoreDetails.pending, (state) => {
        state.status.snapshotRestoreDetailsStatus = "loading";
      })
      .addCase(fetchRestoreDetails.fulfilled, (state, action) => {
        state.status.snapshotRestoreDetailsStatus = "succeeded";
        state.items.snapshotRestoreDetails = action.payload; // The data returned by the payloadCreator
      })
      .addCase(fetchRestoreDetails.rejected, (state, action) => {
        state.status.snapshotRestoreDetailsStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
  }
});

export const { resetSnapshotRestoreDetails,setSliceSubTab } = workloadListSlice.actions;
export default workloadListSlice.reducer;