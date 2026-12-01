import { createSlice } from '@reduxjs/toolkit';

export const tabInfoSlice = createSlice({
  name: 'tabInfoSlice',
  initialState: {
    url: '',
    data: null
  },
  reducers: {
    setTabInfo: (state, action) => {
      state.url = action.payload.url;
      state.data = action.payload.data;
    }
  },
});

export const { setTabInfo } = tabInfoSlice.actions;
export default tabInfoSlice.reducer;