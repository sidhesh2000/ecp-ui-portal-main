//@ts-nocheck
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

//Initial State
const initialState = {
  items: {
    datastoreList: null,
    localities: [],
  },
  status: {
    datastoreListStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    localitiesStatus: "idle",
  },
  error: null,
};

//fetching datastore type + version list for the create form dropdown
export const fetchDatastoreList = createAsyncThunk(
  "configGroups/fetchDatastoreList", // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/datastore_versions", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response.data || "Failed to fetch datastore list"
      );
    }
  }
);

// Trove-specific localities (no shared MFE reducer available)
export const fetchDbLocalities = createAsyncThunk(
  "datastore/fetchLocalities",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/trove/instance_create_options", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      const payload = response.data?.data ?? response.data;
      return payload?.localities ?? [];
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch DB localities"
      );
    }
  }
);

const datastoreSlice = createSlice({
  name: "datastore",
  initialState,
  reducers: {
    resetDatastoreList: (state) => {
      state.items.datastoreList = null;
      state.status.datastoreListStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      //fetch datastore list
      .addCase(fetchDatastoreList.pending, (state) => {
        state.status.datastoreListStatus = "loading";
      })
      .addCase(fetchDatastoreList.fulfilled, (state, action) => {
        state.status.datastoreListStatus = "succeeded";
        state.items.datastoreList = action.payload;
      })
      .addCase(fetchDatastoreList.rejected, (state, action) => {
        state.status.datastoreListStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      })
      // fetch trove localities
      .addCase(fetchDbLocalities.pending, (state) => {
        state.status.localitiesStatus = "loading";
      })
      .addCase(fetchDbLocalities.fulfilled, (state, action) => {
        state.status.localitiesStatus = "succeeded";
        state.items.localities = action.payload;
      })
      .addCase(fetchDbLocalities.rejected, (state, action) => {
        state.status.localitiesStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
      });
  },
});

export const { resetDatastoreList } = datastoreSlice.actions;
export default datastoreSlice.reducer;
