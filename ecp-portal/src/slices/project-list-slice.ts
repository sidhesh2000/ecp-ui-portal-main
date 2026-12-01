
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


export interface Project {
  id: string;
  name: string;
  domain_id: string;
  description: string;
  enabled: string;
  parent_id: string;
  is_domain: boolean;
  tags: any[];
}


interface ProjectDataItemType {
  projects: Project[];
  current_project_id: string;
}

// Define API response structure
interface IdentityProjectsResponse {
  data: ProjectDataItemType[];
  status: {
    code: number;
    message: string;
  };
  error: string | null;
}

interface projectState {
  items: IdentityProjectsResponse | null;
  details: Record<string, ProjectDataItemType | null>; 
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

 

//====Initial State ===
const initialState: projectState = {
  // Security Groups
  items: null,
  details: {},
  // Shared
  status: "idle",
  error: null,
};

 
//To read project list data from table list.
export const fetchProjectList = createAsyncThunk(
    "identity/ProjectList",
    async (_, {rejectWithValue}) => {
        try{
            const response = await api.get(`/auth/projects`,{
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch Project List")
        }
    }  
);





//List ProjectList
const projectListSlice = createSlice({
  name: "ProjectList",
  initialState: initialState,
  reducers: {
    resetProjectList: (state) => {
      state.items = null
      state.status = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder 

      // Fetch List
      .addCase(fetchProjectList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProjectList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchProjectList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })


    }
      });

export const {
  resetProjectList,
} = projectListSlice.actions;

export default projectListSlice.reducer;