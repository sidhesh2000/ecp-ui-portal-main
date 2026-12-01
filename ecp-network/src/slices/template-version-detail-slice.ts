
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";

interface TemplateVersionDetailType {
    function: string;
    description: string;
}

// Define API response structure
interface TemplateVersionDetailResponse {
    data: {
        version: string;
        functions: TemplateVersionDetailType[];
    };
    meta?: any;
    status?: { code: number; message: string };
    error?: string | null;
}

interface TemplateVersionDetailState {
    items: TemplateVersionDetailResponse | null;
    details: Record<string, TemplateVersionDetailType | null>;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
}



//====Initial State ===
const initialState: TemplateVersionDetailState = {
    // TempVersion Groups
    items: null,
    details: {},
    // Shared
    status: "idle",
    error: null,
};


//To read Template version data from table list.
export const fetchTemplateVersionDetails = createAsyncThunk<
    TemplateVersionDetailResponse,
    { version: string; refresh?: boolean },
    { rejectValue: string }
>(
    "orchestration/fetchTemplateVersionDetails",
    async ({ version, refresh }, { rejectWithValue }) => {
        try {
            const response = await api.get(
                `/orchestration/template_versions/${version}`,
                {
                    params: refresh ? { refresh } : undefined,
                    headers: {
                        "Content-Type": "application/json;charset=utf-8",
                    },
                });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to fetch Template Version Details")
        }
    }
);







//List Volume Snapshot
const detailTemplateVersionSlice = createSlice({
    name: "TemplateVersionList",
    initialState: initialState,
    reducers: {
        resetTemplateVersionDetail: (state) => {
            state.items = null
            state.status = 'idle'
        },
    },
    extraReducers: (builder) => {
        builder

            // Fetch List
            .addCase(fetchTemplateVersionDetails.pending, (state) => {
                state.status = "loading";
            })
            .addCase(fetchTemplateVersionDetails.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.items = action.payload;
            })
            .addCase(fetchTemplateVersionDetails.rejected, (state, action) => {
                state.status = "failed";
                state.error = (action.payload || action.error.message) as string;
            })


    }
});

export const {
    resetTemplateVersionDetail,
} = detailTemplateVersionSlice.actions;

export default detailTemplateVersionSlice.reducer;