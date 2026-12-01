
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";


interface DataItemType {
    page?: number;
    per_page?: number;
    sort?: string;
    refresh?: boolean;
}

interface TemplateVersionType {
    version: string;
    type: string;
}

// Define API response structure
interface TemplateVersionResponse {
    data: TemplateVersionType[];
    meta?: any;
    status?: { code: number; message: string };
    error?: string | null;
}

interface TemplateVersionState {
    items: TemplateVersionResponse | null;
    details: Record<string, TemplateVersionType | null>;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}



//====Initial State ===
const initialState: TemplateVersionState = {
    // TempVersion Groups
    items: null,
    details: {},
    // Shared
    status: "idle",
    error: null,
};


//To read Template version data from table list.
export const fetchTemplateVersionList = createAsyncThunk(
    "orchestration/fetchResourceTypeList",
    async (dataItemType: DataItemType, { rejectWithValue }) => {
        try {
            const response = await api.get(`/orchestration/template_versions`, {
                params: dataItemType,
                headers: {
                    "Content-Type": "application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to fetch Template Version data")
        }
    }
);





//List Volume Snapshot
const orchestrationTemplateVersionListSlice = createSlice({
    name: "TemplateVersionList",
    initialState: initialState,
    reducers: {
        resetTemplateVersionList: (state) => {
            state.items = null
            state.status = 'idle'
        },
    },
    extraReducers: (builder) => {
        builder

            // Fetch List
            .addCase(fetchTemplateVersionList.pending, (state) => {
                state.status = "loading";
            })
            .addCase(fetchTemplateVersionList.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.items = action.payload;
            })
            .addCase(fetchTemplateVersionList.rejected, (state, action) => {
                state.status = "failed";
                state.error = (action.payload || action.error.message) as string;
            })


    }
});

export const {
    resetTemplateVersionList,
} = orchestrationTemplateVersionListSlice.actions;

export default orchestrationTemplateVersionListSlice.reducer;