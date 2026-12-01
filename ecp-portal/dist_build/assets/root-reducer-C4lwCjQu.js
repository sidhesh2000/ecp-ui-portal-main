import { _ as __federation_method_getRemote, b as __federation_method_unwrapDefault, d as createAsyncThunk, c as createSlice, e as dbDashboardSlice } from './db-dashboard-slice-C6um3ay_.js';

const __federation_var_ecpstoreapi$d = await __federation_method_getRemote("ecp-store" , "./api");
 let api$d = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$d); 
const fetchComputeSummary = createAsyncThunk(
  "portal/dashboard/computeSummary",
  // Action type prefix
  async (dataItemType, rejectWithValue) => {
    try {
      const response = await api$d.get(
        "/nova/compute_summary",
        { params: dataItemType },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const fetchVolumeSummary = createAsyncThunk(
  "portal/dashboard/volumeSummary",
  // Action type prefix
  async (dataItemType, rejectWithValue) => {
    try {
      const response = await api$d.get(
        "/cinder/volume_summary",
        { params: dataItemType },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const fetchNetworkSummary = createAsyncThunk(
  "portal/dashboard/networkSummary",
  // Action type prefix
  async (dataItemType, rejectWithValue) => {
    try {
      const response = await api$d.get(
        "/neutron/network/summary",
        { params: dataItemType },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const fetchObjectStoreSummary = createAsyncThunk(
  "portal/dashboard/objectStoreSummary",
  // Action type prefix
  async (dataItemType, rejectWithValue) => {
    try {
      const response = await api$d.get(
        "/cinder/object_store/summary",
        { params: dataItemType },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
const fetchUsageSummary = createAsyncThunk(
  "portal/dashboard/usageSummary",
  // Action type prefix
  async (params) => {
    try {
      const response = await api$d.get(`/usage/summary`, { params }, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return error.response.data;
    }
  }
);
const downloadCSVSummary = createAsyncThunk(
  "portal/dashboard/downloadSummary",
  // Action type prefix
  async (params) => {
    try {
      const response = await api$d.get(`/usage/download_csv`, { params }, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return error.response.data;
    }
  }
);
const initialState$6 = {
  computeSummary: {},
  computeSummaryStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  computeSummaryError: null,
  volumeSummary: {},
  volumeSummaryStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  volumeSummaryError: null,
  networkSummary: {},
  networkSummaryStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  networkSummaryError: null,
  objectStoreSummary: {},
  objectStoreSummaryStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  objectStoreSummaryError: null,
  usageSummary: {},
  usageSummaryStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  usageSummaryError: null,
  usageCSVSummary: "",
  usageCSVSummaryStatus: "idle",
  // 'idle' | 'loading' | 'succeeded' | 'failed'
  usageCSVSummaryError: null
};
const ecpDashboardSlice = createSlice({
  name: "DashboardInfo",
  initialState: initialState$6,
  reducers: {
    resetAllState: (state) => {
      state.computeSummary = initialState$6.computeSummary;
      state.computeSummaryStatus = initialState$6.computeSummaryStatus;
      state.computeSummaryError = initialState$6.computeSummaryError;
      state.volumeSummary = initialState$6.volumeSummary;
      state.volumeSummaryStatus = initialState$6.volumeSummaryStatus;
      state.volumeSummaryError = initialState$6.volumeSummaryError;
      state.networkSummary = initialState$6.networkSummary;
      state.networkSummaryStatus = initialState$6.networkSummaryStatus;
      state.networkSummaryError = initialState$6.networkSummaryError;
      state.objectStoreSummary = initialState$6.objectStoreSummary;
      state.objectStoreSummaryStatus = initialState$6.objectStoreSummaryStatus;
      state.objectStoreSummaryError = initialState$6.objectStoreSummaryError;
      state.usageSummary = initialState$6.usageSummary;
      state.usageSummaryStatus = initialState$6.usageSummaryStatus;
      state.usageSummaryError = initialState$6.usageSummaryError;
      state.usageCSVSummary = initialState$6.usageCSVSummary;
      state.usageCSVSummaryStatus = initialState$6.usageCSVSummaryStatus;
      state.usageCSVSummaryError = initialState$6.usageCSVSummaryError;
    },
    resetUsageCSVSummary: (state) => {
      state.usageCSVSummary = "";
      state.usageCSVSummaryStatus = "idle";
      state.usageCSVSummaryError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchComputeSummary.pending, (state) => {
      state.computeSummaryStatus = "loading";
    }).addCase(fetchComputeSummary.fulfilled, (state, action) => {
      state.computeSummaryStatus = "succeeded";
      state.computeSummary = action.payload;
    }).addCase(fetchComputeSummary.rejected, (state, action) => {
      state.computeSummaryStatus = "failed";
      state.computeSummaryError = action.payload || action.error.message;
    }).addCase(fetchVolumeSummary.pending, (state) => {
      state.volumeSummaryStatus = "loading";
    }).addCase(fetchVolumeSummary.fulfilled, (state, action) => {
      state.volumeSummaryStatus = "succeeded";
      state.volumeSummary = action.payload;
    }).addCase(fetchVolumeSummary.rejected, (state, action) => {
      state.volumeSummaryStatus = "failed";
      state.volumeSummaryError = action.payload || action.error.message;
    }).addCase(fetchNetworkSummary.pending, (state) => {
      state.networkSummaryStatus = "loading";
    }).addCase(fetchNetworkSummary.fulfilled, (state, action) => {
      state.networkSummaryStatus = "succeeded";
      state.networkSummary = action.payload;
    }).addCase(fetchNetworkSummary.rejected, (state, action) => {
      state.networkSummaryStatus = "failed";
      state.volumeSummaryError = action.payload || action.error.message;
    }).addCase(fetchObjectStoreSummary.pending, (state) => {
      state.objectStoreSummaryStatus = "loading";
    }).addCase(fetchObjectStoreSummary.fulfilled, (state, action) => {
      state.objectStoreSummaryStatus = "succeeded";
      state.objectStoreSummary = action.payload;
    }).addCase(fetchObjectStoreSummary.rejected, (state, action) => {
      state.objectStoreSummaryStatus = "failed";
      state.objectStoreSummaryError = action.payload || action.error.message;
    }).addCase(fetchUsageSummary.pending, (state) => {
      state.usageSummaryStatus = "loading";
    }).addCase(fetchUsageSummary.fulfilled, (state, action) => {
      state.usageSummaryStatus = "succeeded";
      state.usageSummary = action.payload;
    }).addCase(fetchUsageSummary.rejected, (state, action) => {
      state.usageSummaryStatus = "failed";
      state.usageSummaryError = action.payload || action.error.message;
    }).addCase(downloadCSVSummary.pending, (state) => {
      state.usageCSVSummaryStatus = "loading";
    }).addCase(downloadCSVSummary.fulfilled, (state, action) => {
      state.usageCSVSummaryStatus = "succeeded";
      state.usageCSVSummary = action.payload;
    }).addCase(downloadCSVSummary.rejected, (state, action) => {
      state.usageCSVSummaryStatus = "failed";
      state.usageSummaryError = action.payload || action.error.message;
    });
  }
});
const { resetAllState: resetAllState$1, resetUsageCSVSummary } = ecpDashboardSlice.actions;
const DashboardSlice = ecpDashboardSlice.reducer;

const __federation_var_ecpstoreapi$c = await __federation_method_getRemote("ecp-store" , "./api");
 let api$c = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$c); 
const initialState$5 = {
  // Security Groups
  items: null,
  details: {},
  // Shared
  status: "idle",
  error: null
};
const fetchProjectList = createAsyncThunk(
  "identity/ProjectList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$c.get(`/auth/projects`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Project List");
    }
  }
);
const projectListSlice = createSlice({
  name: "ProjectList",
  initialState: initialState$5,
  reducers: {
    resetProjectList: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchProjectList.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchProjectList.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchProjectList.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetProjectList
} = projectListSlice.actions;
const projectListSlice$1 = projectListSlice.reducer;

const __federation_var_ecpstoreapi$b = await __federation_method_getRemote("ecp-store" , "./api");
 let api$b = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$b); 
const initialState$4 = {
  items: null,
  status: "idle",
  error: null
};
const fetchApiAccess = createAsyncThunk(
  "identity/apiAccess",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$b.get(`/identity/api-access`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch API Access List");
    }
  }
);
const apiAccessSlice = createSlice({
  name: "apiAccess",
  initialState: initialState$4,
  reducers: {
    resetApiAccess: (state) => {
      state.items = null;
      state.status = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchApiAccess.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchApiAccess.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchApiAccess.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error;
    });
  }
});
const { resetApiAccess } = apiAccessSlice.actions;
const apiAccessSlice$1 = apiAccessSlice.reducer;

const __federation_var_ecpstoreapi$a = await __federation_method_getRemote("ecp-store" , "./api");
 let api$a = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$a); 
const fetchGenerateToken = createAsyncThunk(
  "iframe/generateToken",
  async (dataItem, { rejectWithValue }) => {
    try {
      const response = await api$a.post("/auth/generate-grafana-token", { org_name: dataItem.org_name }, {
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
const iframeTokenSlice$1 = iframeTokenSlice.reducer;

const __federation_var_ecpstoreapi$9 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$9 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$9); 
const createUser = createAsyncThunk(
  "identity/createUser",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api$9.post("/identity/users", payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const editUser = createAsyncThunk(
  "identity/editUser",
  async ({ payload, user_id }, { rejectWithValue }) => {
    try {
      const response = await api$9.post(
        `/identity/users/${user_id}/edit`,
        payload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const changePassword$1 = createAsyncThunk(
  "identity/changePassword",
  async ({ payload, user_id }, { rejectWithValue }) => {
    try {
      const response = await api$9.post(
        `/identity/users/${user_id}/change-password`,
        payload
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const deleteUser = createAsyncThunk(
  "identity/deleteUser",
  async (user_id, { rejectWithValue }) => {
    try {
      const response = await api$9.delete(`/identity/users/${user_id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const disableUser = createAsyncThunk(
  "identity/disableUser",
  async (user_id, { rejectWithValue }) => {
    try {
      const response = await api$9.post(`/identity/users/${user_id}/disable`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const enableUser = createAsyncThunk(
  "identity/enableUser",
  async (user_id, { rejectWithValue }) => {
    try {
      const response = await api$9.post(`/identity/users/${user_id}/enable`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || error);
    }
  }
);
const createUserSlice = createSlice({
  name: "createUser",
  initialState: {
    //create
    createUserStatus: "idle",
    createUserError: null,
    //edit
    editUserStatus: "idle",
    editUserError: null,
    //change password
    changePasswordStatus: "idle",
    changePasswordError: null,
    //delete user
    deleteUserStatus: "idle",
    deleteUserError: null,
    //enable user
    enableUserStatus: "idle",
    enableUserError: null,
    //disable user
    disableUserStatus: "idle",
    disableUserError: null
  },
  reducers: {
    resetCreateUser: (state) => {
      state.createUserStatus = "idle";
      state.createUserError = null;
    },
    resetEditUser: (state) => {
      state.editUserStatus = "idle";
      state.editUserError = null;
    },
    resetChangePassword: (state) => {
      state.changePasswordStatus = "idle";
      state.changePasswordError = null;
    },
    resetDeleteUser: (state) => {
      state.deleteUserStatus = "idle";
      state.deleteUserError = null;
    },
    resetEnableUser: (state) => {
      state.enableUserStatus = "idle";
      state.enableUserError = null;
    },
    resetDisableUser: (state) => {
      state.disableUserStatus = "idle";
      state.disableUserError = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(createUser.pending, (state) => {
      state.createUserStatus = "loading";
    }).addCase(createUser.fulfilled, (state) => {
      state.createUserStatus = "succeeded";
    }).addCase(createUser.rejected, (state, action) => {
      state.createUserStatus = "failed";
      state.createUserError = action.payload || action.error.message;
    }).addCase(editUser.pending, (state) => {
      state.editUserStatus = "loading";
    }).addCase(editUser.fulfilled, (state) => {
      state.editUserStatus = "succeeded";
    }).addCase(editUser.rejected, (state, action) => {
      state.editUserStatus = "failed";
      state.editUserError = action.payload || action.error.message;
    }).addCase(changePassword$1.pending, (state) => {
      state.changePasswordStatus = "loading";
    }).addCase(changePassword$1.fulfilled, (state) => {
      state.changePasswordStatus = "succeeded";
    }).addCase(changePassword$1.rejected, (state, action) => {
      state.changePasswordStatus = "failed";
      state.changePasswordError = action.payload || action.error.message;
    }).addCase(deleteUser.pending, (state) => {
      state.deleteUserStatus = "loading";
    }).addCase(deleteUser.fulfilled, (state) => {
      state.deleteUserStatus = "succeeded";
    }).addCase(deleteUser.rejected, (state, action) => {
      state.deleteUserStatus = "failed";
      state.deleteUserError = action.payload || action.error.message;
    }).addCase(disableUser.pending, (state) => {
      state.disableUserStatus = "loading";
    }).addCase(disableUser.fulfilled, (state) => {
      state.disableUserStatus = "succeeded";
    }).addCase(disableUser.rejected, (state, action) => {
      state.disableUserStatus = "failed";
      state.disableUserError = action.payload || action.error.message;
    }).addCase(enableUser.pending, (state) => {
      state.enableUserStatus = "loading";
    }).addCase(enableUser.fulfilled, (state) => {
      state.enableUserStatus = "succeeded";
    }).addCase(enableUser.rejected, (state, action) => {
      state.enableUserStatus = "failed";
      state.enableUserError = action.payload || action.error.message;
    });
  }
});
const {
  resetCreateUser,
  resetEditUser,
  resetChangePassword,
  resetDeleteUser,
  resetDisableUser,
  resetEnableUser
} = createUserSlice.actions;
const createUserSlice$1 = createUserSlice.reducer;

const __federation_var_ecpstoreapi$8 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$8 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$8); 
const fetchUsersList = createAsyncThunk(
  "identity/userslist",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$8.get(`/identity/users`);
      return response.data?.data ?? [];
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const fetchGroupsList$1 = createAsyncThunk(
  "identity/groupslist",
  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$8.get(`/identity/groups`);
      return response.data?.data ?? [];
    } catch (error) {
      return rejectWithValue(error?.response?.data);
    }
  }
);
const usersListSlice = createSlice({
  name: "users",
  initialState: {
    //Users
    items: [],
    usersStatus: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    usersError: null,
    //Groups
    groups: [],
    groupsStatus: "idle",
    groupsError: null
  },
  reducers: {
    resetUsers: (state) => {
      state.items = [];
      state.usersStatus = "idle";
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchUsersList.pending, (state) => {
      state.usersStatus = "loading";
    }).addCase(fetchUsersList.fulfilled, (state, action) => {
      state.usersStatus = "succeeded";
      state.items = action.payload;
    }).addCase(fetchUsersList.rejected, (state, action) => {
      state.usersStatus = "failed";
      state.usersError = action.payload || action.error.message;
    }).addCase(fetchGroupsList$1.pending, (state) => {
      state.groupsStatus = "loading";
    }).addCase(fetchGroupsList$1.fulfilled, (state, action) => {
      state.groupsStatus = "succeeded";
      state.groups = action.payload;
    }).addCase(fetchGroupsList$1.rejected, (state, action) => {
      state.groupsStatus = "failed";
      state.groupsError = action.payload || action.error.message;
    });
  }
});
const {
  resetUsers
} = usersListSlice.actions;
const usersListSlice$1 = usersListSlice.reducer;

const __federation_var_ecpstoreapi$7 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$7 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$7); 
const fetchUserDetails$1 = createAsyncThunk(
  "storage/VolumeGroupDetails",
  async ({ user_id }, { rejectWithValue }) => {
    try {
      const response = await api$7.get(`/identity/users/${user_id}/details`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const userDetailsSlice = createSlice({
  name: "userDetails",
  initialState: {
    items: null,
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    mainTab: 0
  },
  reducers: {
    resetUserDetails: (state) => {
      state.items = null;
      state.status = "idle";
      state.mainTab = 0;
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchUserDetails$1.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchUserDetails$1.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(fetchUserDetails$1.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const {
  resetUserDetails,
  setSliceMainTab
} = userDetailsSlice.actions;
const userDetailsSlice$1 = userDetailsSlice.reducer;

const __federation_var_ecpstoreapi$6 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$6 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$6); 
const fetchGroupsList = createAsyncThunk(
  "groups/groupsList",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api$6.get("/identity/groups", {
        params: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const createGroup = createAsyncThunk(
  "groups/createGroup",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api$6.post("/identity/groups", dataItemType, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const deleteGroup = createAsyncThunk(
  "groups/deleteGroup",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api$6.delete(`/identity/groups/${dataItemType.groupId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const deleteAllGroups = createAsyncThunk(
  "groups/deleteAllGroups",
  async (dataItemType, { rejectWithValue }) => {
    try {
      const response = await api$6.delete("/identity/groups/bulk_delete", {
        data: dataItemType,
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const fetchGroupMembers = createAsyncThunk(
  "groups/fetchGroupMembers",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api$6.get(`/identity/groups/${payload.groupId}/members`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const addUsersToGroup = createAsyncThunk(
  "groups/addUsersToGroup",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api$6.post(
        `/identity/groups/${payload.groupId}/users/add`,
        { user_ids: payload.userIds },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const removeUsersFromGroup = createAsyncThunk(
  "groups/removeUsersFromGroup",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api$6.post(
        `/identity/groups/${payload.groupId}/users/remove`,
        { user_ids: payload.userIds },
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            "accept": "application/json;charset=utf-8"
          }
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const fetchUsersPool = createAsyncThunk(
  "groups/fetchUsersPool",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$6.get("/identity/users", {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          "accept": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "API Error");
    }
  }
);
const initialState$3 = {
  groupsListSummary: { data: [] },
  groupsListStatus: "idle",
  groupsListError: null,
  createGroupSummary: { data: [] },
  createGroupStatus: "idle",
  createGroupError: null,
  deleteGroupSummary: { data: [] },
  deleteGroupStatus: "idle",
  deleteGroupError: null,
  deleteAllGroupsSummary: { data: [] },
  deleteAllGroupsStatus: "idle",
  deleteAllGroupsError: null,
  groupMembersSummary: { data: [] },
  groupMembersStatus: "idle",
  groupMembersError: null,
  addUsersSummary: { data: [] },
  addUsersStatus: "idle",
  addUsersError: null,
  removeUsersSummary: { data: [] },
  removeUsersStatus: "idle",
  removeUsersError: null,
  usersPoolSummary: { data: [] },
  usersPoolStatus: "idle",
  usersPoolError: null
};
const groupsSlice = createSlice({
  name: "groupsInfo",
  initialState: initialState$3,
  reducers: {
    resetAllState: (state) => {
      state.groupsListSummary = initialState$3.groupsListSummary;
      state.groupsListStatus = initialState$3.groupsListStatus;
      state.groupsListError = initialState$3.groupsListError;
      state.createGroupSummary = initialState$3.createGroupSummary;
      state.createGroupStatus = initialState$3.createGroupStatus;
      state.createGroupError = initialState$3.createGroupError;
      state.deleteGroupSummary = initialState$3.deleteGroupSummary;
      state.deleteGroupStatus = initialState$3.deleteGroupStatus;
      state.deleteGroupError = initialState$3.deleteGroupError;
      state.deleteAllGroupsSummary = initialState$3.deleteAllGroupsSummary;
      state.deleteAllGroupsStatus = initialState$3.deleteAllGroupsStatus;
      state.deleteAllGroupsError = initialState$3.deleteAllGroupsError;
      state.groupMembersSummary = initialState$3.groupMembersSummary;
      state.groupMembersStatus = initialState$3.groupMembersStatus;
      state.groupMembersError = initialState$3.groupMembersError;
      state.addUsersSummary = initialState$3.addUsersSummary;
      state.addUsersStatus = initialState$3.addUsersStatus;
      state.addUsersError = initialState$3.addUsersError;
      state.removeUsersSummary = initialState$3.removeUsersSummary;
      state.removeUsersStatus = initialState$3.removeUsersStatus;
      state.removeUsersError = initialState$3.removeUsersError;
      state.usersPoolSummary = initialState$3.usersPoolSummary;
      state.usersPoolStatus = initialState$3.usersPoolStatus;
      state.usersPoolError = initialState$3.usersPoolError;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchGroupsList.pending, (state) => {
      state.groupsListStatus = "loading";
    }).addCase(fetchGroupsList.fulfilled, (state, action) => {
      state.groupsListStatus = "succeeded";
      state.groupsListSummary = action.payload;
    }).addCase(fetchGroupsList.rejected, (state, action) => {
      state.groupsListStatus = "failed";
      state.groupsListError = action.payload || action.error.message;
    }).addCase(createGroup.pending, (state) => {
      state.createGroupStatus = "loading";
    }).addCase(createGroup.fulfilled, (state, action) => {
      state.createGroupStatus = "succeeded";
      state.createGroupSummary = action.payload;
    }).addCase(createGroup.rejected, (state, action) => {
      state.createGroupStatus = "failed";
      state.createGroupError = action.payload || action.error.message;
    }).addCase(deleteGroup.pending, (state) => {
      state.deleteGroupStatus = "loading";
    }).addCase(deleteGroup.fulfilled, (state, action) => {
      state.deleteGroupStatus = "succeeded";
      state.deleteGroupSummary = action.payload;
    }).addCase(deleteGroup.rejected, (state, action) => {
      state.deleteGroupStatus = "failed";
      state.deleteGroupError = action.payload || action.error.message;
    }).addCase(deleteAllGroups.pending, (state) => {
      state.deleteAllGroupsStatus = "loading";
    }).addCase(deleteAllGroups.fulfilled, (state, action) => {
      state.deleteAllGroupsStatus = "succeeded";
      state.deleteAllGroupsSummary = action.payload;
    }).addCase(deleteAllGroups.rejected, (state, action) => {
      state.deleteAllGroupsStatus = "failed";
      state.deleteAllGroupsError = action.payload || action.error.message;
    }).addCase(fetchGroupMembers.pending, (state) => {
      state.groupMembersStatus = "loading";
    }).addCase(fetchGroupMembers.fulfilled, (state, action) => {
      state.groupMembersStatus = "succeeded";
      state.groupMembersSummary = action.payload;
    }).addCase(fetchGroupMembers.rejected, (state, action) => {
      state.groupMembersStatus = "failed";
      state.groupMembersError = action.payload || action.error.message;
    }).addCase(addUsersToGroup.pending, (state) => {
      state.addUsersStatus = "loading";
    }).addCase(addUsersToGroup.fulfilled, (state, action) => {
      state.addUsersStatus = "succeeded";
      state.addUsersSummary = action.payload;
    }).addCase(addUsersToGroup.rejected, (state, action) => {
      state.addUsersStatus = "failed";
      state.addUsersError = action.payload || action.error.message;
    }).addCase(removeUsersFromGroup.pending, (state) => {
      state.removeUsersStatus = "loading";
    }).addCase(removeUsersFromGroup.fulfilled, (state, action) => {
      state.removeUsersStatus = "succeeded";
      state.removeUsersSummary = action.payload;
    }).addCase(removeUsersFromGroup.rejected, (state, action) => {
      state.removeUsersStatus = "failed";
      state.removeUsersError = action.payload || action.error.message;
    }).addCase(fetchUsersPool.pending, (state) => {
      state.usersPoolStatus = "loading";
    }).addCase(fetchUsersPool.fulfilled, (state, action) => {
      state.usersPoolStatus = "succeeded";
      state.usersPoolSummary = action.payload;
    }).addCase(fetchUsersPool.rejected, (state, action) => {
      state.usersPoolStatus = "failed";
      state.usersPoolError = action.payload || action.error.message;
    });
  }
});
const { resetAllState } = groupsSlice.actions;
const groupsSlice$1 = groupsSlice.reducer;

var define_process_env_default = { };
const __federation_var_ecpstoreapi$5 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$5 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$5); 
const enableAdminFeature = window.appConfig?.ENABLE_ADMIN_FEATURE === "true" || !window.appConfig?.ENABLE_ADMIN_FEATURE && define_process_env_default?.ENABLE_ADMIN_FEATURE === true;
const fetchUserDetails = createAsyncThunk(
  "user/doLogin",
  // Action type prefix
  async (userDetails) => {
    try {
      const response = await api$5.post("/auth/login", userDetails, {
        headers: { "Content-Type": "application/json;charset=utf-8" }
      });
      return response.data;
    } catch (error) {
      return error?.response;
    }
  }
);
const ecpLoginSlice = createSlice({
  name: "userDetails",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    setUserInfoFromLS: (state, action) => {
      state.items = action.payload;
      state.status = action.payload?.token ? "succeeded" : "idle";
    },
    resetUserInfo: (state) => {
      state.items = [];
      state.status = "idle";
    },
    //     updateSelectedProject: (state, action) => {
    //   if (state.items && typeof state.items === "object") {
    //     (state.items as any).selected_project = action.payload;
    //     // Also update localStorage to persist the change
    //     const currentAuthData = localStorage.getItem("userAuthData");
    //     if (currentAuthData) {
    //       try {
    //         const authData = JSON.parse(currentAuthData);
    //         authData.selected_project = action.payload;
    //         localStorage.setItem("userAuthData", JSON.stringify(authData));
    //       } catch (error) {
    //         console.error(
    //           "Error updating localStorage with new selected project:",
    //           error
    //         );
    //       }
    //     }
    //   }
    // },
    updateSelectedProject: (state, action) => {
      if (!state.items || Array.isArray(state.items)) {
        return;
      }
      state.items = {
        ...state.items,
        selected_project: action.payload
      };
      const currentAuthData = localStorage.getItem("userAuthData");
      if (currentAuthData) {
        try {
          const authData = JSON.parse(currentAuthData);
          localStorage.setItem(
            "userAuthData",
            JSON.stringify({
              ...authData,
              selected_project: action.payload,
              isAdmin: enableAdminFeature
            })
          );
        } catch (error) {
          console.error(
            "Error updating localStorage with new selected project:",
            error
          );
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchUserDetails.pending, (state) => {
      state.status = "loading";
    }).addCase(fetchUserDetails.fulfilled, (state, action) => {
      if (action?.payload?.data?.[0]) {
        state.status = "succeeded";
        state.items = action.payload.data?.[0];
        localStorage.setItem("userAuthData", JSON.stringify({ ...action.payload.data?.[0], isAdmin: enableAdminFeature }));
      } else {
        state.status = "succeeded";
        state.items = action?.payload?.data;
      }
    }).addCase(fetchUserDetails.rejected, (state, action) => {
      state.status = "failed";
      state.items = action.payload;
      state.error = action.payload;
    });
  }
});
const {
  setUserInfoFromLS,
  resetUserInfo,
  updateSelectedProject
} = ecpLoginSlice.actions;
const loginSlice = ecpLoginSlice.reducer;

const tabInfoSlice = createSlice({
  name: "tabInfoSlice",
  initialState: {
    url: "",
    data: null
  },
  reducers: {
    setTabInfo: (state, action) => {
      state.url = action.payload.url;
      state.data = action.payload.data;
    }
  }
});
const { setTabInfo } = tabInfoSlice.actions;
const tabInfoSlice$1 = tabInfoSlice.reducer;

const initialState$2 = {
  tabs: [],
  activeTabId: null
};
const getPanelType = (url) => {
  if (url.includes("/dashboard")) return "dashboard";
  if (url.includes("/compute/*")) return "compute";
  if (url.includes("/identity/*")) return "identity";
  if (url.includes("/network/*")) return "network";
  return "unknown";
};
const updateBrowserUrl = (url) => {
  if (typeof globalThis !== "undefined" && globalThis.history) {
    globalThis.history.replaceState(null, "", url);
    globalThis.dispatchEvent(new CustomEvent("urlchange", { detail: { url } }));
  }
};
const tabManagerSlice = createSlice({
  name: "tabManager",
  initialState: initialState$2,
  reducers: {
    // Add a new tab or activate existing one
    addOrActivateTab: (state, action) => {
      const { name, url, panelData } = action.payload;
      const existingTab = state.tabs.find((tab) => tab.name === name);
      if (existingTab) {
        for (const tab of state.tabs) {
          tab.isActive = tab.id === existingTab.id;
          tab.url = tab.id === existingTab.id ? url : tab.url;
        }
        state.activeTabId = existingTab.id;
        updateBrowserUrl(url);
      } else {
        const tabId = `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        for (const tab of state.tabs) {
          tab.isActive = false;
        }
        for (const [index, tab] of state.tabs.entries()) {
          tab.showCloseIcon = index !== 0;
        }
        const newTab = {
          id: tabId,
          name,
          url,
          showCloseIcon: state.tabs.length > 0,
          // New tab has close icon if not first
          state: null,
          isActive: true,
          panelType: getPanelType(url),
          panelData: panelData || {}
        };
        state.tabs.push(newTab);
        state.activeTabId = tabId;
        updateBrowserUrl(url);
      }
    },
    // Activate a specific tab
    activateTab: (state, action) => {
      const tabId = action.payload;
      const tab = state.tabs.find((t) => t.id === tabId);
      if (tab) {
        for (const t of state.tabs) {
          t.isActive = t.id === tabId;
        }
        state.activeTabId = tabId;
        updateBrowserUrl(tab.url);
      }
    },
    // Close a tab
    closeTab: (state, action) => {
      const tabId = action.payload;
      const tabIndex = state.tabs.findIndex((t) => t.id === tabId);
      if (tabIndex > -1 && state.tabs.length > 1) {
        const wasActive = state.tabs[tabIndex].isActive;
        state.tabs.splice(tabIndex, 1);
        if (wasActive && state.tabs.length > 0) {
          let newActiveIndex = tabIndex;
          if (tabIndex >= state.tabs.length) {
            newActiveIndex = state.tabs.length - 1;
          }
          state.tabs[newActiveIndex].isActive = true;
          state.activeTabId = state.tabs[newActiveIndex].id;
          updateBrowserUrl(state.tabs[newActiveIndex].url);
        } else if (state.tabs.length === 0) {
          state.activeTabId = null;
        }
        for (const [index, tab] of state.tabs.entries()) {
          tab.showCloseIcon = index !== 0;
        }
      }
    },
    // Update tab state (for form data preservation)
    updateTabState: (state, action) => {
      const { tabId, newState } = action.payload;
      const tab = state.tabs.find((t) => t.id === tabId);
      if (tab) {
        tab.state = newState;
      }
    },
    // Update tab URL (for sub-navigation within MFEs)
    updateTabUrl: (state, action) => {
      const { tabId, newUrl } = action.payload;
      const tab = state.tabs.find((t) => t.id === tabId);
      if (tab) {
        tab.url = newUrl;
        if (tab.isActive) {
          updateBrowserUrl(newUrl);
        }
      }
    },
    // Clear all tabs (for logout)
    clearAllTabs: (state) => {
      state.tabs = [];
      state.activeTabId = null;
    },
    // Initialize tabs from localStorage (for page refresh recovery)
    initializeTabsFromStorage: (state, action) => {
      const savedTabs = action.payload;
      if (savedTabs && savedTabs.length > 0) {
        state.tabs = savedTabs.map((tab) => ({
          ...tab
        }));
        const activeTab = savedTabs.find((tab) => tab.isActive);
        state.activeTabId = activeTab?.id || savedTabs[0].id;
        for (const tab of state.tabs) {
          tab.isActive = tab.id === state.activeTabId;
        }
      }
    },
    // Reorder tabs (for drag and drop functionality)
    reorderTabs: (state, action) => {
      const { fromIndex, toIndex } = action.payload;
      if (fromIndex >= 0 && toIndex >= 0 && fromIndex < state.tabs.length && toIndex < state.tabs.length) {
        const [movedTab] = state.tabs.splice(fromIndex, 1);
        state.tabs.splice(toIndex, 0, movedTab);
      }
    }
  }
});
const {
  addOrActivateTab,
  activateTab,
  closeTab,
  updateTabState,
  updateTabUrl,
  clearAllTabs,
  initializeTabsFromStorage,
  reorderTabs
} = tabManagerSlice.actions;
const tabManagerSlice$1 = tabManagerSlice.reducer;

const __federation_var_ecpstoreapi$4 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$4 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$4); 
const redirectToLogin = () => {
  if (typeof window !== "undefined") {
    window.location.href = "/";
    localStorage.clear();
  }
};
const logoutUserAction = createAsyncThunk(
  "user/doLogout",
  // Action type prefix
  async () => {
    try {
      const response = await api$4.post("/auth/logout", {}, {
        headers: {
          "accept": "application/json"
        }
      });
      return response;
    } catch (error) {
      redirectToLogin();
      throw error;
    }
  }
);
const ecpLogoutSlice = createSlice({
  name: "logoutUserDetails",
  initialState: {
    items: [],
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetLogoutData: (state) => {
      state.items = [];
      state.status = "idle";
      state.error = null;
      redirectToLogin();
    }
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUserAction.pending, (state) => {
      state.status = "loading";
    }).addCase(logoutUserAction.fulfilled, (state) => {
      state.status = "succeeded";
      redirectToLogin();
    }).addCase(logoutUserAction.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
      redirectToLogin();
    });
  }
});
const {
  resetLogoutData
} = ecpLogoutSlice.actions;
const logoutSlice = ecpLogoutSlice.reducer;

const __federation_var_ecpstoreapi$3 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$3 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$3); 
const fetchPermission = createAsyncThunk(
  "module/PermissionCheck",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$3.get("/auth/policy-check");
      return response.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed to fetch Volume Permission");
    }
  }
);
const initialState$1 = {
  permissionList: null,
  volumePermissionList: null,
  computePermissionList: null,
  glancePermissionList: null,
  keystonePermissionList: null,
  manilaPermissionList: null,
  heatPermissionList: null,
  magnumPermissionList: null,
  neutronPermissionList: null,
  permissionStatus: "idle",
  error: null
};
const permissionCheckSlice = createSlice({
  name: "PermissionCheck",
  initialState: initialState$1,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchPermission.pending, (state) => {
      state.permissionStatus = "loading";
    }).addCase(fetchPermission.fulfilled, (state, action) => {
      state.permissionStatus = "succeeded";
      state.permissionList = action.payload;
      state.computePermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "nova");
      state.volumePermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "cinder");
      state.glancePermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "glance");
      state.keystonePermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "keystone");
      state.manilaPermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "manila");
      state.heatPermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "heat");
      state.magnumPermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "magnum");
      state.neutronPermissionList = action.payload?.data?.find((el) => el.service?.toLowerCase() === "neutron");
      localStorage.setItem("userPermission", JSON.stringify(action.payload?.data));
    }).addCase(fetchPermission.rejected, (state, action) => {
      state.permissionStatus = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const permissionCheckSlice$1 = permissionCheckSlice.reducer;

const __federation_var_ecpstoreapi$2 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$2 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$2); 
const getFilenameFromContentDisposition$1 = (contentDisposition) => {
  if (!contentDisposition) return null;
  const filenameMatch = contentDisposition.match(
    /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
  );
  if (filenameMatch && filenameMatch[1]) {
    return filenameMatch[1].replace(/['"]/g, "");
  }
  return null;
};
const downloadRCFile = createAsyncThunk(
  "portal/downloadRCFile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$2.get("/identity/rc-file", {
        responseType: "blob",
        // Important: Handle response as blob
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/octet-stream"
          // Accept binary data
        }
      });
      const contentDisposition = response.headers["content-disposition"];
      const extractedFilename = getFilenameFromContentDisposition$1(contentDisposition);
      const filename = extractedFilename || "Alpha-rc.sh";
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return {
        status: {
          message: `Successfully downloaded ${filename}`
        }
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const DownloadRCFileSlice = createSlice({
  name: "downloadRCFile",
  initialState: {
    items: null,
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetDownloadRCFile: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(downloadRCFile.pending, (state) => {
      state.status = "loading";
    }).addCase(downloadRCFile.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(downloadRCFile.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetDownloadRCFile } = DownloadRCFileSlice.actions;
const downloadRCFileSlice = DownloadRCFileSlice.reducer;

const __federation_var_ecpstoreapi$1 = await __federation_method_getRemote("ecp-store" , "./api");
 let api$1 = __federation_method_unwrapDefault(__federation_var_ecpstoreapi$1); 
const getFilenameFromContentDisposition = (contentDisposition) => {
  if (!contentDisposition) return null;
  const filenameMatch = contentDisposition.match(
    /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
  );
  if (filenameMatch && filenameMatch[1]) {
    return filenameMatch[1].replace(/['"]/g, "");
  }
  return null;
};
const downloadYamlFile = createAsyncThunk(
  "portal/downloadYamlFile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api$1.get("/identity/clouds-yaml", {
        responseType: "blob",
        // Important: Handle response as blob
        headers: {
          accept: "application/octet-stream"
          // Accept binary data
        }
      });
      const contentDisposition = response.headers["content-disposition"];
      const extractedFilename = getFilenameFromContentDisposition(contentDisposition);
      const filename = extractedFilename || "Alpha-clouds.yaml";
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return {
        status: {
          message: `Successfully downloaded ${filename}`
        }
      };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
const downloadYamlFileSlice = createSlice({
  name: "downloadYamlFile",
  initialState: {
    items: null,
    status: "idle",
    // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {
    resetDownloadYamlFile: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(downloadYamlFile.pending, (state) => {
      state.status = "loading";
    }).addCase(downloadYamlFile.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.items = action.payload;
    }).addCase(downloadYamlFile.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;
    });
  }
});
const { resetDownloadYamlFile } = downloadYamlFileSlice.actions;
const downloadYamlFileSlice$1 = downloadYamlFileSlice.reducer;

const __federation_var_ecpstoreapi = await __federation_method_getRemote("ecp-store" , "./api");
 let api = __federation_method_unwrapDefault(__federation_var_ecpstoreapi); 
const initialState = {
  isLoading: false,
  successMessage: null,
  error: null,
  validationErrors: []
};
const changePassword = createAsyncThunk(
  "resetPassword/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await api.post("/identity/change-password", passwordData, {
        headers: {
          "Content-Type": "application/json;charset=utf-8"
        }
      });
      return response.data;
    } catch (error) {
      const errorData = error.response?.data;
      if (errorData?.detail) {
        return rejectWithValue(errorData);
      }
      if (errorData?.error?.details) {
        return rejectWithValue(errorData.error.details);
      }
      if (errorData?.status?.message) {
        return rejectWithValue({
          detail: [{ loc: ["general"], msg: errorData.status.message, type: "api_error" }]
        });
      }
      return rejectWithValue({
        detail: [{
          loc: ["general"],
          msg: error.message || errorData || "Failed to change password",
          type: "network_error"
        }]
      });
    }
  }
);
const resetPasswordSlice = createSlice({
  name: "resetPassword",
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.successMessage = null;
      state.error = null;
      state.validationErrors = [];
    },
    clearError: (state) => {
      state.error = null;
      state.validationErrors = [];
    }
  },
  extraReducers: (builder) => {
    builder.addCase(changePassword.pending, (state) => {
      state.isLoading = true;
      state.error = null;
      state.successMessage = null;
      state.validationErrors = [];
    }).addCase(changePassword.fulfilled, (state, action) => {
      state.isLoading = false;
      state.successMessage = action.payload?.status?.message || action.payload || "Password changed successfully";
      state.error = null;
      state.validationErrors = [];
    }).addCase(changePassword.rejected, (state, action) => {
      state.isLoading = false;
      state.successMessage = null;
      const errorPayload = action.payload;
      if (errorPayload?.detail && Array.isArray(errorPayload.detail)) {
        state.validationErrors = errorPayload.detail;
        state.error = errorPayload.detail[0]?.msg || "Password change failed";
      } else {
        state.error = typeof action.payload === "string" ? action.payload : "An unexpected error occurred";
        state.validationErrors = [];
      }
    });
  }
});
const { clearMessages, clearError } = resetPasswordSlice.actions;
const resetPasswordSlice$1 = resetPasswordSlice.reducer;
const selectIsLoading = (state) => state.resetPasswordReducer?.isLoading || false;
const selectSuccessMessage = (state) => state.resetPasswordReducer?.successMessage || null;
const selectError = (state) => state.resetPasswordReducer?.error || null;

const __federation_var_ecpcomputecomputeslice = await __federation_method_getRemote("ecp-compute" , "./compute-slice");
 let computeSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputecomputeslice); 
const __federation_var_ecpnetworkcomputeslice = await __federation_method_getRemote("ecp-network" , "./compute-slice");
 let networkSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkcomputeslice); 
const __federation_var_ecpstoragecomputeslice = await __federation_method_getRemote("ecp-storage" , "./compute-slice");
 let storageSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragecomputeslice); 
const __federation_var_ecpcomputeflavorslice = await __federation_method_getRemote("ecp-compute" , "./flavor-slice");
 let flavorSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeflavorslice); 
const __federation_var_ecpcomputecomputegraphsummaryslice = await __federation_method_getRemote("ecp-compute" , "./compute-graph-summary-slice");
 let computeGraphSummarySlice = __federation_method_unwrapDefault(__federation_var_ecpcomputecomputegraphsummaryslice); 
const __federation_var_ecpcomputeavailabilityzonesslice = await __federation_method_getRemote("ecp-compute" , "./availability-zones-slice");
 let availabilityZonesSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeavailabilityzonesslice); 
const __federation_var_ecpcomputeapptabcontrollerslice = await __federation_method_getRemote("ecp-compute" , "./app-tab-controller-slice");
 let conputeAppTabControllerSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeapptabcontrollerslice); 
const __federation_var_ecpnetworkapptabcontrollerslice = await __federation_method_getRemote("ecp-network" , "./app-tab-controller-slice");
 let networkAppTabControllerSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkapptabcontrollerslice); 
const __federation_var_ecpstorageapptabcontrollerslice = await __federation_method_getRemote("ecp-storage" , "./app-tab-controller-slice");
 let storageAppTabControllerSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageapptabcontrollerslice); 
const __federation_var_ecpcomputecomputelistslice = await __federation_method_getRemote("ecp-compute" , "./compute-list-slice");
 let computeListSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputecomputelistslice); 
const __federation_var_ecpstoragevolumelistslice = await __federation_method_getRemote("ecp-storage" , "./volume-list-slice");
 let volumeListSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumelistslice); 
const __federation_var_ecpstoragevolumedetailsslice = await __federation_method_getRemote("ecp-storage" , "./volume-details-slice");
 let volumeDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumedetailsslice); 
const __federation_var_ecpstoragevolumesnapshotslice = await __federation_method_getRemote("ecp-storage" , "./volume-snapshot-slice");
 let volumeSnapshotSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumesnapshotslice); 
const __federation_var_ecpcomputeinterfaceslice = await __federation_method_getRemote("ecp-compute" , "./interface-slice");
 let computeInterfaceSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeinterfaceslice); 
const __federation_var_ecpcomputeoverviewdetailsslice = await __federation_method_getRemote("ecp-compute" , "./overview-details-slice");
 let computeOverviewDetailSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeoverviewdetailsslice); 
const __federation_var_ecpcomputeactionlogslice = await __federation_method_getRemote("ecp-compute" , "./action-log-slice");
 let computeActionLogSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeactionlogslice); 
const __federation_var_ecpcomputelogslice = await __federation_method_getRemote("ecp-compute" , "./log-slice");
 let computeLogSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputelogslice); 
const __federation_var_ecpcomputeconsoleslice = await __federation_method_getRemote("ecp-compute" , "./console-slice");
 let computeConsoleSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeconsoleslice); 
const __federation_var_ecpcomputekeypairlistslice = await __federation_method_getRemote("ecp-compute" , "./key-pair-list-slice");
 let keyPairListSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputekeypairlistslice); 
const __federation_var_ecpcomputeservergroupslice = await __federation_method_getRemote("ecp-compute" , "./server-group-slice");
 let computeServerGroupSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeservergroupslice); 
const __federation_var_ecpstoragecontainerlistslice = await __federation_method_getRemote("ecp-storage" , "./container-list-slice");
 let containerListSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragecontainerlistslice); 
const __federation_var_ecpstoragecontainerobjectslice = await __federation_method_getRemote("ecp-storage" , "./container-object-slice");
 let ConatinerObjectSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragecontainerobjectslice); 
const __federation_var_ecpstoragevolumecreatecontainerslice = await __federation_method_getRemote("ecp-storage" , "./volume-create-container-slice");
 let CreateObjectStoreSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumecreatecontainerslice); 
const __federation_var_ecpstoragevolumedeletecontainerslice = await __federation_method_getRemote("ecp-storage" , "./volume-delete-container-slice");
 let DeleteObjectStoreSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumedeletecontainerslice); 
const __federation_var_ecpcomputeimagelistslice = await __federation_method_getRemote("ecp-compute" , "./image-list-slice");
 let imageListSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeimagelistslice); 
const __federation_var_ecpcomputeimageformatslice = await __federation_method_getRemote("ecp-compute" , "./image-format-slice");
 let imageFormatSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeimageformatslice); 
const __federation_var_ecpcomputeservergroupinstanceslice = await __federation_method_getRemote("ecp-compute" , "./server-group-instance-slice");
 let computeServerGroupDetailSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeservergroupinstanceslice); 
const __federation_var_ecpcomputeosnamesslice = await __federation_method_getRemote("ecp-compute" , "./os-names-slice");
 let osNamesSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeosnamesslice); 
const __federation_var_ecpcomputekernelnamesslice = await __federation_method_getRemote("ecp-compute" , "./kernel-names-slice");
 let kernelNamesSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputekernelnamesslice); 
const __federation_var_ecpcomputeramdisknamesslice = await __federation_method_getRemote("ecp-compute" , "./ramdisk-names-slice");
 let ramdiskNamesSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeramdisknamesslice); 
const __federation_var_ecpcomputelaunchinstancesilce = await __federation_method_getRemote("ecp-compute" , "./launch-instance-silce");
 let launchInstanceSilce = __federation_method_unwrapDefault(__federation_var_ecpcomputelaunchinstancesilce); 
const __federation_var_ecpstorageobjectstorecreatefolderslice = await __federation_method_getRemote("ecp-storage" , "./object-store-create-folder-slice");
 let objectStoreCreateFolderSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageobjectstorecreatefolderslice); 
const __federation_var_ecpstorageobjectstorecopyfolderslice = await __federation_method_getRemote("ecp-storage" , "./object-store-copy-folder-slice");
 let objectStoreCopyFolderSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageobjectstorecopyfolderslice); 
const __federation_var_ecpstorageobjectstoredeletefolderslice = await __federation_method_getRemote("ecp-storage" , "./object-store-delete-folder-slice");
 let objectStoreDeleteFolderSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageobjectstoredeletefolderslice); 
const __federation_var_ecpstorageobjectstoreuploadfolderslice = await __federation_method_getRemote("ecp-storage" , "./object-store-upload-folder-slice");
 let objectStoreUploadFolderSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageobjectstoreuploadfolderslice); 
const __federation_var_ecpstorageobjectstoreeditfolderslice = await __federation_method_getRemote("ecp-storage" , "./object-store-edit-folder-slice");
 let objectStoreEditFolderSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageobjectstoreeditfolderslice); 
const __federation_var_ecpstorageobjectstoredownloadfolderslice = await __federation_method_getRemote("ecp-storage" , "./object-store-download-folder-slice");
 let objectStoreDownloadFolderSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageobjectstoredownloadfolderslice); 
const __federation_var_ecpcomputeclusterlistslice = await __federation_method_getRemote("ecp-compute" , "./cluster-list-slice");
 let clusterListSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeclusterlistslice); 
const __federation_var_ecpcomputeclustertemplateslice = await __federation_method_getRemote("ecp-compute" , "./cluster-template-slice");
 let clusterTemplateListSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeclustertemplateslice); 
const __federation_var_ecpstoragevolumegrouplistslice = await __federation_method_getRemote("ecp-storage" , "./volume-group-list-slice");
 let volumeGroupListSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumegrouplistslice); 
const __federation_var_ecpstoragevolumegroupdetailsslice = await __federation_method_getRemote("ecp-storage" , "./volume-group-details-slice");
 let volumeGroupDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumegroupdetailsslice); 
const __federation_var_ecpstoragegroupsnapshotslice = await __federation_method_getRemote("ecp-storage" , "./group-snapshot-slice");
 let groupSnapshotSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragegroupsnapshotslice); 
const __federation_var_ecpstoragesecurityservicesslice = await __federation_method_getRemote("ecp-storage" , "./security-services-slice");
 let securityServicesSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesecurityservicesslice); 
const __federation_var_ecpnetworknetworklistslice = await __federation_method_getRemote("ecp-network" , "./network-list-slice");
 let networkListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworklistslice); 
const __federation_var_ecpnetworknetworktopologyslice = await __federation_method_getRemote("ecp-network" , "./network-topology-slice");
 let networkTopologySlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworktopologyslice); 
const __federation_var_ecpnetworkoverviewdetailsslice = await __federation_method_getRemote("ecp-network" , "./overview-details-slice");
 let overviewDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkoverviewdetailsslice); 
const __federation_var_ecpnetworksubnetslistslice = await __federation_method_getRemote("ecp-network" , "./subnets-list-slice");
 let subnetsListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworksubnetslistslice); 
const __federation_var_ecpnetworknetworkrouterslice = await __federation_method_getRemote("ecp-network" , "./network-router-slice");
 let networkRouterListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworkrouterslice); 
const __federation_var_ecpnetworknetworkoverviewdetailsslice = await __federation_method_getRemote("ecp-network" , "./network-overview-details-slice");
 let networkRouterDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworkoverviewdetailsslice); 
const __federation_var_ecpnetworknetworkrouterinterfacedetails = await __federation_method_getRemote("ecp-network" , "./network-router-interface-details");
 let networkRouterInterfaceDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworkrouterinterfacedetails); 
const __federation_var_ecpnetworkportslistslice = await __federation_method_getRemote("ecp-network" , "./ports-list-slice");
 let portsListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkportslistslice); 
const __federation_var_ecpnetworknetworkportdetailsslice = await __federation_method_getRemote("ecp-network" , "./network-port-details-slice");
 let networkPortDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworkportdetailsslice); 
const __federation_var_ecpnetworkloadbalancerslistslice = await __federation_method_getRemote("ecp-network" , "./load-balancers-list-slice");
 let loadBalancersListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkloadbalancerslistslice); 
const __federation_var_ecpnetworklistenerslistslice = await __federation_method_getRemote("ecp-network" , "./listeners-list-slice");
 let networkLoadbalancersListenersListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworklistenerslistslice); 
const __federation_var_ecpnetworkloadbalancerlistenerdetailsslice = await __federation_method_getRemote("ecp-network" , "./loadbalancer-listener-details-slice");
 let listenerPoolsSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkloadbalancerlistenerdetailsslice); 
const __federation_var_ecpnetworksecuritygroupslist = await __federation_method_getRemote("ecp-network" , "./security-groups-list");
 let networkSecurityGroupListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworksecuritygroupslist); 
const __federation_var_ecpnetworknetworksecuritygroupruleslice = await __federation_method_getRemote("ecp-network" , "./network-security-group-rule-slice");
 let networkSecurityGroupRuleList = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworksecuritygroupruleslice); 
const __federation_var_ecpnetworkpoolslistslice = await __federation_method_getRemote("ecp-network" , "./pools-list-slice");
 let networkLoadbalancersPoolsListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkpoolslistslice); 
const __federation_var_ecpnetworknetworkorchestrationresourcetypeslice = await __federation_method_getRemote("ecp-network" , "./network-orchestration-resource-type-slice");
 let orchestrationResourceTypeListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworkorchestrationresourcetypeslice); 
const __federation_var_ecpnetworknetworkorchestrationresourcetypedetailsslice = await __federation_method_getRemote("ecp-network" , "./network-orchestration-resource-type-details-slice");
 let resourceTypeDetailSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworkorchestrationresourcetypedetailsslice); 
const __federation_var_ecpnetworkstacklistslice = await __federation_method_getRemote("ecp-network" , "./stack-list-slice");
 let stackListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkstacklistslice); 
const __federation_var_ecpnetworkstackdetailsslice = await __federation_method_getRemote("ecp-network" , "./stack-details-slice");
 let stackDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkstackdetailsslice); 
const __federation_var_ecpnetworkstackresourcelistslice = await __federation_method_getRemote("ecp-network" , "./stack-resource-list-slice");
 let stackResourceListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkstackresourcelistslice); 
const __federation_var_ecpnetworkstackeventslistslice = await __federation_method_getRemote("ecp-network" , "./stack-events-list-slice");
 let stackEventsListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkstackeventslistslice); 
const __federation_var_ecpnetworkstacktemplateslice = await __federation_method_getRemote("ecp-network" , "./stack-template-slice");
 let stackTemplateSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkstacktemplateslice); 
const __federation_var_ecpnetworkstackresourcedetailslice = await __federation_method_getRemote("ecp-network" , "./stack-resource-detail-slice");
 let stackResourceDetailSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkstackresourcedetailslice); 
const __federation_var_ecpnetworkpreviewstackslice = await __federation_method_getRemote("ecp-network" , "./preview-stack-slice");
 let PreviewStackSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkpreviewstackslice); 
const __federation_var_ecpnetworklaunchstackslice = await __federation_method_getRemote("ecp-network" , "./launch-stack-slice");
 let LaunchStackSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworklaunchstackslice); 
const __federation_var_ecpnetworkfloatingipslistslice = await __federation_method_getRemote("ecp-network" , "./floating-ips-list-slice");
 let floatingIpsListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkfloatingipslistslice); 
const __federation_var_ecpnetworkorchestrationtemplateversionlistslice = await __federation_method_getRemote("ecp-network" , "./orchestration-template-version-list-slice");
 let orchestrationTemplateVersionListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkorchestrationtemplateversionlistslice); 
const __federation_var_ecpnetworknetworktemplateversiondetailslice = await __federation_method_getRemote("ecp-network" , "./network-template-version-detail-slice");
 let detailTemplateVersionSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworknetworktemplateversiondetailslice); 
const __federation_var_ecpstoragesharenetworkslice = await __federation_method_getRemote("ecp-storage" , "./share-network-slice");
 let shareNetworksReducer = __federation_method_unwrapDefault(__federation_var_ecpstoragesharenetworkslice); 
const __federation_var_ecpstoragesharenetworkactionsslice = await __federation_method_getRemote("ecp-storage" , "./share-network-actions-slice");
 let shareNetworkActionsSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharenetworkactionsslice); 
const __federation_var_ecpstorageshareslistslice = await __federation_method_getRemote("ecp-storage" , "./shares-list-slice");
 let sharesListSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageshareslistslice); 
const __federation_var_ecpstoragesharesactionslice = await __federation_method_getRemote("ecp-storage" , "./shares-action-slice");
 let sharesActionSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharesactionslice); 
const __federation_var_ecpstoragesharesdetailsslice = await __federation_method_getRemote("ecp-storage" , "./shares-details.slice");
 let sharesDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharesdetailsslice); 
const __federation_var_ecpstoragesharesnapshotlistslice = await __federation_method_getRemote("ecp-storage" , "./share-snapshot-list-slice");
 let shareSnapshotSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharesnapshotlistslice); 
const __federation_var_ecpstorageaccordianvolumelistdropdownslice = await __federation_method_getRemote("ecp-storage" , "./accordian-volume-list-dropdown-slice");
 let accordianFormVolumeListSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageaccordianvolumelistdropdownslice); 
const __federation_var_ecpstoreglanceslice = await __federation_method_getRemote("ecp-store" , "./glance-slice");
 let glanceSlice = __federation_method_unwrapDefault(__federation_var_ecpstoreglanceslice); 
const __federation_var_ecpstoreunsavedchangesslice = await __federation_method_getRemote("ecp-store" , "./unsaved-changes-slice");
 let unsavedChangesReducer = __federation_method_unwrapDefault(__federation_var_ecpstoreunsavedchangesslice); 
const __federation_var_ecpstoragesharesnapshotactionsslice = await __federation_method_getRemote("ecp-storage" , "./share-snapshot-actions-slice");
 let shareSnapshotActionsSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharesnapshotactionsslice); 
const __federation_var_ecpstoragesharegroupsnapshotlist = await __federation_method_getRemote("ecp-storage" , "./share-group-snapshot-list");
 let shareGroupSnapshotListSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharegroupsnapshotlist); 
const __federation_var_ecpnetworkstacksuspendslice = await __federation_method_getRemote("ecp-network" , "./stack-suspend-slice");
 let suspendStackSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkstacksuspendslice); 
const __federation_var_ecpstoragesharetypesslice = await __federation_method_getRemote("ecp-storage" , "./share-types-slice");
 let shareTypesSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharetypesslice); 
const __federation_var_ecpstoragesharegroupcreateslice = await __federation_method_getRemote("ecp-storage" , "./share-group-create-slice");
 let shareGroupCreateSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharegroupcreateslice); 
const __federation_var_ecpstoragesharegrouptypesslice = await __federation_method_getRemote("ecp-storage" , "./share-group-types-slice");
 let shareGroupTypesSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharegrouptypesslice); 
const __federation_var_ecpstoragesharegroupdeleteslice = await __federation_method_getRemote("ecp-storage" , "./share-group-delete-slice");
 let shareGroupDeleteSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharegroupdeleteslice); 
const __federation_var_ecpstoragesharegroupsnapshotcreateslice = await __federation_method_getRemote("ecp-storage" , "./share-group-snapshot-create-slice");
 let shareGroupSnapshotCreateSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragesharegroupsnapshotcreateslice); 
const __federation_var_ecpstoreneutronslice = await __federation_method_getRemote("ecp-store" , "./neutron-slice");
 let neutronSlice = __federation_method_unwrapDefault(__federation_var_ecpstoreneutronslice); 
const __federation_var_ecpnetworkportallowedslice = await __federation_method_getRemote("ecp-network" , "./port-allowed-slice");
 let portAllowedListSlice = __federation_method_unwrapDefault(__federation_var_ecpnetworkportallowedslice); 
const __federation_var_ecpstoragecreatevolumeslice = await __federation_method_getRemote("ecp-storage" , "./create-volume-slice");
 let createVolumeSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragecreatevolumeslice); 
const __federation_var_ecpstoragevolumeactionslice = await __federation_method_getRemote("ecp-storage" , "./volume-action-slice");
 let volumeActionsSlice = __federation_method_unwrapDefault(__federation_var_ecpstoragevolumeactionslice); 
const __federation_var_ecpcomputeinstanceactionslice = await __federation_method_getRemote("ecp-compute" , "./instance-action-slice");
 let instanceActionSlice = __federation_method_unwrapDefault(__federation_var_ecpcomputeinstanceactionslice); 
const __federation_var_ecpstorageworkloadlistslice = await __federation_method_getRemote("ecp-storage" , "./workload-list-slice");
 let workloadListSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageworkloadlistslice); 
const __federation_var_ecpstorageworkloadsdetailsslice = await __federation_method_getRemote("ecp-storage" , "./workloads-details-slice");
 let workLoadsDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageworkloadsdetailsslice); 
const __federation_var_ecpstorageworkloadrestoredetailsslice = await __federation_method_getRemote("ecp-storage" , "./workload-restore-details-slice");
 let workLoadsRestoreSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageworkloadrestoredetailsslice); 
const __federation_var_ecpstorageworkloadsfilesearchslice = await __federation_method_getRemote("ecp-storage" , "./workloads-file-search-slice");
 let workLoadsFileSearchSlice = __federation_method_unwrapDefault(__federation_var_ecpstorageworkloadsfilesearchslice); 
const __federation_var_ecpdatabasedbinstanceslice = await __federation_method_getRemote("ecp-database" , "./db-instance-slice");
 let dbInstanceSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabasedbinstanceslice); 
const __federation_var_ecpdatabasedbinstancedetailsslice = await __federation_method_getRemote("ecp-database" , "./db-instance-details-slice");
 let dbInstanceDetailsSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabasedbinstancedetailsslice); 
const __federation_var_ecpdatabasedbbackupslice = await __federation_method_getRemote("ecp-database" , "./db-backup-slice");
 let dbBackupSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabasedbbackupslice); 
const __federation_var_ecpdatabasebackupstrategiesslice = await __federation_method_getRemote("ecp-database" , "./backup-strategies-slice");
 let backupStrategiesSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabasebackupstrategiesslice); 
const __federation_var_ecpdatabasedbconfiggroupslice = await __federation_method_getRemote("ecp-database" , "./db-config-group-slice");
 let dbConfigGroupSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabasedbconfiggroupslice); 
const __federation_var_ecpdatabaseconfiggroupslice = await __federation_method_getRemote("ecp-database" , "./config-group-slice");
 let configGroupSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabaseconfiggroupslice); 
const __federation_var_ecpdatabasedatastoreslice = await __federation_method_getRemote("ecp-database" , "./data-store-slice");
 let dataStoreSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabasedatastoreslice); 
const __federation_var_ecpdatabasedbConfigGroupDetailSlice = await __federation_method_getRemote("ecp-database" , "./dbConfigGroupDetailSlice");
 let dbConfigGroupDetailSlice = __federation_method_unwrapDefault(__federation_var_ecpdatabasedbConfigGroupDetailSlice); 
const __federation_var_ecpawxawxdashboardslice = await __federation_method_getRemote("ecp-awx" , "./awx-dashboard-slice");
 let awxDashboardSlice = __federation_method_unwrapDefault(__federation_var_ecpawxawxdashboardslice); 
const __federation_var_ecpawxawxinventoryslice = await __federation_method_getRemote("ecp-awx" , "./awx-inventory-slice");
 let awxInventorySlice = __federation_method_unwrapDefault(__federation_var_ecpawxawxinventoryslice); 
const __federation_var_ecpawxawxcredentialslice = await __federation_method_getRemote("ecp-awx" , "./awx-credential-slice");
 let awxCredentialSlice = __federation_method_unwrapDefault(__federation_var_ecpawxawxcredentialslice); 
const __federation_var_ecpawxawxsourcehostslice = await __federation_method_getRemote("ecp-awx" , "./awx-source-host-slice");
 let awxSourceHostSlice = __federation_method_unwrapDefault(__federation_var_ecpawxawxsourcehostslice); 
const RootReducer = {
  awxDashboardReducer: awxDashboardSlice,
  awxInventoryReducer: awxInventorySlice,
  awxCredentialReducer: awxCredentialSlice,
  awxSourceHostReducer: awxSourceHostSlice,
  dbInstanceReducer: dbInstanceSlice,
  dbInstanceDetailReducer: dbInstanceDetailsSlice,
  dbInstanceDetailsReducer: dbInstanceDetailsSlice,
  dbBackupReducer: dbBackupSlice,
  backupStrategiesReducer: backupStrategiesSlice,
  dbConfigGroupReducer: dbConfigGroupSlice,
  dbDashboardReducer: dbDashboardSlice,
  configGroupReducer: configGroupSlice,
  datastoreReducer: dataStoreSlice,
  dataStoreReducer: dataStoreSlice,
  dbConfigGroupDetail: dbConfigGroupDetailSlice,
  dbConfigGroupDetailReducer: dbConfigGroupDetailSlice,
  unsavedChangesReducer,
  computeReducer: computeSlice,
  loginReducer: loginSlice,
  logoutReducer: logoutSlice,
  permissionCheckReducer: permissionCheckSlice$1,
  downloadRCFileReducer: downloadRCFileSlice,
  networkReducer: networkSlice,
  storageReducer: storageSlice,
  tabInfoReducer: tabInfoSlice$1,
  tabManagerReducer: tabManagerSlice$1,
  dashboardReducer: DashboardSlice,
  availabilityZonesReducer: availabilityZonesSlice,
  flavorReducer: flavorSlice,
  computeGraphSummaryReducer: computeGraphSummarySlice,
  computeAppTabControllerReducer: conputeAppTabControllerSlice,
  networkAppTabControllerReducer: networkAppTabControllerSlice,
  storageAppTabControllerReducer: storageAppTabControllerSlice,
  computeListReducer: computeListSlice,
  volumeListReducer: volumeListSlice,
  volumeDetailsReducer: volumeDetailsSlice,
  computeInterfaceReducer: computeInterfaceSlice,
  computeOverviewDetialsReducer: computeOverviewDetailSlice,
  computeActionLogReducer: computeActionLogSlice,
  computeLogReducer: computeLogSlice,
  computeConsoleReducer: computeConsoleSlice,
  keyPairListReducer: keyPairListSlice,
  volumeSnapshotReducer: volumeSnapshotSlice,
  computeServerGroupListReducer: computeServerGroupSlice,
  imageListReducer: imageListSlice,
  imageFormatReducer: imageFormatSlice,
  osNamesReducer: osNamesSlice,
  kernelNamesReducer: kernelNamesSlice,
  ramdiskNamesReducer: ramdiskNamesSlice,
  launchInstanceReducer: launchInstanceSilce,
  serverGroupDetailReducer: computeServerGroupDetailSlice,
  storagecontainerListReducer: containerListSlice,
  storageConatinerObjectReducer: ConatinerObjectSlice,
  storageObjectStoreCreateReducer: CreateObjectStoreSlice,
  storageObjectStoreDeleteFolderReducer: DeleteObjectStoreSlice,
  ObjectStoreCreateFolderReducer: objectStoreCreateFolderSlice,
  objectStoreUploadFolderReducer: objectStoreUploadFolderSlice,
  volumeGroupListReducer: volumeGroupListSlice,
  volumeGroupDetailsReducer: volumeGroupDetailsSlice,
  groupSnapshotReducer: groupSnapshotSlice,
  securityServicesReducer: securityServicesSlice,
  clusterListReducer: clusterListSlice,
  clusterTemplateListReducer: clusterTemplateListSlice,
  objectStoreCopyFolderReducer: objectStoreCopyFolderSlice,
  objectStoreDeleteFolderReducer: objectStoreDeleteFolderSlice,
  objectStoreDownloadFolderReducer: objectStoreDownloadFolderSlice,
  objectStoreEditFolderReducer: objectStoreEditFolderSlice,
  //network reducer}
  networkListReducer: networkListSlice,
  networkTopologySliceReducer: networkTopologySlice,
  networkOverviewDetailsReducer: overviewDetailsSlice,
  networkSubnetsReducer: subnetsListSlice,
  networkRouterListSliceReducer: networkRouterListSlice,
  networkRouterLDetailsReducer: networkRouterDetailsSlice,
  networkRouterInterfaceDetailsReducer: networkRouterInterfaceDetailsSlice,
  networkPortsReducer: portsListSlice,
  networkPortDetailsReducer: networkPortDetailsSlice,
  loadBalancersListReducer: loadBalancersListSlice,
  networkSecurityGroupReducer: networkSecurityGroupListSlice,
  networkSecurityGroupRulesReducer: networkSecurityGroupRuleList,
  networkLoadbalancersListenersListReducer: networkLoadbalancersListenersListSlice,
  listenerPoolsReducer: listenerPoolsSlice,
  networkLoadbalancersPoolsListReducer: networkLoadbalancersPoolsListSlice,
  orchestrationResourceTypeListReducer: orchestrationResourceTypeListSlice,
  resourceTypeDetailReducer: resourceTypeDetailSlice,
  stackListReducer: stackListSlice,
  stackDetailsReducer: stackDetailsSlice,
  stackResourceListReducer: stackResourceListSlice,
  stackEventsListReducer: stackEventsListSlice,
  stackTemplateReducer: stackTemplateSlice,
  stackResourceDetailReducer: stackResourceDetailSlice,
  PreviewStackReducer: PreviewStackSlice,
  LaunchStackReducer: LaunchStackSlice,
  floatingIpsListReducer: floatingIpsListSlice,
  networkOrchTemplateVersionReducer: orchestrationTemplateVersionListSlice,
  detailTemplateVersionReducer: detailTemplateVersionSlice,
  ShareNetworkReducer: shareNetworksReducer,
  shareNetworkActionsReducer: shareNetworkActionsSlice,
  sharesListReducer: sharesListSlice,
  sharesActionReducer: sharesActionSlice,
  sharesDetailsReducer: sharesDetailsSlice,
  shareSnapshotReducer: shareSnapshotSlice,
  accordianFormVolumeListReducer: accordianFormVolumeListSlice,
  shareSnapshotActionsReducer: shareSnapshotActionsSlice,
  shareGroupSnapshotReducer: shareGroupSnapshotListSlice,
  suspendStackReducer: suspendStackSlice,
  shareTypesReducer: shareTypesSlice,
  shareGroupCreateReducer: shareGroupCreateSlice,
  shareGroupTypesReducer: shareGroupTypesSlice,
  shareGroupDeleteReducer: shareGroupDeleteSlice,
  shareGroupSnapshotCreateReducer: shareGroupSnapshotCreateSlice,
  // store slices shared across MFEs.
  neutronSliceReducer: neutronSlice,
  glanceSliceReducer: glanceSlice,
  networkPortAllowedReducer: portAllowedListSlice,
  createVolumeReducer: createVolumeSlice,
  volumeActionsReducer: volumeActionsSlice,
  instanceActionReducer: instanceActionSlice,
  //identity
  projectListReducer: projectListSlice$1,
  apiAccessReducer: apiAccessSlice$1,
  downloadYamlFileReducer: downloadYamlFileSlice$1,
  resetPasswordReducer: resetPasswordSlice$1,
  //identity-admin
  usersListReducer: usersListSlice$1,
  userDetailsReducer: userDetailsSlice$1,
  createUserReducer: createUserSlice$1,
  groupsInfo: groupsSlice$1,
  //workload
  workloadListReducer: workloadListSlice,
  workLoadsDetailsReducer: workLoadsDetailsSlice,
  workLoadsRestoreReducer: workLoadsRestoreSlice,
  workLoadsFileSearchReducer: workLoadsFileSearchSlice,
  iframeTokenReducer: iframeTokenSlice$1
};

const rootReducer = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
    __proto__: null,
    RootReducer
}, Symbol.toStringTag, { value: 'Module' }));

export { fetchUsersPool as A, addUsersToGroup as B, addOrActivateTab as C, updateTabUrl as D, updateTabState as E, closeTab as F, activateTab as G, reorderTabs as H, initializeTabsFromStorage as I, setTabInfo as J, selectIsLoading as K, selectSuccessMessage as L, selectError as M, clearMessages as N, resetUserInfo as O, changePassword as P, downloadRCFile as Q, fetchPermission as R, updateSelectedProject as S, logoutUserAction as T, RootReducer as U, fetchUserDetails as V, rootReducer as W, fetchVolumeSummary as a, fetchNetworkSummary as b, fetchObjectStoreSummary as c, fetchUsageSummary as d, resetUsageCSVSummary as e, fetchComputeSummary as f, downloadCSVSummary as g, fetchProjectList as h, fetchApiAccess as i, fetchGenerateToken as j, changePassword$1 as k, createUser as l, fetchUsersList as m, resetCreateUser as n, editUser as o, resetEditUser as p, resetUserDetails as q, resetAllState$1 as r, fetchGroupsList$1 as s, fetchUserDetails$1 as t, deleteUser as u, disableUser as v, enableUser as w, fetchGroupsList as x, fetchGroupMembers as y, removeUsersFromGroup as z };
