
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

interface SecurityGroupsType {
  security_group_id: string;
  name: string;
  description: string;
}

// Define API response structure
interface SecurityGroupsResponse {
  data: SecurityGroupsType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface SecurityGroupsState {
  items: SecurityGroupsResponse | null;
  details: Record<string, SecurityGroupsType | null>; 
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

 

//====Initial State ===
const initialState: SecurityGroupsState = {
  // Security Groups
  items: null,
  details: {},
  // Shared
  status: "idle",
  error: null,
};

 
//To read Volume Snapshot data from table list.
export const fetchSecurityGroupsList = createAsyncThunk(
    "network/fetchSecurityGroupsList",
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try{
            const response = await api.get(`/neutron/security-groups`,{
               params: dataItemType,
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch Security Groups data")
        }
    }  
);





//List Volume Snapshot
const networkSecurityGroupListSlice = createSlice({
  name: "SecurityGroupsList",
  initialState: initialState,
  reducers: {
    resetSecurityGroupList: (state) => {
      state.items = null
      state.status = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder 

      // Fetch List
      .addCase(fetchSecurityGroupsList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchSecurityGroupsList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchSecurityGroupsList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })


    }
      });

export const {
  resetSecurityGroupList,
} = networkSecurityGroupListSlice.actions;

export default networkSecurityGroupListSlice.reducer;