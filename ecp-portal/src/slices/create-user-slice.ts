import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";
import type {
  ChangePasswordArg,
  CreateUserPayload,
  EditUserArgs,
} from "../pages/identity/users/types";

export const createUser = createAsyncThunk(
  "identity/createUser",
  async (payload: CreateUserPayload, { rejectWithValue }) => {
    try {
      const response = await api.post("/identity/users", payload);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  },
);

export const editUser = createAsyncThunk(
  "identity/editUser",
  async ({ payload, user_id }: EditUserArgs, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/identity/users/${user_id}/edit`,
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  },
);

export const changePassword = createAsyncThunk(
  "identity/changePassword",
  async ({ payload, user_id }: ChangePasswordArg, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/identity/users/${user_id}/change-password`,
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  },
);

export const deleteUser = createAsyncThunk(
  "identity/deleteUser",
  async (user_id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/identity/users/${user_id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  },
);

export const disableUser = createAsyncThunk(
  "identity/disableUser",
  async (user_id: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/identity/users/${user_id}/disable`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  },
);

export const enableUser = createAsyncThunk(
  "identity/enableUser",
  async (user_id: string, { rejectWithValue }) => {
    try {
      const response = await api.post(`/identity/users/${user_id}/enable`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error);
    }
  },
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
    disableUserError: null,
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
    },
  },
  extraReducers: (builder) => {
    builder
      //CREATE
      .addCase(createUser.pending, (state) => {
        state.createUserStatus = "loading";
      })
      .addCase(createUser.fulfilled, (state) => {
        state.createUserStatus = "succeeded";
      })
      .addCase(createUser.rejected, (state, action) => {
        state.createUserStatus = "failed";
        state.createUserError = (action.payload || action.error.message) as any;
      })

      //EDIT
      .addCase(editUser.pending, (state) => {
        state.editUserStatus = "loading";
      })
      .addCase(editUser.fulfilled, (state) => {
        state.editUserStatus = "succeeded";
      })
      .addCase(editUser.rejected, (state, action) => {
        state.editUserStatus = "failed";
        state.editUserError = (action.payload || action.error.message) as any;
      })

      //CHANGE PASSWORD
      .addCase(changePassword.pending, (state) => {
        state.changePasswordStatus = "loading";
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.changePasswordStatus = "succeeded";
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.changePasswordStatus = "failed";
        state.changePasswordError = (action.payload ||
          action.error.message) as any;
      })

      //DELETE USER
      .addCase(deleteUser.pending, (state) => {
        state.deleteUserStatus = "loading";
      })
      .addCase(deleteUser.fulfilled, (state) => {
        state.deleteUserStatus = "succeeded";
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.deleteUserStatus = "failed";
        state.deleteUserError = (action.payload || action.error.message) as any;
      })

      //DISABLE USER
      .addCase(disableUser.pending, (state) => {
        state.disableUserStatus = "loading";
      })
      .addCase(disableUser.fulfilled, (state) => {
        state.disableUserStatus = "succeeded";
      })
      .addCase(disableUser.rejected, (state, action) => {
        state.disableUserStatus = "failed";
        state.disableUserError = (action.payload ||
          action.error.message) as any;
      })

      //ENABLE USER
      .addCase(enableUser.pending, (state) => {
        state.enableUserStatus = "loading";
      })
      .addCase(enableUser.fulfilled, (state) => {
        state.enableUserStatus = "succeeded";
      })
      .addCase(enableUser.rejected, (state, action) => {
        state.enableUserStatus = "failed";
        state.enableUserError = (action.payload || action.error.message) as any;
      });
  },
});

export const {
  resetCreateUser,
  resetEditUser,
  resetChangePassword,
  resetDeleteUser,
  resetDisableUser,
  resetEnableUser,
} = createUserSlice.actions;
export default createUserSlice.reducer;
