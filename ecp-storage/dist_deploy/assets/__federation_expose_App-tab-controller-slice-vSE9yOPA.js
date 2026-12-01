import { a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const appTabControllerSlice = createSlice({
  name: "storageAppTabController",
  initialState: {
    url: "",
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
      state.url = "";
      state.item = {};
      state.isStateChange = false;
    }
  }
});
const { setTabItems, resetTabItems } = appTabControllerSlice.actions;
const appTabControllerSlice_default = appTabControllerSlice.reducer;

export { appTabControllerSlice, appTabControllerSlice_default as default, resetTabItems, setTabItems };
