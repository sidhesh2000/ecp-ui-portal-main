import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface ShareNetworkData {
  name?: string;
  description?: string;
  share_network_id?: string;
  add_security_service_ids?: [];
  remove_security_service_ids?: [];
}
interface FolderType {
  share_network_id?: string;
}
interface CreateShareNetworkType {
  description?: string;
  name?: string;
  neutron_net_id?: string;
  neutron_subnet_id?: string;
}
interface BulkDeleteShareNetworkType {
  shareNetworkIds: string[]; // Array of share network IDs as strings
}

interface ActionsInitialState {
  createItems: any | null;
  createStatus: "idle" | "loading" | "succeeded" | "failed";
  createError: string | null;
  editItems: any | null;
  editStatus: "idle" | "loading" | "succeeded" | "failed";
  editError: string | null;
  deleteItems: any | null;
  deleteStatus: "idle" | "loading" | "succeeded" | "failed";
  deleteError: string | null;
  bulkDeletedItems: any | null;
  bulkDeleteStatus: "idle" | "loading" | "succeeded" | "failed";
  bulkDeleteError: string | null;
}

const initialState: ActionsInitialState = {
  createItems: null,
  createStatus: "idle",
  createError: null,
  editItems: null,
  editStatus: "idle",
  editError: null,
  deleteItems: null,
  deleteStatus: "idle",
  deleteError: null,
  bulkDeletedItems: null,
  bulkDeleteStatus: "idle",
  bulkDeleteError: null,
};

export const EditShareNetwork = createAsyncThunk(
  "storage/FileStorage/editShareNetwork",
  async (EditShareNetworkObj: ShareNetworkData, { rejectWithValue }) => {
    try {
      const { share_network_id, ...payloadData } = EditShareNetworkObj;
      const response = await api.post(
        `/shares/networks/share_networks/${share_network_id}`,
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

export const deleteShareNetwork = createAsyncThunk(
  "storage/FileStorage/ShareNetwork/deleteShareNetwork",
  async (obj: FolderType, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `shares/networks/share_networks/${obj.share_network_id}`,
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

export const createShareNetwork = createAsyncThunk(
  "storage/FileStorage/createShareNetwork",
  async (
    CreateShareNetworkObj: CreateShareNetworkType,
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(
        "/shares/networks/share_networks",
        CreateShareNetworkObj,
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

export const deleteShareNetworkBulk = createAsyncThunk(
  "storage/shareNetwork/DeleteBulk",
  async (data: BulkDeleteShareNetworkType, { rejectWithValue }) => {
    try {
      const response = await api.post(
        "/shares/networks/share_network/delete",
        {
          share_network_ids: data.shareNetworkIds,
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

const shareNetworkActionsSlice = createSlice({
  name: "shareNetworkActions",
  initialState: initialState,
  reducers: {
    resetCreateShareNetwork: (state) => {
      state.createItems = [];
      state.createStatus = "idle";
      state.createError = null;
    },
    resetEditShareNetwork: (state) => {
      state.editItems = [];
      state.editStatus = "idle";
      state.editError = null;
    },
    resetDeleteShareNetwork: (state) => {
      state.deleteItems = [];
      state.deleteStatus = "idle";
      state.deleteError = null;
    },
    resetShareNetworkBulkDelete: (state) => {
      state.bulkDeletedItems = null;
      state.bulkDeleteError = null;
      state.bulkDeleteStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      // Edit Share Network
      .addCase(EditShareNetwork.pending, (state) => {
        state.editStatus = "loading";
      })
      .addCase(EditShareNetwork.fulfilled, (state, action) => {
        state.editStatus = "succeeded";
        state.editItems = action.payload;
      })
      .addCase(EditShareNetwork.rejected, (state, action) => {
        state.editStatus = "failed";
        state.editError = (action.payload || action.error.message) as any;
      })

      // Delete Share Network
      .addCase(deleteShareNetwork.pending, (state) => {
        state.deleteStatus = "loading";
      })
      .addCase(deleteShareNetwork.fulfilled, (state, action) => {
        state.deleteStatus = "succeeded";
        state.deleteItems = action.payload;
      })
      .addCase(deleteShareNetwork.rejected, (state, action) => {
        state.deleteStatus = "failed";
        state.deleteError = (action.payload || action.error.message) as any;
      })

      // create Share Network
      .addCase(createShareNetwork.pending, (state) => {
        state.createStatus = "loading";
      })
      .addCase(createShareNetwork.fulfilled, (state, action) => {
        state.createStatus = "succeeded";
        state.createItems = action.payload;
      })
      .addCase(createShareNetwork.rejected, (state, action) => {
        state.createStatus = "failed";
        state.createError = (action.payload || action.error.message) as any;
      })

      // Bulk Delete Share Network
      .addCase(deleteShareNetworkBulk.pending, (state) => {
        state.bulkDeleteStatus = "loading";
      })
      .addCase(deleteShareNetworkBulk.fulfilled, (state, action) => {
        state.bulkDeleteStatus = "succeeded";
        state.bulkDeletedItems = action.payload;
      })
      .addCase(deleteShareNetworkBulk.rejected, (state, action) => {
        state.bulkDeleteStatus = "failed";
        state.bulkDeleteError = (action.payload || action.error.message) as any;
      });
  },
});

export const {
  resetCreateShareNetwork,
  resetEditShareNetwork,
  resetDeleteShareNetwork,
  resetShareNetworkBulkDelete,
} = shareNetworkActionsSlice.actions;
export default shareNetworkActionsSlice.reducer;
