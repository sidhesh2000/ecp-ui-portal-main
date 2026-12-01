import { createSlice } from '@reduxjs/toolkit';

export const appTabControllerSlice = createSlice({
  name: 'storageAppTabController',
  initialState: {
    url: '',
    item: {},
    isStateChange: false
  },
  reducers: {
    setTabItems: (state, action) => {
      state.url = action.payload.url;
      state.item = action.payload.item;
      state.isStateChange = action.payload.isStateChange;
    },
    resetTabItems: (state) => {
      state.url = '';
      state.item = {};
      state.isStateChange = false;
    }
  },
});

export const { setTabItems, resetTabItems } = appTabControllerSlice.actions;
export default appTabControllerSlice.reducer;