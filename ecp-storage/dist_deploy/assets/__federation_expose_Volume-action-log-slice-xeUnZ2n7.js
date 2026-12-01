import { a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const initialState = {
  logs: [],
  loading: false,
  error: null
};
const volumeActionLogSlice = createSlice({
  name: "volumeActionLog",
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
    }
  }
});
const { setLogs, addLog, setLoading, setError } = volumeActionLogSlice.actions;
const volumeActionLogSlice_default = volumeActionLogSlice.reducer;

export { addLog, volumeActionLogSlice_default as default, setError, setLoading, setLogs, volumeActionLogSlice };
