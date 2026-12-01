import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


//fetch permission check from volume policy-check api
export const fetchPermission = createAsyncThunk(
    "module/PermissionCheck",
    async (_, {rejectWithValue}) => {
        try{
            const response = await api.get('/auth/policy-check');
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch Volume Permission")
        }
    }  
);

//API response structure
interface ApiResponseType {
  data: any[];
  status: {
    code: number;
    message: string;
  };
  error: string | null;
}

interface InitialStateType{
    permissionList:ApiResponseType |null; //all permissionlist
    volumePermissionList:Record<string,any> | null; //alpha block storage permission
    computePermissionList?:Record<string,any> | null; //instance,key-pair,server-group permissions
    glancePermissionList?:Record<string,any> | null; //image permissions
    keystonePermissionList?:Record<string,any> | null; 
    manilaPermissionList?:Record<string,any> | null; 
    heatPermissionList?:Record<string,any> | null; 
    magnumPermissionList?:Record<string,any> | null;
    neutronPermissionList?:Record<string,any> | null; 
    permissionStatus: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}

const initialState :InitialStateType ={
    permissionList:null,
    volumePermissionList:null,
    computePermissionList:null,
    glancePermissionList:null,
    keystonePermissionList:null,
    manilaPermissionList:null,
    heatPermissionList:null,
    magnumPermissionList:null,
    neutronPermissionList:null,
    permissionStatus:"idle",
    error:null
}

const permissionCheckSlice=createSlice({
    name: "PermissionCheck",
    initialState:initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(fetchPermission.pending,(state)=>{
            state.permissionStatus="loading"
        })
        .addCase(fetchPermission.fulfilled, (state, action) => {
                state.permissionStatus = "succeeded";
                state.permissionList = action.payload;
                state.computePermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'nova');
                state.volumePermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'cinder');
                state.glancePermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'glance');
                state.keystonePermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'keystone');
                state.manilaPermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'manila');
                state.heatPermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'heat');
                state.magnumPermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'magnum');
                state.neutronPermissionList = action.payload?.data?.find((el:any)=>el.service?.toLowerCase() === 'neutron');
                localStorage.setItem("userPermission", JSON.stringify(action.payload?.data));
              })
        .addCase(fetchPermission.rejected, (state, action) => {
        state.permissionStatus = "failed";
        state.error = (action.payload || action.error.message) as string;
        })
    }
});


export default permissionCheckSlice.reducer;