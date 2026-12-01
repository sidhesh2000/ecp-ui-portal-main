// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./volume-group-list.scss";
import { store } from "ecp-store/store";
import {
  ECPTable,
  ECPBox,
  ECPBackdrop,
  ECPTableSearch,
  ECPGrid,
  ECPBreadcrumb,
  ECPDivider,
  ECPMiniDashboard,
  ECPAlert,
  ECPSplitButtonV2,
  ECPMuiIcon,
  ECPTextField,
  ECPButton
} from "ecp-design-system";
import type { DashboardItem } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Alert,
  Autocomplete,
  Button,
  MenuItem,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField as MuiTextField,
  Chip,
  Checkbox,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  fetchVolumeGroupList,
  createVolumeGroup,
  resetCreateStatus,
  fetchGroupTypes,
  fetchVolumeTypes,
  fetchAvailabilityZones,
  removeAllVolumesFromGroup,
  deleteVolumeGroup,
  createGroupSnapshot,
  resetDeleteStatus,
  resetRemoveVolumesStatus,
  resetCreateSnapshotStatus,
  manageGroupVolumes,
  cloneVolumeGroup,
  editVolumeGroup,
  resetVolumeTypesStatus,
  resetManageVolumesStatus,
  resetGroupTypesStatus,
  resetCloneStatus,
  resetEditStatus,
} from "../../../slices/volume-group-list-slice";
import { fetchVolumeList, resetVolumeList } from "../../../slices/volume-list-slice";
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
} from "ecp-utils-lib";
import TextField from "@mui/material/TextField";
import api from "ecp-store/api";
import ConfirmationDeleteGroupModal from "./delete-group-modal";
import { resetVolumeGroupDetails } from "../../../slices/volume-group-details-slice";

const ECPDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
}> = ({ open, onClose, title, children, actions }) => (
  <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent>{children}</DialogContent>
    <DialogActions>{actions}</DialogActions>
  </Dialog>
);

