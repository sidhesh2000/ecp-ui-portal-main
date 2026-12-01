import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchServerGroupDetails = createAsyncThunk(
  "compute/fetchServerGroupDetails",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get(`/server_group/${params}`, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);
const computeServerGroupDetailSlice = createSlice({
  name: "computeServerGroupDetails",
  initialState: {
    items: [],
    status: "idle",
    error: null
  },
  reducers: {
    resetServerGroupDetails: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchServerGroupDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchServerGroupDetails.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload?.data || [];
    }).addCase(fetchServerGroupDetails.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetServerGroupDetails } = computeServerGroupDetailSlice.actions;
const serverGroupInstanceSlice = computeServerGroupDetailSlice.reducer;

export { serverGroupInstanceSlice as default, fetchServerGroupDetails, resetServerGroupDetails };
