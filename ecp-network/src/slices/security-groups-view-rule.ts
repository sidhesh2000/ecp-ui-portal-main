
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

// Type for security group rules
interface SecurityGroupRuleType {
    direction: string;
    ether_type: string;
    ip_protocol: string;
    port_range: string;
    remote_ip_prefix: string;
    remote_security_group: string;
    description: string;
  }
  
  // state Type for fetching rules data
  interface SecurityGroupRulesResponse {
    data: SecurityGroupRuleType[];
    meta: any;
    status: {
      code: number;
      message: string;
    };
    error: string | null;
  }
  
  interface SecurityGroupRulesState {
    items: SecurityGroupRulesResponse | null;
    details: Record<string, SecurityGroupRuleType | null>;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
  }

  const initialState:  SecurityGroupRulesState = {
    // Security Groups
    items: null,
    details: {},
    // Shared
    status: "idle",
    error: null,
  };

  
// Define async thunk for fetching security group rules
export const fetchSecurityGroupRules = createAsyncThunk(
    'network/fetchSecurityGroupRules',
    async (sg_id: string, { rejectWithValue }) => {
      try {
        const response = await api.get(`/neutron/security-groups/${sg_id}/rules`, {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
          },
        });
        console.log('API Response:', response.data);  // Add logging here
        return response.data;
      } catch (error: any) {
        console.error('API Error:', error);
        return rejectWithValue(error?.response?.data || "Failed to fetch Security Group Rules data");
      }
    }
  );
  

  
//List Security Group
const networkSecurityGroupRuleList = createSlice({
    name: "SecurityGroupsRuleList",
    initialState: initialState,
    reducers: {
      resetVolumeSecurityGroupRule: (state) =>{
        state.items = null;
state.status = "idle";
      }
    },
    extraReducers: (builder) => {
      builder 
      //SecurityGroup Rule cases
      .addCase(fetchSecurityGroupRules.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchSecurityGroupRules.fulfilled, (state, action) => {
        console.log("Fetched Data:", action.payload); 
        state.status = 'succeeded';
        state.items = action.payload; 
      })
      .addCase(fetchSecurityGroupRules.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
       state.error = action.error.message || "Failed to fetch snapshot details";
      });
    }
      });

export const {
  resetVolumeSecurityGroupRule
} = networkSecurityGroupRuleList.actions;

export default networkSecurityGroupRuleList.reducer;