const VolumeGroupList = React.memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [rows, updateRows] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [loadingOperation, setLoadingOperation] = useState<string>("");
  const [deleteGroupError, setDeleteGroupError] = useState("");

  type RootState = ReturnType<typeof store.getState>;
  const volumeGroupList = useSelector(
    (state: RootState) => state.volumeGroupListReducer.items
  );
  const groupTypes = useSelector(
    (state: RootState) => state.volumeGroupListReducer.groupTypes
  );
  const volumeTypes = useSelector(
    (state: RootState) => state.volumeGroupListReducer.volumeTypes
  );
  const availabilityZones = useSelector(
    (state: RootState) => state.volumeGroupListReducer.availabilityZones
  );
  const status = useSelector(
    (state: RootState) => state.volumeGroupListReducer.status
  );
  const groupTypesStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.groupTypesStatus
  );
  const volumeTypesStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.volumeTypesStatus
  );
  const availabilityZonesStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.availabilityZonesStatus
  );
  const createStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.createStatus
  );
  const createError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.createError?.error?.details
  );
  const deleteStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.deleteStatus
  );
  const deleteError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.deleteError?.error?.details
  );
  const removeVolumesStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.removeVolumesStatus
  );
  const removeVolumesError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.removeVolumesError?.error?.details
  );
  const createSnapshotStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.createSnapshotStatus
  );
  const createSnapshotError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.createSnapshotError?.error?.details
  );
  const manageVolumesStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.manageVolumesStatus
  );
  const manageVolumesError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.manageVolumesError?.error?.details
  );
  const cloneStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.cloneStatus
  );
  const cloneError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.cloneError?.error?.details
  );
  const editStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer.editStatus
  );
  const editError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.editError?.error?.details
  );
  const volumeTypesError = useSelector(
    (state: RootState) => state.volumeGroupListReducer.volumeTypesError
  );

  const volumeList = useSelector(
    (state: RootState) => state.volumeListReducer.items
  );
  const volumeListStatus = useSelector(
    (state: RootState) => state.volumeListReducer.status
  );
  const volumeListError = useSelector(
    (state: RootState) => state.volumeListReducer.error
  );

  //permission-checklist
  const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'cinder');
  const permissionList = volumePermissionList ? volumePermissionList : userPermissionData;

  const isVolumeGroupList = permissionList?.allowed_rules_grouped?.group?.includes("get_all");
  const isVolumeGroupDetails = permissionList?.allowed_rules_grouped?.group?.includes("get");
  const isVolumeGroupCreate = permissionList?.allowed_rules_grouped?.group?.includes("create");
  //volume group actions
  const isCreateGroupSnapshot = permissionList?.allowed_rules_grouped?.group?.includes("create_group_snapshot");
  const isVolumeGroupEdit = permissionList?.allowed_rules_grouped?.group?.includes("update");
  const isVolumeGroupDelete = permissionList?.allowed_rules_grouped?.group?.includes("delete");
  const isVolumeGroupClone = permissionList?.allowed_rules_grouped?.group?.includes("enable_replication");
  const isVolumeGroupRemoveAllvols = permissionList?.allowed_rules_grouped?.group?.includes("update");
  const isManageVolume = permissionList?.allowed_rules_grouped?.group?.includes("update");

  const [expanded, setExpanded] = useState<string | false>(false);
  const [newVolumeGroup, setNewVolumeGroup] = useState({
    name: "",
    group_type: "",
    description: "",
    volume_type: [] as string[],
    availability_zone: "any",
  });
  const [nameError, setNameError] = useState("");
  const [groupTypeError, setGroupTypeError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [removeVolumesDialogOpen, setRemoveVolumesDialogOpen] = useState(false);
  const [manageVolumesDialogOpen, setManageVolumesDialogOpen] = useState(false);
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [snapshotDialogOpen, setSnapshotDialogOpen] = useState(false);
  const [snapshotName, setSnapshotName] = useState("");
  const [snapshotDescription, setSnapshotDescription] = useState("");

  const [availableVolumes, setAvailableVolumes] = useState<any[]>([]);
  const [selectedVolumeIds, setSelectedVolumeIds] = useState<string[]>([]);
  const [selectedVolumeNames, setSelectedVolumeNames] = useState<string[]>([]);
  const [availableVolumesLoading, setAvailableVolumesLoading] = useState(false);

  const [cloneName, setCloneName] = useState("");
  const [cloneDescription, setCloneDescription] = useState("");

  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    dispatch(resetVolumeGroupDetails());
  }, []);

  const handleAccordionChange =
    (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
      setExpanded(isExpanded ? panel : false);
      if (isExpanded) {
        dispatch(fetchGroupTypes());
        dispatch(fetchVolumeTypes());
        dispatch(fetchAvailabilityZones());
      } else {
        resetForm();
        dispatch(resetCreateStatus());
      }
    };

  const resetForm = () => {
    setNewVolumeGroup({
      name: "",
      group_type: "",
      description: "",
      volume_type: [],
      availability_zone: "any",
    });
    setNameError("");
    setGroupTypeError("");
    setSuccessMessage("");
  };

  const extractGroupTypes = (data: any): any[] => {
    if (!data) return [];

    if (Array.isArray(data)) {
      return data;
    }

    if (data.group_types && Array.isArray(data.group_types)) {
      return data.group_types;
    }

    if (data.data && Array.isArray(data.data)) {
      return data.data;
    }

    if (typeof data === "object" && !Array.isArray(data)) {
      return Object.keys(data)?.map((key) => ({
        id: key,
        name: data[key]?.name || key,
        description: data[key]?.description || "",
        ...data[key],
      }));
    }

    return [];
  };

  const extractVolumeTypes = (data: any): any[] => {
    if (!data) return [];

    if (Array.isArray(data)) {
      return data?.map((type: any) => ({
        label: type.name || type.volume_type_name || type.id,
        value: type.id || type.volume_type_id,
        description: type.description || "",
        extra_specs: type.extra_specs || {},
        is_public: type.is_public !== false,
      }));
    }

    if (data.volume_type && Array.isArray(data.volume_type)) {
      return data.volume_type?.map((type: any) => ({
        label: type.name || type.volume_type_name || type.id,
        value: type.id || type.volume_type_id,
        description: type.description || "",
        extra_specs: type.extra_specs || {},
        is_public: type.is_public !== false,
      }));
    }

    if (data.data && Array.isArray(data.data)) {
      return data.data?.map((type: any) => ({
        label: type.name || type.volume_type_name || type.id,
        value: type.id || type.volume_type_id,
        description: type.description || "",
        extra_specs: type.extra_specs || {},
        is_public: type.is_public !== false,
      }));
    }

    return [];
  };

  const extractAvailabilityZones = (data: any): any[] => {
    if (!data) return [];

    if (Array.isArray(data)) {
      return data;
    }

    if (data.availabilityZoneInfo && Array.isArray(data.availabilityZoneInfo)) {
      return data.availabilityZoneInfo;
    }

    if (data.zones && Array.isArray(data.zones)) {
      return data.zones;
    }

    if (data.data && Array.isArray(data.data)) {
      return data.data;
    }

    if (typeof data === "object") {
      return Object.entries(data)?.map(([zoneName, zoneInfo]) => ({
        zoneName,
        zoneState: (zoneInfo as any)?.zoneState || { available: true },
      }));
    }

    return [];
  };

  const extractVolumes = (data: any): any[] => {
    if (!data) return [];

    if (Array.isArray(data)) {
      return data;
    }

    if (data.volumes && Array.isArray(data.volumes)) {
      return data.volumes;
    }

    if (data.data && Array.isArray(data.data)) {
      return data.data;
    }

    return [];
  };

  const validateForm = () => {
    let isValid = true;

    if (!newVolumeGroup.name.trim()) {
      setNameError("Group name is required");
      isValid = false;
    } else if (newVolumeGroup.name.length > 255) {
      setNameError("Group name must be less than 255 characters");
      isValid = false;
    } else {
      setNameError("");
    }

    if (!newVolumeGroup.group_type) {
      setGroupTypeError("Group type is required");
      isValid = false;
    } else {
      setGroupTypeError("");
    }

    return isValid;
  };

  const handleCreateGroup = async () => {
    if (!validateForm()) {
      return;
    }

    const createParams = {
      name: newVolumeGroup.name.trim(),
      group_type: newVolumeGroup.group_type,
      description: newVolumeGroup.description.trim() || undefined,
      volume_types:
        newVolumeGroup.volume_type.length > 0
          ? newVolumeGroup.volume_type
          : undefined,
      availability_zone:
        newVolumeGroup.availability_zone !== "any"
          ? newVolumeGroup.availability_zone
          : undefined,
    };

    try {
      const result = await dispatch(createVolumeGroup(createParams)).unwrap();

      setSuccessMessage(
        `Volume group "${newVolumeGroup.name}" created successfully!`
      );
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);

      dispatch(fetchVolumeGroupList({ refresh: true }));

      setTimeout(() => {
        setExpanded(false);
        resetForm();
          setNameError("");

      }, 2000);
      setTimeout(() => {
        dispatch(resetCreateStatus());
      }, 5000)

    } catch (error) {
      setTimeout(() => {
        setExpanded(false);
        resetForm();
      }, 1000);
      dispatch(fetchVolumeGroupList({ refresh: true }));
      console.error("Failed to create volume group:", error);
    }
  };

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    if (manageVolumesError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetManageVolumesStatus());
        }, 5000)
      );
    }

    if (editError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetEditStatus());
        }, 5000)
      );
    }


    if (removeVolumesError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetRemoveVolumesStatus());
        }, 5000)
      );
    }

    if (deleteGroupError) {
      timers.push(
        setTimeout(() => {
          setDeleteGroupError('');
        }, 5000)
      );
    }

    if (createSnapshotError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetCreateSnapshotStatus());
        }, 5000)
      );
    }
    if (cloneError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetCloneStatus());
        }, 5000)
      );
    }
    if (groupTypeError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetGroupTypesStatus());
        }, 5000)
      );
    }
    if (createError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetCreateStatus());
        }, 5000)
      );
    }
    if (volumeTypesError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetVolumeTypesStatus());
        }, 5000)
      );
    }

    if (volumeListError) {
      timers.push(
        setTimeout(() => {
          dispatch(resetVolumeList());
        }, 5000)
      );
    }
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [
    manageVolumesError,
    removeVolumesError,
    deleteGroupError,
    createSnapshotError,
    groupTypeError,
    createError,
    dispatch,
    cloneError,
    editError,
    volumeTypesError,
    volumeListError
  ]);

  const handleCancel = () => {
    setExpanded(false);
    resetForm();
    dispatch(resetCreateStatus());
  };

  useEffect(() => {
    if (status !== 'loading' || cloneStatus == 'failed') {
      window.dispatchEvent(new CustomEvent('PARENT_SCROLL_TO_TOP'));
    }
  }, [
    status,
    cloneStatus
  ]);

  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Name",
      isLink: isVolumeGroupDetails,
      link: "/storage/alpha-block-storage/volume-groups/details",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "availability_zone",
      type: "text",
      disablePadding: false,
      label: "Available Zones",
    },
    {
      id: "volume_type",
      type: "text",
      disablePadding: false,
      label: "Volume Type(s)",
    },
    {
      id: "has_snapshots",
      type: "text",
      disablePadding: false,
      label: "Has Snapshot",
    },
    {
      id: "actionButton",
      type: "actionButton",
      disablePadding: false,
      label: "Actions",
    },
  ];

  const requestParam = {
    refresh: false,
  };

  useEffect(() => {
    if (
      status === "idle" &&
      (!volumeGroupList || volumeGroupList.length === 0)
    ) {
      setLoadingOperation("Loading...");
      dispatch(fetchVolumeGroupList(requestParam));
    }
  }, [volumeGroupList, status]);

  useEffect(() => {
    if (!volumeList || volumeList.length === 0 && isVolumeGroupList) {
      dispatch(fetchVolumeList({ refresh: true }));
    }
  }, [volumeList]);

  const volumeGroupData = volumeGroupList?.data || [];
  const totalGroups = volumeGroupData.length;
  const availableGroups = volumeGroupData.filter(
    (group: any) => group.status === "Available"
  ).length;
  const errorGroups = volumeGroupData.filter(
    (group: any) => group.status === "Error"
  ).length;

  const getActionSelectType = (volumeGroup: any) => {
    const actions = [
      isManageVolume && {
        id: " manage_volumes",
        label: "Manage Volumes",
        isDisabled: volumeGroup?.status === 'Error',
        onClick: () => handleStackAction("manage_volumes", volumeGroup),
      },
      isVolumeGroupClone && {
        id: "clone_group",
        label: "Clone Group",
        isDisabled: volumeGroup?.status === 'Error',
        onClick: () => handleStackAction("clone_group", volumeGroup),
      },
      isVolumeGroupEdit &&
      {
        id: "edit",
        label: "Edit Group",
        isDisabled: false,
        onClick: () => handleStackAction("edit", volumeGroup),
      },
      isVolumeGroupRemoveAllvols && {
        id: "remove_volumes",
        label: "Remove All Volumes",
        isDisabled: false,
        onClick: () => handleStackAction("remove_volumes", volumeGroup),
      }
    ].filter(Boolean);

    if (volumeGroup?.has_snapshots?.toLowerCase() === "no" && isVolumeGroupDelete) {
      actions.push({
        id: "delete",
        label: "Delete Group",
        isDisabled: false,
        itemListColor: "#d32f2f",
        icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
        onClick: () => handleStackAction("delete", volumeGroup),
      });
    }

    return actions;
  }

  useEffect(() => {
    if (status === "succeeded" && volumeGroupList?.data) {
      setLoadingOperation("");
      const tempGroups = volumeGroupList.data?.map((group: any) => {
        let volumeTypesDisplay = "-";
        if (group.volume_type) {
          if (Array.isArray(group.volume_type)) {
            volumeTypesDisplay = group.volume_type.join(", ");
          } else if (typeof group.volume_type === "string") {
            try {
              const parsed = JSON.parse(group.volume_type);
              if (Array.isArray(parsed)) {
                volumeTypesDisplay = parsed.join(", ");
              } else {
                volumeTypesDisplay = group.volume_type;
              }
            } catch {
              volumeTypesDisplay = group.volume_type;
            }
          }
        }

        return {
          id: group?.id,
          name: group?.name || group?.id?.substring(0, 8) + "...",
          description: group?.description || "-",
          status: group?.status,
          availability_zone: group?.availability_zone,
          volume_type: volumeTypesDisplay,
          has_snapshots: group?.has_snapshots || "No",
          actionButton: (
            <ECPSplitButtonV2
              label="Create Snapshot"
              actions={getActionSelectType(group)}
              onMainBtnClick={() => handleStackAction("create_snapshot", group)}
              mainBtnDisabled={!isCreateGroupSnapshot || group?.status === 'Error'}
            />
          ),
        };
      });

      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(tempGroups);
      updateRows(tempGroups?.slice(start, end));
    }
  }, [status]);

  const dashboardItems: DashboardItem[] = [
    {
      label: Utils.translate("storage.volume_groups.totalGroups"),
      value: totalGroups || 0,
      className: "dashboard-font-value",
    },
    {
      label: Utils.translate("common.available"),
      value: availableGroups || 0,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider",
    },
    {
      label: Utils.translate("common.error"),
      value: errorGroups || 0,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider2",
    },
  ];

  const doRefresh = () => {
    const requestParam = {
      refresh: true,
    };
    dispatch(fetchVolumeGroupList(requestParam));
  };

  const handleStackAction = async (actionId: string, volumeGroup?: any) => {
    setSelectedGroup(volumeGroup);

    switch (actionId) {
      case "create_snapshot":
        setSnapshotDialogOpen(true);
        break;
      case "manage_volumes":
        await fetchAvailableVolumes(volumeGroup.id);
        setManageVolumesDialogOpen(true);
        break;
      case "clone_group":
        setCloneName(`${volumeGroup.name}_clone`);
        setCloneDialogOpen(true);
        break;
      case "edit":
        setEditName(volumeGroup.name);
        setEditDescription(volumeGroup.description);
        setEditDialogOpen(true);
        break;
      case "remove_volumes":
        setRemoveVolumesDialogOpen(true);
        break;
      case "delete":
        setDeleteDialogOpen(true);
        break;
      default:
        console.log("Unknown action triggered:", actionId);
    }
  };

  const doClickCellLink = (rowInfo: any, _column: any) => {
    navigate(
      `/storage/alpha-block-storage/volume-groups/details/${rowInfo.id}`,
      { state: { name: rowInfo.name } }
    );
  };

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    updateRows(allTableData?.slice(start, end));
  }, [pageNumber, rowsPerPage]);

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    if (orderBy || activeFilters.length > 0) {
      const sorted = sortTableData(allTableData, order, orderBy);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      const paginated = sorted.slice(start, end);
      updateRows(paginated);
      return setAllTableData(sorted);
    }
  };

  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }
    const newFilters = data?.map((item: any) => ({
      id: Date.now() + Math.random(),
      column: item.column,
      value: item.value,
    }));
    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  const processedGroupTypes = extractGroupTypes(groupTypes);
  const groupTypesList =
    processedGroupTypes?.map((type: any) => ({
      id: type.id || type.name || type.group_type_id,
      label: type.name || type.id || type.group_type_id,
      description: type.description || "",
    })) || [];

  const processedVolumeTypes = extractVolumeTypes(volumeTypes);
  const volumeTypesList =
    processedVolumeTypes?.map((type: any) => ({
      id: type.value,
      label: type.label,
      description: type.description,
      ...type,
    })) || [];

  const filteredVolumeTypes = volumeTypesList.filter((type: any) => {
    return true;
  });

  const processedAvailabilityZones =
    extractAvailabilityZones(availabilityZones);
  const availableZonesList = [
    { value: "any", label: "Any Available Zone" },
    ...(processedAvailabilityZones
      ?.filter((zone: any) => {
        const zoneState = zone.zoneState || zone;
        return typeof zoneState === "object"
          ? zoneState.available !== false
          : true;
      })
      ?.map((zone: any) => ({
        value: zone.zoneName || zone.name || zone,
        label: zone.zoneName || zone.name || zone,
      })) || []),
  ];

  const processedVolumes = extractVolumes(volumeList);
  const volumeOptions =
    processedVolumes
      .filter((volume: any) => {
        return volume.status.toLowerCase() === "available";
      })
      ?.map((volume: any) => ({
        id: volume.id,
        name:
          volume.name ||
          volume.display_name ||
          `Volume ${volume.id?.substring(0, 8)}...`,
        size: volume.size,
        status: volume.status,
        description: volume.description || "-",
        type: volume.volume_type || volume.type || "-",
        availability_zone: volume.availability_zone || "-",
        group: volume.group || null,
      })) || [];

  const handleDeleteGroup = async () => {
    try {
      await dispatch(deleteVolumeGroup(selectedGroup.id)).unwrap();

      setSuccessMessage(
        `Volume group "${selectedGroup.name}" deleted successfully!`
      );
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      setDeleteDialogOpen(false);
      setSelectedGroup(null);

      setTimeout(() => {
        dispatch(fetchVolumeGroupList({ refresh: true }));
      }, 1000);
      setTimeout(() => {
      }, 5000);
    } catch (error) {
      console.error("Failed to delete volume group:", error);
      setDeleteDialogOpen(false);
      setSelectedGroup(null);
      setSuccessMessage(
        `Volume group "${selectedGroup.name}" deleted successfully!`
      );
    }
  };

  const handleRemoveAllVolumes = async () => {
    if (!selectedGroup) return;

    try {
      await dispatch(removeAllVolumesFromGroup(selectedGroup.id)).unwrap();

      setSuccessMessage(
        `All volumes removed from group "${selectedGroup.name}" successfully!`
      );

      setTimeout(() => {
        setSuccessMessage('');

      }, 5000);
      setRemoveVolumesDialogOpen(false);
      setSelectedGroup(null);

      setTimeout(() => {
        dispatch(fetchVolumeGroupList({ refresh: true }));
        dispatch(resetRemoveVolumesStatus());
      }, 1000);
    } catch (error) {
      console.error("Failed to remove volumes:", error);
      setRemoveVolumesDialogOpen(false);
      setSelectedGroup(null);
    }
  };

  const handleCreateSnapshot = async () => {
    if (!selectedGroup) return;

    const snapshotData = {
      name: snapshotName.trim(),
      description: snapshotDescription.trim() || undefined,
    };

    try {
      await dispatch(
        createGroupSnapshot({
          groupId: selectedGroup.id,
          snapshotData,
        })
      ).unwrap();

      setSuccessMessage(
        `Snapshot created for group "${selectedGroup.name}" successfully!`
      );
      setTimeout(() => {
        setSuccessMessage("")
      }, 10000);
      setSnapshotDialogOpen(false);
      setSnapshotName("");
      setSnapshotDescription("");
      setSelectedGroup(null);

      setTimeout(() => {
        dispatch(fetchVolumeGroupList({ refresh: true }));
        dispatch(resetCreateSnapshotStatus());
      }, 1000);
    } catch (error) {
      console.error("Failed to create snapshot:", error);
      setSnapshotDialogOpen(false);
      setSnapshotName("");
      setSnapshotDescription("");
      setSelectedGroup(null);
    }
  };

  const fetchAvailableVolumes = async (groupId: string) => {
    if (!groupId) return;

    setAvailableVolumesLoading(true);
    try {
      const groupResponse = await api.get(`/cinder/groups/${groupId}`, {
        headers: {
          "Content-Type": "application/json;charset=utf-8",
          accept: "application/json;charset=utf-8",
        },
      });

      const currentVolumeIds = groupResponse.data?.volumes || [];
      const groupAvailabilityZone = groupResponse.data?.availability_zone;

      const allAvailableVolumes = volumeOptions.filter((volume: any) => {
        const isAvailable = volume.status.toLowerCase() === "available";

        const isEligibleForGroup = !volume.group || volume.group.id === groupId;

        const hasSameZone =
          !groupAvailabilityZone ||
          groupAvailabilityZone === "any" ||
          volume.availability_zone === groupAvailabilityZone;

        return isAvailable && isEligibleForGroup && hasSameZone;
      });

      setAvailableVolumes(allAvailableVolumes);
      setSelectedVolumeIds(currentVolumeIds);

      const currentVolumeNames = currentVolumeIds?.map((id: string) => {
        const volume =
          allAvailableVolumes.find((v) => v.id === id) ||
          volumeOptions.find((v) => v.id === id);
        return volume?.name || id;
      });
      setSelectedVolumeNames(currentVolumeNames);
    } catch (error) {
      console.error("Failed to fetch group details:", error);
      setAvailableVolumes([]);
    } finally {
      setAvailableVolumesLoading(false);
    }
  };

  const handleManageVolumes = async () => {
    if (!selectedGroup) return;

    try {
      const groupResponse = await api.get(
        `/cinder/groups/${selectedGroup.id}`,
        {
          headers: {
            "Content-Type": "application/json;charset=utf-8",
            accept: "application/json;charset=utf-8",
          },
        }
      );

      const currentVolumeIds = groupResponse.data?.volumes || [];

      const volumesToAdd = selectedVolumeIds.filter(
        (id) => !currentVolumeIds.includes(id)
      );
      const volumesToRemove = currentVolumeIds.filter(
        (id) => !selectedVolumeIds.includes(id)
      );

      const manageParams = {
        ...(volumesToAdd.length > 0 && { add_volumes: volumesToAdd }),
        ...(volumesToRemove.length > 0 && { remove_volumes: volumesToRemove }),
      };
      setTimeout(() => {
        setSuccessMessage('')
      }, 5000);
      if (Object.keys(manageParams).length === 0) {
        setSuccessMessage("No changes to save.");
        setManageVolumesDialogOpen(false);
        setAvailableVolumes([]);
        setSelectedVolumeIds([]);
        setSelectedVolumeNames([]);
        setSelectedGroup(null);
        return;
      }

      await dispatch(
        manageGroupVolumes({
          groupId: selectedGroup.id,
          manageParams,
        })
      ).unwrap();

      setSuccessMessage(
        `Volumes managed for group "${selectedGroup.name}" successfully!`
      );

      setManageVolumesDialogOpen(false);
      setAvailableVolumes([]);
      setSelectedVolumeIds([]);
      setSelectedVolumeNames([]);
      setSelectedGroup(null);

      setTimeout(() => {
        dispatch(fetchVolumeGroupList({ refresh: true }));
        dispatch(fetchVolumeList({ refresh: true }));
      }, 1000);
    } catch (error) {
      dispatch(fetchVolumeGroupList({ refresh: true }));
      console.error("Failed to manage volumes:", error);
      setManageVolumesDialogOpen(false);
      setAvailableVolumes([]);
      setSelectedVolumeIds([]);
      setSelectedVolumeNames([]);
      setSelectedGroup(null);
    }
  };

  const handleCloneGroup = async () => {
    if (!selectedGroup) return;

    const cloneParams = {
      name: cloneName.trim(),
      description: cloneDescription.trim() || undefined,
    };

    try {
      await dispatch(
        cloneVolumeGroup({
          sourceGroupId: selectedGroup.id,
          cloneParams,
        })
      ).unwrap();

      setSuccessMessage(
        `Volume group "${selectedGroup.name}" cloned successfully!`
      );
      setTimeout(() => {
        setSuccessMessage('')
      }, 5000);

      setCloneDialogOpen(false);
      setCloneName("");
      setCloneDescription("");
      setSelectedGroup(null);

      setTimeout(() => {
        dispatch(fetchVolumeGroupList({ refresh: true }));
      }, 1000);
    } catch (error) {
      console.error("Failed to clone volume group:", error);
      setCloneDialogOpen(false);
      setCloneName("");
      setCloneDescription("");
      setSelectedGroup(null);
      dispatch(fetchVolumeGroupList({ refresh: true }));
    }
  };

  const handleEditGroup = async () => {
    if (!selectedGroup) return;

    const editParams = {
      name: editName.trim(),
      description: editDescription.trim() || undefined,
    };

    try {
      await dispatch(
        editVolumeGroup({
          groupId: selectedGroup.id,
          editParams,
        })
      ).unwrap();

      setSuccessMessage(
        `Volume group "${selectedGroup.name}" updated successfully!`
      );
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      setEditDialogOpen(false);
      setEditName("");
      setEditDescription("");
      setSelectedGroup(null);

      setTimeout(() => {
        dispatch(fetchVolumeGroupList({ refresh: true }));
      }, 1000);
    } catch (error) {
      dispatch(fetchVolumeGroupList({ refresh: true }));
      console.error("Failed to edit volume group:", error);
      setEditDialogOpen(false);
      setEditName("");
      setEditDescription("");
      setSelectedGroup(null);
    }
  };

  const handleDeleteModalClose = () => {
    setDeleteDialogOpen(false);
    const requestParam = {
      refresh: true,
    };
    dispatch(fetchVolumeGroupList(requestParam));
  };

  const handleRefresh = () => {
    const requestParam = {
      refresh: false,
    };
    dispatch(fetchVolumeGroupList(requestParam));
  };

  const handleDeleteGroupError = (error: string) => {
    setDeleteGroupError(error);
  }

  return (
    <>
      <div className="volume-dashboard-wrapper">
        <ECPGrid size={12}>
          <ECPBreadcrumb
            pathname="/storage/alpha-block-storage/volume-groups"
            onNavigate={(path: any) => navigate(path)}
          />
        </ECPGrid>
        <ECPGrid size={12}>
          <ECPDivider variant="fullWidth" />
        </ECPGrid>

        <ECPGrid size={12} sx={{ mt: 2 }}>
          {successMessage && (
            <ECPAlert
              severity="success"
              message={successMessage}
            />
          )}
          {createError && (
            <ECPAlert
              severity="error"
              message={createError}
            />
          )}
          {volumeTypesError && (
            <ECPAlert
              severity="error"
              message={`Failed to load volume types: ${String(
                volumeTypesError
              )}`}
            />
          )}
          {volumeListError && (
            <ECPAlert
              severity="error"
              message={`Failed to load volumes: ${String(volumeListError)}`}
              autoHideDuration={3000}
            />
          )}
          {deleteGroupError && (
            <ECPGrid size={12}>
              <ECPAlert
                severity="error"
                message={`Delete failed: ${String(deleteGroupError)}`}
                autoHideDuration={3000}
              />
            </ECPGrid>
          )}
          {removeVolumesError && (
            <ECPGrid size={12}>
              <ECPAlert
                severity="error"
                message={`Remove volumes failed: ${String(removeVolumesError)}`}
                autoHideDuration={3000}
              />
            </ECPGrid>
          )}
          {createSnapshotError && (
            <ECPGrid size={12}>
              <ECPAlert
                severity="error"
                message={`Create snapshot failed: ${String(
                  createSnapshotError
                )}`}
                autoHideDuration={3000}
              />
            </ECPGrid>
          )}
          {manageVolumesError && (
            <ECPGrid size={12}>
              <ECPAlert
                severity="error"
                message={`Manage volumes failed: ${String(manageVolumesError)}`}
                autoHideDuration={3000}
              />
            </ECPGrid>
          )}
          {cloneError && (
            <ECPGrid size={12}>
              <ECPAlert
                severity="error"
                message={`Clone failed: ${String(cloneError)}`}
                autoHideDuration={3000}
              />
            </ECPGrid>
          )}
          {editError && (
            <ECPGrid size={12}>
              <ECPAlert
                severity="error"
                message={`Edit failed: ${String(editError)}`}
                autoHideDuration={3000}
              />
            </ECPGrid>
          )}
        </ECPGrid>

        <ECPGrid size={12}>
          <div
            className="volumeDashboardMini"
            style={{ marginTop: "16px", marginBottom: "1rem" }}
          >
            <ECPMiniDashboard
              titleTranslationKey="storage.volume_groups.groupsSummary"
              items={dashboardItems}
              dashboardSize={7}
            />
          </div>
        </ECPGrid>

        <ECPGrid size={12}>
          <div
            className="volume-group-form-container"
            style={{ marginBottom: "1rem" }}
          >

            {/* create accordion */}
            {isVolumeGroupCreate &&
              <Accordion
                expanded={expanded === "panel1"}
                onChange={handleAccordionChange("panel1")}
                className={`volume-group-accordion ${expanded ? "expanded" : ""}`}
              >
                <AccordionSummary
                  expandIcon={<ECPMuiIcon iconName="ExpandMore" />}
                >
                  <Typography className="accordion-title" sx={{ gap: '8px' }}>
                    <ECPMuiIcon iconName="AddBoxOutlined" />
                    Create Volume Group
                  </Typography>
                </AccordionSummary>

                <AccordionDetails className="accordion-details">
                  <Box className="form-section">
                    <div className="warning-box-container">
                      {groupTypesList.length < 1 &&
                        groupTypesStatus === "succeeded" &&
                        volumeTypesList.length < 1 &&
                        volumeTypesStatus === "succeeded" ? (
                        <Alert severity="warning">
                          To Create A Volume Group, At Least One Volume Type Must
                          Exist
                        </Alert>
                      ) : (
                        <div style={{ visibility: "hidden", height: "50px" }} />
                      )}

                      {createStatus === "loading" && (
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            my: 2,
                          }}
                        >
                          <ECPBackdrop open={true} />
                        </Box>
                      )}


                    </div>

                    <Box className="form-row">
                      <ECPTextField
                      key={expanded ? "volume-group-form-open" : "volume-group-form-closed"}
                        label="Group Name"
                        fullWidth
                        size="small"
                        value={newVolumeGroup.name}
                        onChange={(e) => {
                          setNewVolumeGroup({
                            ...newVolumeGroup,
                            name: e.target.value,
                          });
                          if (e.target.value.trim()) {
                            setNameError("");
                          }
                        }}
                        error={!!nameError}
                        helperText={nameError}
                        disabled={createStatus === "loading"}
                        required
                      />

                      <TextField
                        label="Availability Zone"
                        fullWidth
                        size="small"
                        select
                        value={newVolumeGroup.availability_zone}
                        onChange={(e) =>
                          setNewVolumeGroup({
                            ...newVolumeGroup,
                            availability_zone: e.target.value,
                          })
                        }
                        disabled={
                          createStatus === "loading" ||
                          availabilityZonesStatus === "loading"
                        }
                        SelectProps={{
                          renderValue: (selected) => {
                            if (selected === "any") return "Any Available Zone";
                            const zone = availableZonesList.find(
                              (z) => z.value === selected
                            );
                            return zone?.label || selected;
                          },
                        }}
                      >
                        {availabilityZonesStatus === "loading" ? (
                          <MenuItem disabled>
                            <CircularProgress size={20} />
                            <span style={{ marginLeft: 8 }}>
                              Loading availability zones...
                            </span>
                          </MenuItem>
                        ) : availableZonesList.length === 0 ? (
                          <MenuItem disabled>
                            No availability zones found
                          </MenuItem>
                        ) : (
                          availableZonesList?.map((zone) => (
                            <MenuItem key={zone.value} value={zone.value}>
                              {zone.label}
                            </MenuItem>
                          ))
                        )}
                      </TextField>

                      <TextField
                        label="Group Type"
                        fullWidth
                        size="small"
                        select
                        value={newVolumeGroup.group_type}
                        onChange={(e) => {
                          setNewVolumeGroup({
                            ...newVolumeGroup,
                            group_type: e.target.value,
                          });
                          if (e.target.value) {
                            setGroupTypeError("");
                          }
                        }}
                        error={!!groupTypeError}
                        helperText={groupTypeError}
                        disabled={
                          createStatus === "loading" ||
                          groupTypesStatus === "loading"
                        }
                        required
                        SelectProps={{
                          renderValue: (selected) => {
                            const type = groupTypesList.find(
                              (t) => t.id === selected
                            );
                            return type?.label || selected;
                          },
                        }}
                      >
                        {groupTypesStatus === "loading" ? (
                          <MenuItem disabled>
                            <CircularProgress size={20} />
                            <span style={{ marginLeft: 8 }}>
                              Loading group types...
                            </span>
                          </MenuItem>
                        ) : groupTypesList.length === 0 ? (
                          <MenuItem disabled>No group types found</MenuItem>
                        ) : (
                          groupTypesList?.map((item) => (
                            <MenuItem
                              key={item.id}
                              value={item.id}
                              title={item.description}
                            >
                              {item.label}
                            </MenuItem>
                          ))
                        )}
                      </TextField>
                    </Box>

                    <div className="Desc_volume_box">
                      <Box className="description-box">
                        <TextField
                          label="Description"
                          size="small"
                          fullWidth
                          multiline
                          minRows={3}
                          value={newVolumeGroup.description}
                          onChange={(e) =>
                            setNewVolumeGroup({
                              ...newVolumeGroup,
                              description: e.target.value,
                            })
                          }
                          disabled={createStatus === "loading"}
                        />
                      </Box>

                      <Box className="volume-type-box">
                        <Autocomplete
                          multiple
                          options={filteredVolumeTypes}
                          getOptionLabel={(option) => option.label}
                          value={filteredVolumeTypes.filter((option) =>
                            newVolumeGroup.volume_type.includes(option.id)
                          )}
                          onChange={(_, newValue) => {
                            const selectedValues = newValue?.map(
                              (item) => item.id
                            );
                            setNewVolumeGroup({
                              ...newVolumeGroup,
                              volume_type: selectedValues,
                            });
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Manage Volume Types"
                              required
                              fullWidth
                              size="small"
                              variant="outlined"
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {volumeTypesStatus === "loading" ? (
                                      <CircularProgress
                                        color="inherit"
                                        size={20}
                                      />
                                    ) : null}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                              sx={{
                                "& .MuiAutocomplete-inputRoot": {
                                  height: "96px",
                                  overflowY: "auto",
                                  alignItems: "flex-start",
                                  position: "static !important",
                                },
                              }}
                            />
                          )}
                          disabled={
                            createStatus === "loading" ||
                            volumeTypesStatus === "loading" ||
                            !newVolumeGroup.group_type
                          }
                          loading={volumeTypesStatus === "loading"}
                          renderOption={(props, option) => (
                            <li {...props} title={option.description || ""}>
                              <Box>
                                <Typography variant="body2">
                                  {option.label}
                                </Typography>
                                {option.description && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                  >
                                    {option.description}
                                  </Typography>
                                )}
                              </Box>
                            </li>
                          )}
                        />
                      </Box>
                    </div>

                    <div className="volume_box_act">
                      <div className="vol_footer_txt">
                        <Typography className="footerText">
                          Add volume types to this group. Multiple volume types can be
                          added to the same group only if they are associated with
                          same back end.
                        </Typography>
                      </div>

                      <div className="vol_footer-btns">
                        <ECPBox className="form-buttons">
                          <ECPButton
                            variant="contained"
                            className={`create-btn ${!newVolumeGroup.name ||
                              !newVolumeGroup.group_type ||
                              nameError ||
                              groupTypeError
                              ? "disabled"
                              : ""
                              }`}
                            onClick={handleCreateGroup}
                            disabled={
                              !newVolumeGroup.name ||
                              !newVolumeGroup.group_type ||
                              newVolumeGroup.volume_type.length === 0 ||
                              !!nameError ||
                              !!groupTypeError ||
                              createStatus === "loading"
                            }
                            label="Create"
                          />
                          
                          
                          <ECPButton
                            variant="outlined"
                            className="cancel-btn"
                            onClick={handleCancel}
                            disabled={createStatus === "loading"}
                            label="Cancel"
                          />
                          {/* <Button
                          variant="outlined"
                          className="help-btn"
                          startIcon={<ECPMuiIcon iconName="HelpOutline" fontSize="small" />}
                          disabled={createStatus === "loading"}
                        >
                          Help
                        </Button> */}
                        </ECPBox>
                      </div>
                    </div>
                  </Box>


                </AccordionDetails>
              </Accordion>
            }
          </div>
        </ECPGrid>

        <ECPGrid size={12}>
          <div className="volumeSearch" style={{ marginTop: "1rem" }}>
            {isVolumeGroupList &&
              <ECPTableSearch
                columns={columns.filter(
                  (col) =>
                    col.id !== "action" &&
                    col.id !== "select" &&
                    col.type !== "action" && col.id !== 'actionButton'
                )}
                data={rows}
                label="Columns"
                allowEmpty={false}
                onFilter={getSearchDetail}
              />
            }
          </div>
        </ECPGrid>

        <ConfirmationDeleteGroupModal
          isOpen={deleteDialogOpen}
          handleModalClose={handleDeleteModalClose}
          handleRefresh={handleRefresh}
          selectedGroup={selectedGroup}
          setSelectedGroup={setSelectedGroup}
          setSuccessMessage={setSuccessMessage}
          status={deleteStatus}
          handleDeleteGroupError={handleDeleteGroupError}
        />

        <ECPDialog
          open={removeVolumesDialogOpen}
          onClose={() => {
            setRemoveVolumesDialogOpen(false);
            setSelectedGroup(null);
            dispatch(resetRemoveVolumesStatus());
          }}
          title="Remove All Volumes from Group"
          actions={
            <>
              <ECPButton
              variant="outlined"
                onClick={() => {
                  setRemoveVolumesDialogOpen(false);
                  setSelectedGroup(null);
                  dispatch(resetRemoveVolumesStatus());
                }}
                disabled={removeVolumesStatus === "loading"}
              label="Cancel"
              sx={{width:"auto"}}
              />
                
              
              <ECPButton
                onClick={handleRemoveAllVolumes}
                color="error"
                variant="contained"
                disabled={removeVolumesStatus === "loading"}
              label={removeVolumesStatus === "loading" ? "Removing..." : "Remove"}
              sx={{width:"auto"}}
              
              />
                
            </>
          }
        >
          <Typography>
            Are you sure you want to remove all volumes from the group "
            {selectedGroup?.name}"? This action cannot be undone.
          </Typography>
        </ECPDialog>

        <ECPDialog
          open={manageVolumesDialogOpen}
          onClose={() => {
            setManageVolumesDialogOpen(false);
            setAvailableVolumes([]);
            setSelectedVolumeIds([]);
            setSelectedVolumeNames([]);
            setSelectedGroup(null);
          }}
          title="Manage Volumes in Group"
          actions={
            <>
               <ECPBox className="button-container">
              <ECPButton
                variant="outlined"
                onClick={() => {
                  setManageVolumesDialogOpen(false);
                  setAvailableVolumes([]);
                  setSelectedVolumeIds([]);
                  setSelectedVolumeNames([]);
                  setSelectedGroup(null);
                }}
                disabled={manageVolumesStatus === "loading"}
                label="Cancel"
                sx={{width:"auto"}}
              />
                
              
              <ECPButton
                onClick={handleManageVolumes}
                variant="contained"
                className="createdBtn" 
                disabled={
                    manageVolumesStatus === "loading" ||
                    selectedVolumeIds.length === 0
                  }
                label={manageVolumesStatus === "loading" ? "Saving..." : "Save"}
                sx={{width:"auto"}}
              />
              </ECPBox>
                
             
            </>
          }
        >
          {manageVolumesStatus === "loading" ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
              <CircularProgress />
            </Box>
          ) : manageVolumesError ? (
            ""
          ) : (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" sx={{ mb: 3 }}>
                Manage volumes for group: <strong>{selectedGroup?.name}</strong>
              </Typography>

              {availableVolumesLoading ? (
                <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
                  <CircularProgress />
                  <Typography sx={{ ml: 2 }}>
                    Loading available volumes...
                  </Typography>
                </Box>
              ) : (
                <Autocomplete
                  multiple
                  options={availableVolumes}
                  getOptionLabel={(option) => option.name}
                  value={availableVolumes.filter((volume) =>
                    selectedVolumeIds.includes(volume.id)
                  )}
                  onChange={(_, newValue) => {
                    const selectedIds = newValue?.map((item) => item.id);
                    const selectedNames = newValue?.map((item) => item.name);
                    setSelectedVolumeIds(selectedIds);
                    setSelectedVolumeNames(selectedNames);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select Volumes"
                      placeholder="Search or select volumes..."
                      fullWidth
                      size="small"
                      variant="outlined"
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: <>{params.InputProps.endAdornment}</>,
                      }}
                    />
                  )}
                  loading={availableVolumesLoading}
                  renderOption={(props, option) => (
                    <li {...props}>
                      <Box>
                        <Typography variant="body2">{option.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Size: {option.size}GB | Type: {option.type} | Zone:{" "}
                          {option.availability_zone}
                          {option.group &&
                            option.group.id === selectedGroup?.id && (
                              <span
                                style={{ color: "green", marginLeft: "8px" }}
                              >
                                ✓ Already in this group
                              </span>
                            )}
                        </Typography>
                      </Box>
                    </li>
                  )}
                  renderTags={(value, getTagProps) =>
                    value?.map((option, index) => (
                      <Chip
                        {...getTagProps({ index })}
                        key={option.id}
                        label={option.name}
                        size="small"
                        icon={<ECPMuiIcon iconName="Storage" fontSize="small" />}
                      />
                    ))
                  }
                />
              )}

              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Select volumes to add to this group. Only available volumes
                  (status: Available)
                  {selectedGroup?.availability_zone &&
                    selectedGroup.availability_zone !== "any" &&
                    ` in the same availability zone (${selectedGroup.availability_zone}) `}
                  are shown. Volumes already in this group are marked with a
                  checkmark. Deselect volumes to remove them from the group.
                </Typography>
                {selectedVolumeIds.length > 0 && (
                  <Typography
                    variant="caption"
                    color="primary"
                    sx={{ display: "block", mt: 1 }}
                  >
                    {selectedVolumeIds.length} volume(s) selected
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </ECPDialog>

        <ECPDialog
          open={cloneDialogOpen}
          onClose={() => {
            setCloneDialogOpen(false);
            setCloneName("");
            setCloneDescription("");
            setSelectedGroup(null);
          }}
          title="Clone Volume Group"
          actions={
            <>
             <ECPBox className="button-container">
              <ECPButton
              variant="outlined"
                onClick={() => {
                  setCloneDialogOpen(false);
                  setCloneName("");
                  setCloneDescription("");
                  setSelectedGroup(null);
                }}
                disabled={cloneStatus === "loading"}
                label="Cancel"
                sx={{width:"auto"}}
              />
              <ECPButton
                onClick={handleCloneGroup}
                variant="contained"
                className="createdBtn"
                disabled={cloneStatus === "loading" || !cloneName.trim()}
                //startIcon={<ECPMuiIcon iconName="ContentCopy" />}
                label={cloneStatus === "loading" ? "Cloning..." : "Clone"}
                sx={{width:"auto"}}
              />
              </ECPBox>
                
              
            </>
          }
        >
          {cloneStatus === "loading" ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
              <CircularProgress />
            </Box>
          ) : cloneError ? (
            ''
          ) : (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" sx={{ mb: 3 }}>
                Cloning group: <strong>{selectedGroup?.name}</strong>
              </Typography>
              <ECPTextField              
                label="New Group Name"
                fullWidth
                size="small"
                value={cloneName}
                onChange={(e) => setCloneName(e.target.value)}
                required
                sx={{ mb: 2 }}
                helperText="Enter a name for the cloned group"
              />
              <MuiTextField
                label="Description"
                fullWidth
                size="small"
                rows={3}
                value={cloneDescription}
                onChange={(e) => setCloneDescription(e.target.value)}
                sx={{ mb: 2 }}
                helperText="Optional description for the cloned group"
              />
            </Box>
          )}
        </ECPDialog>

        <ECPDialog
          open={editDialogOpen}
          onClose={() => {
            setEditDialogOpen(false);
            setEditName("");
            setEditDescription("");
            setSelectedGroup(null);
          }}
          title="Edit Volume Group"
          actions={
            <>
             <ECPBox className="button-container">
              <ECPButton
              variant="outlined"
                onClick={() => {
                  setEditDialogOpen(false);
                  setEditName("");
                  setEditDescription("");
                  setSelectedGroup(null);
                }}
                disabled={editStatus === "loading"}
                label="Cancel"
                sx={{width:"auto"}}
              />
              <ECPButton
                onClick={handleEditGroup}
                variant="contained"
                className="createdBtn"
                disabled={editStatus === "loading" || !editName.trim()}
                //startIcon={<ECPMuiIcon iconName="Edit" />}
                label={editStatus === "loading" ? "Saving..." : "Save Changes"}
                sx={{width:"auto"}}
              />
               </ECPBox>
            </>
          }
        >
          {editStatus === "loading" ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
              <CircularProgress />
            </Box>
          ) : editError ? (
            ''
          ) : (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" sx={{ mb: 3 }}>
                Editing group: <strong>{selectedGroup?.name}</strong>
              </Typography>
              <ECPTextField
                label="Group Name"
                fullWidth
                size="small"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                sx={{ mb: 2 }}
              />
              <MuiTextField
                label="Description"
                fullWidth
                size="small"
                multiline
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                sx={{ mb: 2 }}
              />
            </Box>
          )}
        </ECPDialog>

        <ECPDialog
          open={snapshotDialogOpen}
          onClose={() => {
            setSnapshotDialogOpen(false);
            setSelectedGroup(null);
            setSnapshotName("");
            setSnapshotDescription("");
            dispatch(resetCreateSnapshotStatus());
          }}
          title="Create Group Snapshot"
          actions={
            <>
              <ECPButton
                onClick={() => {
                  setSnapshotDialogOpen(false);
                  setSelectedGroup(null);
                  setSnapshotName("");
                  setSnapshotDescription("");
                  dispatch(resetCreateSnapshotStatus());
                }}
                disabled={createSnapshotStatus === "loading"}
                label="Cancel"
                 sx={{width:"auto"}}
              />

              <ECPButton
                onClick={handleCreateSnapshot}
                variant="contained"
                disabled={
                  createSnapshotStatus === "loading" || !snapshotName.trim()
                }
                label= {createSnapshotStatus === "loading"
                  ? "Creating..."
                  : "Create Snapshot"}
                  sx={{width:"auto"}}
              />
            </>
          }
        >
          {createSnapshotStatus === "loading" ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
              <CircularProgress />
            </Box>
          ) : createSnapshotError ? (
            ''
          ) : (
            <Box sx={{ pt: 2 }}>
              <div
                style={{
                  fontFamily: "Poppins",
                  color: "#8C8C8C",
                  fontWeight: "400",
                  fontStyle: "Regular",
                  fontSize: "14px",
                  lineHeight: "1.2rem",
                  letterSpacing: "0.25%",
                  textTransform: "capitalize",
                }}
              >
                Create a snapshot for each volume contained in the Group.
                Snapshots can only be created for Groups that contain volumes.
              </div>
              <div style={{ marginTop: "0.8rem" }}>
                <ECPTextField
                  label="Snapshot Name"
                  fullWidth
                  size="small"
                  value={snapshotName}
                  onChange={(e) => setSnapshotName(e.target.value)}
                  required
                  sx={{ mb: 2 }}
                />
                <MuiTextField
                  label="Description"
                  fullWidth
                  size="small"
                  multiline
                  value={snapshotDescription}
                  onChange={(e) => setSnapshotDescription(e.target.value)}
                  sx={{ mb: 2 }}
                />
              </div>
            </Box>
          )}
        </ECPDialog>

        <ECPGrid size={12}>
          <ECPBackdrop
            statusText={loadingOperation || "Loading..."}
            open={
              status === "loading" || loadingOperation !== "" ? true : false
            }
          />
          {isVolumeGroupList &&
            <ECPTable
              columns={columns}
              rows={rows}
              showRefreshButton={true}
              showDeleteButton={false}
              showMoreActionButton={false}
              doRefresh={doRefresh}
              doClickCellLink={isVolumeGroupDetails ? doClickCellLink : undefined}
              showCheckBox={false}
              showActionButton={false}
              actionType="action"
              rowBtnLabel="ACTION"
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={pageNumber}
              perPage={rowsPerPage}
              totalItem={volumeGroupList?.meta?.total}
              pageSize={Utils?.constants?.pageSize}
            />
          }
        </ECPGrid>
      </div>
    </>
  );
});

export default VolumeGroupList;