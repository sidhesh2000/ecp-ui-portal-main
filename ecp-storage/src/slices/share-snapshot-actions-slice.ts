import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface editShareSnapshot {
  snapshot_id?: string;
  name?: string;
  description?: string;
}

interface deleteShareSnapshotType {
  snapshot_id?: string;
}

interface BulkDeleteShareSnapshotType {
  shareSnapshotIds: string[]; // Array of share snapshot IDs as strings
}

interface ActionsInitialState {
  bulkDeletedItems: any | null;
  bulkDeleteStatus: "idle" | "loading" | "succeeded" | "failed";
  bulkDeleteError: string | null;
  deleteItems: any | null;
  deleteStatus: "idle" | "loading" | "succeeded" | "failed";
  deleteError: string | null;
  editItems: any | null;
  editStatus: "idle" | "loading" | "succeeded" | "failed";
  editError: string | null;
}

// Initial State
const initialState: ActionsInitialState = {
  bulkDeletedItems: null,
  bulkDeleteStatus: "idle",
  bulkDeleteError: null,
  deleteItems: null,
  deleteStatus: "idle",
  deleteError: null,
  editItems: null,
  editStatus: "idle",
  editError: null,
};

export const deleteShareSnapshotBulk = createAsyncThunk(
  "storage/shareSnapshot/DeleteBulk",
  async (data: BulkDeleteShareSnapshotType, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/snapshots/share_snapshots/delete",
        {
          snapshot_ids: data.shareSnapshotIds,
        },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteShareSnapshot = createAsyncThunk(
  "storage/FileStorage/ShareSnapshot/deleteShareSnapshot",
  async (deleteShareSnapshot: deleteShareSnapshotType, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `shares/snapshots/${deleteShareSnapshot.snapshot_id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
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

export const editShareSnapshot = createAsyncThunk(
  "storage/filestorage/ShareSnapshot/editShareSnapshot",
  async (newObjectData: editShareSnapshot, { rejectWithValue }) => {
    try {
      const { snapshot_id, ...payloadData } = newObjectData;
      const response = await api.post(
        `/shares/snapshots/${snapshot_id}/edit`,
        payloadData,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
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

const shareSnapshotActionsSlice = createSlice({
  name: "shareSnapshotActions",
  initialState: initialState,
  reducers: {
    resetShareSnapshotBulkDelete: (state) => {
      state.bulkDeletedItems = null;
      state.bulkDeleteError = null;
      state.bulkDeleteStatus = "idle";
    },
    resetDeleteShareSnapshot: (state) => {
      state.deleteItems = [];
      state.deleteStatus = "idle";
      state.deleteError = null;
    },
    resetEditShareSnapshot: (state) => {
      state.editItems = [];
      state.editStatus = "idle";
      state.editError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Bulk Delete Share Snapshot
      .addCase(deleteShareSnapshotBulk.pending, (state) => {
        state.bulkDeleteStatus = "loading";
      })
      .addCase(deleteShareSnapshotBulk.fulfilled, (state, action) => {
        state.bulkDeleteStatus = "succeeded";
        state.bulkDeletedItems = action.payload;
      })
      .addCase(deleteShareSnapshotBulk.rejected, (state, action) => {
        state.bulkDeleteStatus = "failed";
        state.bulkDeleteError = (action.payload || action.error.message) as any;
      })

      // Delete Share Snapshot
      .addCase(deleteShareSnapshot.pending, (state) => {
        state.deleteStatus = "loading";
      })
      .addCase(deleteShareSnapshot.fulfilled, (state, action) => {
        state.deleteStatus = "succeeded";
        state.deleteItems = action.payload;
      })
      .addCase(deleteShareSnapshot.rejected, (state, action) => {
        state.deleteStatus = "failed";
        state.deleteError = (action.payload || action.error.message) as any;
      })

      // Edit Share Snapshot
      .addCase(editShareSnapshot.pending, (state) => {
        state.editStatus = "loading";
      })
      .addCase(editShareSnapshot.fulfilled, (state, action) => {
        state.editStatus = "succeeded";
        state.editItems = action.payload;
      })
      .addCase(editShareSnapshot.rejected, (state, action) => {
        state.editStatus = "failed";
        state.editError = (action.payload || action.error.message) as any;
      });
  },
});

export const {
  resetEditShareSnapshot,
  resetDeleteShareSnapshot,
  resetShareSnapshotBulkDelete,
} = shareSnapshotActionsSlice.actions;
export default shareSnapshotActionsSlice.reducer;
