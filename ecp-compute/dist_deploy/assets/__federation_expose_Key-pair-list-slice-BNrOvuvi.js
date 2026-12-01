import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-BeNBaqDR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  items: null,
  details: {},
  status: "idle",
  createStatus: "idle",
  error: null
};
const fetchKeyPairList = createAsyncThunk(
  "keypair/fetchKeyPairList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api.get(`/keypairs/keypairs`, {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Key Pair data");
    }
  }
);
const detailsKeyPairList = createAsyncThunk(
  "keypair/detailsKeyPairList",
  async (name, { rejectWithValue }) => {
    try {
      const response = await api.get(`/keypairs/${name}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to read Key Pair details");
    }
  }
);
const addKeyPairList = createAsyncThunk(
  "compute/KeyPairAddList",
  async (KeyPairItemType, { rejectWithValue }) => {
    try {
      const response = await api.post("/keypairs/create_keypair", KeyPairItemType, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const deleteKeyPair = createAsyncThunk(
  "keyPair/deleteKeyPair",
  async (name, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/keypairs/${name}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const keyPairListSlice = createSlice({
  name: "KeyPairList",
  initialState,
  reducers: {
    resetKeyPairList: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchKeyPairList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchKeyPairList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchKeyPairList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(detailsKeyPairList.pending, (state) => {
      state.status = "loading";
    }).addCase(detailsKeyPairList.fulfilled, (state, action) => {
      state.status = "succeeded";
      const name = action.meta.arg;
      state.details[name] = action.payload;
    }).addCase(detailsKeyPairList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(addKeyPairList.pending, (state) => {
      state.createStatus = "loading";
    }).addCase(addKeyPairList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload.data;
    }).addCase(addKeyPairList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(deleteKeyPair.pending, (state) => {
      state.status = "loading";
    }).addCase(deleteKeyPair.fulfilled, (state, action) => {
      state.status = "succeeded";
      if (state.items?.data) {
        state.items.data = state.items.data.filter(
          (item) => item.id !== action.payload
        );
      }
    }).addCase(deleteKeyPair.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetKeyPairList
} = keyPairListSlice.actions;
const keyPairListSlice_default = keyPairListSlice.reducer;

export { addKeyPairList, keyPairListSlice_default as default, deleteKeyPair, detailsKeyPairList, fetchKeyPairList, resetKeyPairList };
