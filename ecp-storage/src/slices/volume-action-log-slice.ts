import { createSlice } from '@reduxjs/toolkit';

interface VolumeActionLog {
  id: string;
  action: string;
  timestamp: string;
  status: string;
}

interface VolumeActionLogState {
  logs: VolumeActionLog[];
  loading: boolean;
  error: string | null;
}

const initialState: VolumeActionLogState = {
  logs: [],
  loading: false,
  error: null,
};

export const volumeActionLogSlice = createSlice({
  name: 'volumeActionLog',
  initialState,
  reducers: {
    setLogs: (state, action) => {
      state.logs = action.payload;
    },
    addLog: (state, action) => {
      state.logs.push(action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setLogs, addLog, setLoading, setError } = volumeActionLogSlice.actions;
export default volumeActionLogSlice.reducer;