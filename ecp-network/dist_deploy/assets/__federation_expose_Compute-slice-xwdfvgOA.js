import { c as createSlice } from './redux-toolkit.modern-B8fALScs.js';

const counterSlice = createSlice({
  name: "networkCounter",
  initialState: {
    value: 0
  },
  reducers: {
    increment: (state) => {
      state.value += 1;
    },
    decrement: (state) => {
      state.value -= 1;
    },
    incrementByAmount: (state, action) => {
      state.value += action.payload;
    }
  }
});
const { increment, decrement, incrementByAmount } = counterSlice.actions;
const counterSlice_default = counterSlice.reducer;

export { counterSlice, decrement, counterSlice_default as default, increment, incrementByAmount };
