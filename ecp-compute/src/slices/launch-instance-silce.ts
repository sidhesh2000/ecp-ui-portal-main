import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from "ecp-store/api";
import { type LaunchInstancePayload } from "../pages/instances/launch-instance/final-view-instance/final-view-instance";

interface DataItemType {
    page?: number,
    per_page?: number;
    status?: string;
    sort?: string,
    refresh?: boolean;
    az?: string;
}
export const fetchLaunchInstanceNetworkList = createAsyncThunk(
    'compute/launchInstance/NetworkList', // Action type prefix
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get('/neutron/networks?refresh=' + dataItemType?.refresh,
                dataItemType, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            // Use rejectWithValue to pass a custom error payload
            return rejectWithValue(error.response.data);
        }
    }
);

//Details KeyPair
export const fetchLaunchInstanceNetworkDetails = createAsyncThunk(
    "compute/launchInstance/NetworkDetails",
    async (id: string, { rejectWithValue }) => {
        try {
            const response = await api.get(`/neutron/networks/${id}`, {
                headers: {
                    "Content-Type": "application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to read network details")
        }
    }
);

export const fetchLaunchInstanceSecurityGroupsList = createAsyncThunk(
    "compute/launchInstance/SecurityGroupsList",
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get(`/neutron/security-groups`, {
                params: dataItemType,
                headers: {
                    "Content-Type": "application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to fetch Security Groups data")
        }
    }
);

export const fetchLaunchInstanceVolumeType = createAsyncThunk(
    "compute/launchInstance/VolumeType",
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get(`/cinder/volume_type`, {
                params: dataItemType,
                headers: {
                    "Content-Type": "application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to fetch volume type data")
        }
    }
);

export const fetchLaunchInstanceVolumeList = createAsyncThunk(
    'compute/launchInstance/VolumeList',
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const refreshParam = dataItemType.refresh !== undefined ? dataItemType.refresh : false;
            const response = await api.post(`/cinder/volumes?refresh=${refreshParam}`, dataItemType, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response.data);
        }
    }
);


export const fetchLaunchInstanceVolumeSnapshotList = createAsyncThunk(
    "compute/launchInstance/VolumeSnapshotList",
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get(`/cinder/volume_snapshots`, {
                params: dataItemType,
                headers: {
                    "Content-Type": "application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot data")
        }
    }
);

export const fetchLaunchInstanceNetworkPortList = createAsyncThunk(
    "compute/launchInstance/NetworkPortList",
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get(`/nova/network/ports`, {
                params: dataItemType,
                headers: {
                    "Content-Type": "application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to fetch network port data")
        }
    }
);

export const fetchLaunchInstanceComputeSummary = createAsyncThunk(
    "compute/launchInstance/ComputeSummary",
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const response = await api.get(`/nova/compute_summary`, {
                params: dataItemType,
                headers: {
                    "Content-Type": "application/json;charset=utf-8",
                },
            });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error?.response?.data || "Failed to fetch volume snapshot data")
        }
    }
);

export const fetchFlaverQuotaInfo = createAsyncThunk(
    'compute/launchInstance/flaverQuota',
    async (dataItemType: DataItemType, rejectWithValue: any) => {
        try {
            const refreshParam = dataItemType.refresh !== undefined ? dataItemType.refresh : false;
            const response = await api.post(`/flavors/impact?refresh=${refreshParam}`, dataItemType, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response.data);
        }
    }
);

export const createInstance = createAsyncThunk(
    'compute/launchInstance/Create',
    async (dataItemType: LaunchInstancePayload) => {
        try {
            const response = await api.post(`/nova/create_server`, dataItemType, {
                headers: {
                    'Content-Type': 'application/json;charset=utf-8',
                    'accept': 'application/json;charset=utf-8'
                }
            })
            return response.data;
        } catch (error: any) {
            return error.response.data;
        }
    }
);

const initialState = {
    networkItems: [],
    networkDetails: {},
    securityGroupList: [],
    volumeTypes: [],
    volumeList: [],
    volumeSnapshotList: [],
    networkPortList: [],
    computeSummary: {},
    flaverQuotaInfo: {},
    launchInstanceInfo: {},
    networkItemsStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    networkDetailsStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    securityGroupListStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeTypesStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeListStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    volumeSnapshotListStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    networkPortListStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    computeSummaryStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    flaverQuotaInfoStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    launchInstanceInfoStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    networkItemsError: null,
    networkDetailsError: null,
    securityGroupListError: null,
    volumeTypesError: null,
    volumeListError: null,
    volumeSnapshotListError: null,
    networkPortListError: null,
    computeSummaryError: null,
    flaverQuotaInfoError: null,
    launchInstanceInfoError: null,
    unsavedFormInfo: {},
    stepsInfo: [],
    activeTab: 0,
    instanceType: '',
    gpuRequired: '',
    availabilityZone: '',
    launchInstanceCreationStarted: false,
    lastHandledLaunchRequestId: null as string | null
};

