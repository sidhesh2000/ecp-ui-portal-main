import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "ecp-store/api";

const getFilenameFromContentDisposition = (
  contentDisposition: string
): string | null => {
  if (!contentDisposition) return null;

  // Match: filename="Portal-Dev-openrc.sh" or filename=Portal-Dev-openrc.sh
  const filenameMatch = contentDisposition.match(
    /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
  );

  if (filenameMatch && filenameMatch[1]) {
    // Remove quotes if present
    return filenameMatch[1].replace(/['"]/g, "");
  }

  return null;
};

export const downloadRCFile = createAsyncThunk(
  "portal/downloadRCFile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/identity/rc-file", {
        responseType: "blob", // Important: Handle response as blob
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/octet-stream", // Accept binary data
        },
      });

      // Extract filename from response headers
      const contentDisposition = response.headers["content-disposition"];
      const extractedFilename =
        getFilenameFromContentDisposition(contentDisposition);

      // Use extracted filename or fallback to default
      const filename = extractedFilename || "Alpha-rc.sh";
      // Create download URL and trigger download
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the URL
      window.URL.revokeObjectURL(url);

      return {
        status: {
          message: `Successfully downloaded ${filename}`,
        },
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const DownloadRCFileSlice = createSlice({
  name: "downloadRCFile",
  initialState: {
    items: null as null | { status: { message: string } },
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    resetDownloadRCFile: (state) => {
      state.items = null;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(downloadRCFile.pending, (state) => {
        state.status = "loading";
      })
      .addCase(downloadRCFile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(downloadRCFile.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload || action.error.message) as any;
      });
  },
});

export const { resetDownloadRCFile } = DownloadRCFileSlice.actions;

export default DownloadRCFileSlice.reducer;
