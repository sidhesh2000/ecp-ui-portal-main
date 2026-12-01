import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-Dc18XBky.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const fetchGenerateToken = createAsyncThunk(
  "iframe/generateToken",
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/generate-grafana-token", { org_name: dataItem.org_name }, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error.message || "Failed to generate token");
    }
  }
);
const iframeTokenSlice = createSlice({
  name: "iframeToken",
  initialState: {
    items: {
      token: "",
      token_validity: ""
    },
    status: "idle",
    error: null
  },
  reducers: {
    resetTokenState: (state) => {
      state.items = {
        token: "",
        token_validity: ""
      };
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchGenerateToken.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchGenerateToken.fulfilled, (state, action) => {
      state.status = "succeeded";
      const tokenData = action.payload.data && action.payload.data[0] ? action.payload.data[0] : action.payload;
      const token = tokenData.token || "";
      const currentTime = /* @__PURE__ */ new Date();
      const validityTime = new Date(currentTime.getTime() + 55 * 60 * 1e3);
      state.items = {
        token,
        token_validity: validityTime.toISOString()
        // Store as ISO string
      };
    }).addCase(fetchGenerateToken.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message || "Unknown error";
    });
  }
});
const { resetTokenState } = iframeTokenSlice.actions;
const IframeTokenSlice = iframeTokenSlice.reducer;

export { IframeTokenSlice as default, fetchGenerateToken, resetTokenState };