const launchInstanceSlice = createSlice({
    name: "launchInstance",
    initialState: initialState,
    reducers: {
        resetLaunchInstanceValue: (state) => {
            state.networkItems = initialState.networkItems;
            state.networkDetails = initialState.networkDetails;
            state.securityGroupList = initialState.securityGroupList;
            state.volumeTypes = initialState.volumeTypes;
            state.volumeList = initialState.volumeList;
            state.volumeSnapshotList = initialState.volumeSnapshotList;
            state.networkPortList = initialState.networkPortList;
            state.computeSummary = initialState.computeSummary;
            state.flaverQuotaInfo = initialState.flaverQuotaInfo;
            state.launchInstanceInfo = initialState.launchInstanceInfo;
            state.networkItemsStatus = initialState.networkItemsStatus;
            state.networkDetailsStatus = initialState.networkDetailsStatus;
            state.securityGroupListStatus = initialState.securityGroupListStatus;
            state.volumeTypesStatus = initialState.volumeTypesStatus;
            state.volumeListStatus = initialState.volumeListStatus;
            state.volumeSnapshotListStatus = initialState.volumeSnapshotListStatus;
            state.networkPortListStatus = initialState.networkPortListStatus;
            state.computeSummaryStatus = initialState.computeSummaryStatus;
            state.flaverQuotaInfoStatus = initialState.flaverQuotaInfoStatus;
            state.launchInstanceInfoStatus = initialState.launchInstanceInfoStatus;
            state.networkItemsError = initialState.networkItemsError;
            state.networkDetailsError = initialState.networkDetailsError;
            state.securityGroupListError = initialState.securityGroupListError;
            state.volumeTypesError = initialState.volumeTypesError;
            state.volumeListError = initialState.volumeListError;
            state.volumeSnapshotListError = initialState.volumeSnapshotListError;
            state.networkPortListError = initialState.networkPortListError;
            state.computeSummaryError = initialState.computeSummaryError;
            state.flaverQuotaInfoError = initialState.flaverQuotaInfoError;
            state.launchInstanceInfoError = initialState.launchInstanceInfoError;
            state.unsavedFormInfo = initialState.unsavedFormInfo;
            state.instanceType = initialState.instanceType;
            state.gpuRequired = initialState.gpuRequired;
            state.availabilityZone = initialState.availabilityZone;
            state.launchInstanceCreationStarted = false;
        },
        setUnsavedFormInfo: (state, action) => {
            state.unsavedFormInfo = action.payload;
        },
        setActiveTabNumber: (state, action) => {
            state.activeTab = action.payload
        },
        setStepsInfo: (state, action) => {
            state.stepsInfo = action.payload
        },
        resetUnsavedFormInfo: (state) => {
            state.unsavedFormInfo = {};
        },
        resetCreateInstanceResponse: (state) => {
            state.launchInstanceInfo = {};
            state.launchInstanceInfoStatus = 'idle';
            state.launchInstanceInfoError = null;
        },
        setLuanchInstanceCreationStart: (state, action) => {
            state.launchInstanceCreationStarted = action.payload
        },
        resetLaunchInstanceCreationStart: (state) => {
            state.launchInstanceCreationStarted = false
        },
        setLastHandledLaunchRequestId: (state, action) => {
            state.lastHandledLaunchRequestId = action.payload;
        },
        resetActiveTabNumber: (state) => {
            state.activeTab = 0
        },
        resetsetStepsInfo: (state) => {
            state.stepsInfo = [];
        },
        setInstanceType: (state, action) => {
            state.instanceType = action.payload;
        },
        setGpuRequired: (state, action) => {
            state.gpuRequired = action.payload;
        },
        setAvailabilityZoneSliceAction: (state, action) => {
            state.availabilityZone = action.payload;
        },
        resetApiStatusForManageInterface: (state) => {
            state.networkItemsStatus = "idle";
            state.networkPortListStatus = "idle";
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch Net work List
            .addCase(fetchLaunchInstanceNetworkList.pending, (state) => {
                state.networkItemsStatus = 'loading';
            })
            .addCase(fetchLaunchInstanceNetworkList.fulfilled, (state, action) => {
                state.networkItemsStatus = 'succeeded';
                state.networkItems = action.payload; // The data returned by the payloadCreator
            })
            .addCase(fetchLaunchInstanceNetworkList.rejected, (state, action) => {
                state.networkItemsStatus = 'failed';
                state.networkItemsError = (action.payload || action.error.message) as any; // Use custom payload or default error message
            })

            // Details Network List
            .addCase(fetchLaunchInstanceNetworkDetails.pending, (state) => {
                state.networkDetailsStatus = "loading";
            })
            .addCase(fetchLaunchInstanceNetworkDetails.fulfilled, (state, action) => {
                state.networkDetailsStatus = "succeeded";
                // const name = action.meta.arg; // <-- 'name' passed to thunk
                state.networkDetails = action.payload;
            })
            .addCase(fetchLaunchInstanceNetworkDetails.rejected, (state, action) => {
                state.networkDetailsStatus = "failed";
                state.networkDetailsError = (action.payload || action.error.message) as any;
            })

            // Security Group List
            .addCase(fetchLaunchInstanceSecurityGroupsList.pending, (state) => {
                state.securityGroupListStatus = "loading";
            })
            .addCase(fetchLaunchInstanceSecurityGroupsList.fulfilled, (state, action) => {
                state.securityGroupListStatus = "succeeded";
                state.securityGroupList = action.payload;
            })
            .addCase(fetchLaunchInstanceSecurityGroupsList.rejected, (state, action) => {
                state.securityGroupListStatus = "failed";
                state.securityGroupListError = (action.payload || action.error.message) as any;
            })

            // Volume Type List
            .addCase(fetchLaunchInstanceVolumeType.pending, (state) => {
                state.volumeTypesStatus = "loading";
            })
            .addCase(fetchLaunchInstanceVolumeType.fulfilled, (state, action) => {
                state.volumeTypesStatus = "succeeded";
                state.volumeTypes = action.payload;
            })
            .addCase(fetchLaunchInstanceVolumeType.rejected, (state, action) => {
                state.volumeTypesStatus = "failed";
                state.volumeTypesError = (action.payload || action.error.message) as any;
            })

            // Volume List
            .addCase(fetchLaunchInstanceVolumeList.pending, (state) => {
                state.volumeListStatus = "loading";
            })
            .addCase(fetchLaunchInstanceVolumeList.fulfilled, (state, action) => {
                state.volumeListStatus = "succeeded";
                state.volumeList = action.payload;
            })
            .addCase(fetchLaunchInstanceVolumeList.rejected, (state, action) => {
                state.volumeListStatus = "failed";
                state.volumeListError = (action.payload || action.error.message) as any;
            })

            // Volume Snapshot List
            .addCase(fetchLaunchInstanceVolumeSnapshotList.pending, (state) => {
                state.volumeSnapshotListStatus = "loading";
            })
            .addCase(fetchLaunchInstanceVolumeSnapshotList.fulfilled, (state, action) => {
                state.volumeSnapshotListStatus = "succeeded";
                state.volumeSnapshotList = action.payload;
            })
            .addCase(fetchLaunchInstanceVolumeSnapshotList.rejected, (state, action) => {
                state.volumeSnapshotListStatus = "failed";
                state.volumeSnapshotListError = (action.payload || action.error.message) as any;
            })

            // Compute Summary List
            .addCase(fetchLaunchInstanceComputeSummary.pending, (state) => {
                state.computeSummaryStatus = "loading";
            })
            .addCase(fetchLaunchInstanceComputeSummary.fulfilled, (state, action) => {
                state.computeSummaryStatus = "succeeded";
                state.computeSummary = action.payload;
            })
            .addCase(fetchLaunchInstanceComputeSummary.rejected, (state, action) => {
                state.computeSummaryStatus = "failed";
                state.computeSummaryError = (action.payload || action.error.message) as any;
            })

            // Flavor Quota List
            .addCase(fetchFlaverQuotaInfo.pending, (state) => {
                state.flaverQuotaInfoStatus = "loading";
            })
            .addCase(fetchFlaverQuotaInfo.fulfilled, (state, action) => {
                state.flaverQuotaInfoStatus = "succeeded";
                state.flaverQuotaInfo = action.payload;
            })
            .addCase(fetchFlaverQuotaInfo.rejected, (state, action) => {
                state.flaverQuotaInfoStatus = "failed";
                state.flaverQuotaInfoError = (action.payload || action.error.message) as any;
            })

            // Flavor Quota List
            .addCase(fetchLaunchInstanceNetworkPortList.pending, (state) => {
                state.networkPortListStatus = "loading";
            })
            .addCase(fetchLaunchInstanceNetworkPortList.fulfilled, (state, action) => {
                state.networkPortListStatus = "succeeded";
                state.networkPortList = action.payload;
            })
            .addCase(fetchLaunchInstanceNetworkPortList.rejected, (state, action) => {
                state.networkPortListStatus = "failed";
                state.networkPortListError = (action.payload || action.error.message) as any;
            })

            // Flavor Quota List
            .addCase(createInstance.pending, (state) => {
                state.launchInstanceInfoStatus = "loading";
            })
            .addCase(createInstance.fulfilled, (state, action) => {
                state.launchInstanceInfoStatus = "succeeded";
                state.launchInstanceInfo = action.payload;
            })
            .addCase(createInstance.rejected, (state, action) => {
                state.launchInstanceInfoStatus = "failed";
                state.launchInstanceInfoError = (action.payload || action.error.message) as any;
            })
    }
});

export const {
    resetLaunchInstanceValue,
    setUnsavedFormInfo,
    resetUnsavedFormInfo,
    resetCreateInstanceResponse,
    setActiveTabNumber,
    resetActiveTabNumber,
    setStepsInfo,
    resetsetStepsInfo,
    setInstanceType,
    setGpuRequired,
    setAvailabilityZoneSliceAction,
    resetApiStatusForManageInterface,
    setLuanchInstanceCreationStart,
    resetLaunchInstanceCreationStart,
    setLastHandledLaunchRequestId
 } = launchInstanceSlice.actions;
export default launchInstanceSlice.reducer;