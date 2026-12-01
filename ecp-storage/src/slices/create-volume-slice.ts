import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

interface CreateVolumePayload {
  name: string;
  size_gib: number;
  description: string;
  volume_type: string;
  availability_zone: string;
  group_id: string;
  image_id: string;
  source_volume_id: string;
  snapshot_id: string;
}

interface CreateState {
  createVolumeStatus: "idle" | "loading" | "succeeded" | "failed";
  createVolumeError: string | null;
}

const initialState: CreateState = {
  createVolumeStatus: "idle",
  createVolumeError: null,
};

export const createVolume = createAsyncThunk(
  "storage/createVolume",
  async (payload: CreateVolumePayload, { rejectWithValue }) => {
    try {
      const response = await api.post("/cinder/create_volume", payload, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);

const createVolumeSlice = createSlice({
  name: "createVolume",
  initialState: initialState,
  reducers: {
    resetCreateVolume: (state) => {
      state.createVolumeStatus = "idle";
      state.createVolumeError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createVolume.pending, (state) => {
        state.createVolumeStatus = "loading";
      })
      .addCase(createVolume.fulfilled, (state) => {
        state.createVolumeStatus = "succeeded";
      })
      .addCase(createVolume.rejected, (state, action) => {
        state.createVolumeStatus = "failed";
        state.createVolumeError = (action.payload ||
          action.error.message) as any; // Use custom payload or default error message
      });
  },
});

export const { resetCreateVolume } = createVolumeSlice.actions;
export default createVolumeSlice.reducer;
