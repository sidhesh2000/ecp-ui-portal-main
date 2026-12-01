import { _ as __federation_method_getRemote, a as __federation_method_unwrapDefault } from './_virtual___federation__-DGSDH3SR.js';
import { c as createAsyncThunk, a as createSlice } from './redux-toolkit.modern-y1Lq5btn.js';

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialDelState = {
  items: null,
  editStatus: "idle",
  singleShareGroupDeleteStatus: "idle",
  error: null,
  updatedShareGroup: null,
  updateError: null
};
const singleDeleteShareGroups = createAsyncThunk(
  "shareGroups/deleteShareGroups",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/shares/groups/share_groups/${id}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("Delete API Response:", response.data);
      return { data: response.data, deletedId: id };
    } catch (error) {
      console.error("Delete API Error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const updateShareGroup = createAsyncThunk(
  "shareGroups/updateShareGroup",
  async (updateData, { rejectWithValue }) => {
    try {
      const shareGroupId = updateData.share_group_id || updateData.id;
      if (!shareGroupId) {
        throw new Error("No share group ID provided");
      }
      const requestBody = {};
      if (updateData.name !== void 0) {
        requestBody.name = updateData.name;
      }
      if (updateData.description !== void 0) {
        requestBody.description = updateData.description;
      }
      console.log("Update API Request:", {
        shareGroupId,
        requestBody,
        url: `/shares/groups/share_groups/${shareGroupId}`
      });
      const response = await api.post(`/shares/groups/share_groups/${shareGroupId}`, requestBody, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      console.log("Update API Response:", response.data);
      return { data: response.data, updatedId: shareGroupId };
    } catch (error) {
      console.error("Update API Error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const shareGroupDeleteSlice = createSlice({
  name: "shareGroupDelete",
  initialState: initialDelState,
  reducers: {
    resetDeleteShareGroup: (state) => {
      state.singleShareGroupDeleteStatus = "idle";
      state.error = null;
    },
    resetUpdateShareGroup: (state) => {
      state.editStatus = "idle";
      state.updateError = null;
      state.updatedShareGroup = null;
    },
    clearUpdateErrors: (state) => {
      state.updateError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(singleDeleteShareGroups.pending, (state) => {
      state.singleShareGroupDeleteStatus = "loading";
    }).addCase(singleDeleteShareGroups.fulfilled, (state, action) => {
      state.singleShareGroupDeleteStatus = "succeeded";
      const { deletedId } = action.payload;
      if (state.items?.data) {
        state.items.data = state.items.data.filter(
          (item) => item.id !== deletedId
        );
      }
      state.error = null;
    }).addCase(singleDeleteShareGroups.rejected, (state, action) => {
      state.singleShareGroupDeleteStatus = "failed";
      state.error = action.payload || action.error.message;
    }).addCase(updateShareGroup.pending, (state) => {
      state.editStatus = "loading";
      state.updateError = null;
    }).addCase(updateShareGroup.fulfilled, (state, action) => {
      state.editStatus = "succeeded";
      state.updatedShareGroup = action.payload.data;
      const { updatedId } = action.payload;
      if (state.items?.data) {
        const itemIndex = state.items.data.findIndex(
          (item) => item.id === updatedId
        );
        if (itemIndex !== -1) {
          state.items.data[itemIndex] = {
            ...state.items.data[itemIndex],
            ...action.payload.data
          };
        }
      }
      state.updateError = null;
    }).addCase(updateShareGroup.rejected, (state, action) => {
      state.editStatus = "failed";
      state.updateError = action.payload || action.error.message;
    });
  }
});
const {
  resetDeleteShareGroup,
  resetUpdateShareGroup,
  clearUpdateErrors
} = shareGroupDeleteSlice.actions;
const shareGroupDeleteSlice_default = shareGroupDeleteSlice.reducer;

export { clearUpdateErrors, shareGroupDeleteSlice_default as default, resetDeleteShareGroup, resetUpdateShareGroup, singleDeleteShareGroups, updateShareGroup };
