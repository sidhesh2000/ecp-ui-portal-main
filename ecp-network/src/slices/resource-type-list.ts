
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

interface ResorceListType {
  type: string;
}

// Define API response structure
interface ResourceTypeResponse {
  data: ResorceListType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface ResourceTypeState {
  items: ResourceTypeResponse | null;
  details: Record<string, ResorceListType | null>; 
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

 

//====Initial State ===
const initialState: ResourceTypeState = {
  // Security Groups
  items: null,
  details: {},
  // Shared
  status: "idle",
  error: null,
};

 
//To read Volume Snapshot data from table list.
export const fetchResourceTypeList = createAsyncThunk(
    "network/fetchResourceTypeList",
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try{
            const response = await api.get(`/orchestration/resource_types`,{
               params: dataItemType,
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch Resource Type data")
        }
    }  
);





//List Volume Snapshot
const orchestrationResourceTypeListSlice = createSlice({
  name: "ResourceTypeList",
  initialState: initialState,
  reducers: {
    resetResourceTypeList: (state) => {
      state.items = null
      state.status = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder 

      // Fetch List
      .addCase(fetchResourceTypeList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchResourceTypeList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchResourceTypeList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })


    }
      });

export const {
  resetResourceTypeList,
} = orchestrationResourceTypeListSlice.actions;

export default orchestrationResourceTypeListSlice.reducer;