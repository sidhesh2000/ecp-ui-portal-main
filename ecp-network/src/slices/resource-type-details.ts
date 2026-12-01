
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Type for resource Type Details

  interface ResourceTypeDetail {
  type: string;
  attributes: string;
  properties: string;
}

  
  // state Type for fetching Resource Details data
  interface ResourceTypeDetailResponse {
  data: ResourceTypeDetail;
  status: {
    code: number;
    message: string;
  };
  error: string | null;
}

interface ResourceTypeDetailState {
  item: ResourceTypeDetailResponse | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  mainTab: number;
}

const initialState: ResourceTypeDetailState = {
  item: null,
  status: "idle",
  error: null,
  mainTab: 0,
};
  

  export const fetchResourceTypeDetail = createAsyncThunk<
  ResourceTypeDetailResponse,
  string,
  { rejectValue: string }
>(
  "orchestration/fetchResourceTypeDetail",
  async (typeName, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/orchestration/resource_types/${typeName}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
          "Failed to fetch Resource Type details"
      );
    }
  }
);

  
//List Resource type details 

const resourceTypeDetailSlice = createSlice({
  name: "resourceTypeDetail",
  initialState,
  reducers: {
    resetResourceTypeDetail: (state) => {
      state.item = null;
      state.status = "idle";
      state.error = null;
      state.mainTab = 0
    },
    setSliceMainTab: (state, action) => {
      state.mainTab = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchResourceTypeDetail.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchResourceTypeDetail.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.item = action.payload;
      })
      .addCase(fetchResourceTypeDetail.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          (action.payload as string) ||
          action.error.message ||
          "Failed to fetch Resource Type details";
      });
  },
});

export const { resetResourceTypeDetail,setSliceMainTab } =
  resourceTypeDetailSlice.actions;

export default resourceTypeDetailSlice.reducer;
