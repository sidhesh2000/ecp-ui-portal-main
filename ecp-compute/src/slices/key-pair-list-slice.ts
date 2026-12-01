import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


interface DataItemType {
  page?: number;
  per_page?: number;
  sort?: string;
  refresh?: boolean;
}

interface KeyPairType {
  name: string;
  type: string;
  fingerprint: string;
  user_id: string;
  created_at: string;
  id?: string; 
  public_key: string;
  private_key: string;
}

// Define API response structure
interface KeyPairApiResponse {
  data: KeyPairType[];
  meta?: any;
  status?: { code: number; message: string };
  error?: string | null;
}

interface KeyPairState {
  items: KeyPairApiResponse | null;
  details: Record<string, KeyPairApiResponse | null>;
  status: "idle" | "loading" | "succeeded" | "failed"; // fetch
  createStatus: "idle" | "loading" | "succeeded" | "failed"; // create
  error: string | null;
}

 //====Initial State ===
const initialState: KeyPairState = {
  items: null,
  details: {},
  status: "idle",
  createStatus: "idle",
  error: null,
};


//To read key pair data from table list.
export const fetchKeyPairList = createAsyncThunk(
    "keypair/fetchKeyPairList",
   async (dataItemType: DataItemType, { rejectWithValue }) => {
        try{
            const response = await api.get(`/keypairs/keypairs`,{
               params: dataItemType,
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to fetch Key Pair data")
        }
    }  
);


//Details KeyPair
export const detailsKeyPairList = createAsyncThunk(
    "keypair/detailsKeyPairList",
    async (name: string, { rejectWithValue }) => {
        try{
            const response = await api.get(`/keypairs/${name}`,{
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        }catch(error: any){
            return rejectWithValue(error?.response?.data || "Failed to read Key Pair details")
        }
    }  
);


//To add key pair data in table list
export const addKeyPairList = createAsyncThunk(
    'compute/KeyPairAddList',
    async (KeyPairItemType:KeyPairType, { rejectWithValue }) =>{
        try{
            const response = await api.post("/keypairs/create_keypair",KeyPairItemType ,{
                headers:{
                    "Content-Type":"application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
  return rejectWithValue(error?.response?.data || error);
}
    }
);


// Delete keypair id
export const deleteKeyPair = createAsyncThunk(
  "keyPair/deleteKeyPair",
  async (name: string,{ rejectWithValue }) => {
    try{
        const response = await api.delete(`/keypairs/${name}`,{
        headers:{
          "Content-Type": "application/json;charset=utf-8",
        },
      });
      return response.data;
    }catch(error: any){
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const keyPairListSlice = createSlice({
  name: "KeyPairList",
  initialState: initialState,
  reducers: {
    resetKeyPairList: (state) => {
      state.items = null
      state.status = 'idle'
    }
  },
  extraReducers: (builder) => {
    builder

      // Fetch List
      .addCase(fetchKeyPairList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchKeyPairList.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchKeyPairList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

      
       // Details Key Pair List
      .addCase(detailsKeyPairList.pending, (state) => {
        state.status = "loading";
      })
      .addCase(detailsKeyPairList.fulfilled, (state, action) => {
        state.status = "succeeded";
        const name = action.meta.arg; // <-- 'name' passed to thunk
        state.details[name] = action.payload; 
      })
      .addCase(detailsKeyPairList.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as string;
      })

    //add List 
      .addCase(addKeyPairList.pending, (state) => {
      //  state.status = 'loading';
         state.createStatus = 'loading';
      })
      .addCase(addKeyPairList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.data; // The data returned by the payloadCreator
      })
      .addCase(addKeyPairList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any; // Use custom payload or default error message
      })

      //delete List // === DELETE ===
      .addCase(deleteKeyPair.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(deleteKeyPair.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (state.items?.data) {
          state.items.data = state.items.data.filter(
            (item) => item.id !== action.payload
          );
        }
      })
      //state.items.data = state.items.data.filter((item: any) => item.id !== action.payload);
     
      .addCase(deleteKeyPair.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload || action.error.message) as any;
      })
  }
});

export const {
  resetKeyPairList
} = keyPairListSlice.actions;

export default keyPairListSlice.reducer;


