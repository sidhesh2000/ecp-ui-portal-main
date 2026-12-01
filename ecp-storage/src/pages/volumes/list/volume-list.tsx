// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import React, { useEffect, useLayoutEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./volume-list.scss";
import { store } from "ecp-store/store";
import {
  ECPTable,
  ECPBackdrop,
  ECPTableSearch,
  ECPBreadcrumb,
  ECPDivider,
  ECPGrid,
  ECPMuiIcon,
  ECPAccordian,
  ECPAlert,
  ECPSplitButtonV2,
  TypeDeleteModal,
  ConfirmDeleteModalModal,
  ECPTypography,
  ECPButton,
  ECPPieChart,
  ECPBox,
  ECPTooltip
} from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchVolumeList,
  // resetVolumeList,
} from "../../../slices/volume-list-slice";
import { Utils } from "ecp-utils-lib";
import type { DashboardItem, DashboardAction } from "ecp-design-system";
import CreateVolumeForm from "./create-volume-form/create-volume-accordian-form";
import {
  fetchAvailabilityZones,
  fetchVolumeTypes,
  fetchVolumeGroupList,
} from "../../../slices/volume-group-list-slice";
import { fetchVolumeSnapshotList } from "../../../slices/volume-snapshot-slice";
import { fetchImageList } from 'ecp-store/glance-slice';
import { fetchAccFormVolumeList } from "../../../slices/accordian-volume-list-dropdown-slice";
import { resetCreateVolume } from "../../../slices/create-volume-slice";
import {
  attachmentsList,
  restEditVolume,
  restExtendVolume,
  volumeDelete,
  restAttachmentsList,
  serverList,
  diskFormatList,
  snapshotChartSummary
} from "../../../slices/volume-action-slice";
import EditVolumeModal from "../modals/edit-volume";
import ExtendedVolumeModal from "../modals/extend-volume";
import type { DeleteMode } from "../../common/Types/commonTypes";
import ManageAttachmentsVolume from "../modals/manage-attachments-volume";
import ManageAttachmentsList from "../modals/manage-attachments-list";
import CreateVolumeType from "../modals/create-volume-type";
import UploadToImage from "../modals/upload-to-image";
import volumeIcon from '../../../assets/Volume.svg'
import volumeEncIcon from '../../../assets/Volume with ENC.svg'
import CreateVolumeSnapshot from "../modals/create-volume-snapshot";
import EditMetaDataModal from "../modals/update-metadata/update-metadata";
import { resetVolumeDetails } from "../../../slices/volume-details-slice";


const VolumeList = React.memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  let timer: ReturnType<typeof setTimeout>;
  const [pageInit, setPageInit] = useState(false);
  const [rows, updateRows] = useState([]);
  const [order, setOrder] = useState("desc");
  const [orderBy, setOrderBy] = useState<string>("");
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [expand, setExpand] = useState<boolean>(false);
  const [selectedVolume, setSelectedVolume] = useState<any>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  type RootState = ReturnType<typeof store.getState>;
  const [loadingOperation, setLoadingOperation] = useState<string>("");

  const [openModal, setOpenModal] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Edit Dialogbox states
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editVolumeName, setEditVolumeName] = useState<string>("");
  const [editDescription, setEditDescription] = useState<string>("");
  const [bootable, setBootable] = useState<boolean>(false);

  //Extended Dialogbox state
  const [isExtendedModalOpen, setIsExtendedModalOpen] = useState<boolean>(false);
  const [extendVolumeName, setExtendVolumeName] = useState<string>("")
  const [extendSize, setExtendSize] = useState<number>(0);

  //Delete dialogbox state
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteMode, setDeleteMode] = useState<string>("");

  const [searchData, setSearchData] = useState<string[]>([]);

  // Manage attachment
  const [managementList, setManageAttachmentList] = useState([]);

  const volumeList = useSelector(
    (state: RootState) => state.volumeListReducer?.items
  );
  const status = useSelector(
    (state: RootState) => state.volumeListReducer?.status
  );
  const error = useSelector(
    (state: RootState) => state.volumeListReducer?.error
  );
  //Create volume status

  const createVolumeStatus = useSelector(
    (state: RootState) => state.createVolumeReducer?.createVolumeStatus
  );

  //Row action status
  const editVolumeStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.editVolumeStatus
  );
  const extendVolumeStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.extendVolumeStatus
  );
  const deleteStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.deleteVolumeStatus
  );
  const attachmentsListData = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.items?.attachmentsList?.data
  );
  const attachmentsStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.attachmentsListStatus
  );
  const detachVolumeStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.detachVolumeStatus
  );
  const attachVolumeStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.attachVolumeStatus
  );
  const serverAttachmentList = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.items?.serverAttachmentList?.data
  );
  const serverAttachmentListStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.serverAttachListStatus
  );
  const createTypeStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.createVolumeTypeStatus
  );
  const diskFormatLists = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.items?.diskFormatList?.data
  );
  const diskFormatListStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.diskFormatListStatus
  );
  const uploadVolumeToImageStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.uploadVolumeToImageStatus
  );

  //launch Instance
  const updateMetadataStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.updateMetaDataStatus
  );


  //Snapshot Graph summary
  const snapshotSummaryGrph = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.items?.snapshotSummary?.data
  );
  const snapshotSummaryGraphStatus = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.status?.snapshotSummaryStatus
  );

  const miniSnapshotSummary = useSelector(
    (state: RootState) =>
      state.volumeActionsReducer?.items?.snapshotSummary?.snapshot
  );

  //accordian form input optionlist

  // const accordianVolumeList = useSelector(
  //   (state: RootState) => state.accordianFormVolumeListReducer?.items
  // );
  const accordianVolumeListStatus = useSelector(
    (state: RootState) => state.accordianFormVolumeListReducer?.volumesListOptionsStatus
  );

  const availabilityZones = useSelector(
    (state: RootState) => state.volumeGroupListReducer?.availabilityZones
  );
  const availabilityZonesStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer?.availabilityZonesStatus
  );
  const volumeTypes = useSelector(
    (state: RootState) => state.volumeGroupListReducer?.volumeTypes
  );
  const volumeTypesStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer?.volumeTypesStatus
  );
  const groupList = useSelector(
    (state: RootState) => state.volumeGroupListReducer?.items
  );
  const volumeGroupStatus = useSelector(
    (state: RootState) => state.volumeGroupListReducer?.status
  );
  const volumeSnapshotListData = useSelector(
    (state: RootState) => state.volumeSnapshotReducer?.items?.data
  );
  const volumeSnapshotStatus = useSelector(
    (state: RootState) => state?.volumeSnapshotReducer?.status?.volSnapshotListStatus
  );

  const imageList = useSelector((state: RootState) => state.glanceSliceReducer?.items);
  const imageStatus = useSelector((state: RootState) => state?.glanceSliceReducer?.status);

  //permission-checklist
  const volumePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.volumePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission"))?.find((el: any) => el.service === 'cinder');
  const permissionList = volumePermissionList ? volumePermissionList : userPermissionData;

  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionComputeData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionCompList = computePermissionList ? computePermissionList : userPermissionComputeData;


  const isLaunchInstance = permissionCompList?.allowed_rules_grouped?.os_compute_api?.includes("servers:create");
  const isInstanceDetails = permissionCompList?.allowed_rules_grouped?.os_compute_api?.includes("servers:detail");

  const isVolumeListPermission = permissionList?.allowed_rules_grouped?.volume?.includes("get_all");
  const isVolumeDetailsPermission = permissionList?.allowed_rules_grouped?.volume?.includes("get");
  const isVolumeCreate = permissionList?.allowed_rules_grouped?.volume?.includes("create");
  const isImageSrcOption = permissionList?.allowed_rules_grouped?.volume?.includes("create_from_image");

  const isVolumeEdit = permissionList?.allowed_rules_grouped?.volume?.includes("update");
  const isVolumeExtend = permissionList?.allowed_rules_grouped?.volume?.includes("extend");
  const isVolumeAttach = permissionList?.allowed_rules_grouped?.volume?.includes("attachment_create");
  const isVolumeDetach = permissionList?.allowed_rules_grouped?.volume?.includes("attachment_delete");
  const isCreateSnapshot = permissionList?.allowed_rules_grouped?.volume?.includes("create_snapshot");
  const isVolumeRetype = permissionList?.allowed_rules_grouped?.volume?.includes("retype");
  const isUploadImage = permissionList?.allowed_rules_grouped?.volume_extension?.includes("volume_actions:upload_image");
  const isVolumeDelete = permissionList?.allowed_rules_grouped?.volume?.includes("delete");
  const isVolumeMetaDataUpdate = permissionList?.allowed_rules_grouped?.volume?.includes("update_volume_metadata");

  const isSplitBtnEnable = isVolumeEdit || isLaunchInstance || isVolumeExtend || isVolumeAttach || isVolumeDetach || isCreateSnapshot ||
    isVolumeRetype || isVolumeDelete || isVolumeMetaDataUpdate;

  const isTableMoreActionEnable = isVolumeExtend || isLaunchInstance || isVolumeAttach || isVolumeDetach || isCreateSnapshot ||
    isVolumeRetype || isVolumeDelete || isVolumeMetaDataUpdate;


  const loadingStatus =
    status === "loading" ||
      createVolumeStatus === "loading" ||
      editVolumeStatus === "loading" ||
      extendVolumeStatus === "loading" ||
      deleteStatus === "loading" ||
      attachmentsStatus === "loading" ||
      detachVolumeStatus === "loading" ||
      attachVolumeStatus === "loading" ||
      serverAttachmentListStatus === "loading" ||
      createTypeStatus === "loading" ||
      diskFormatListStatus === "loading" ||
      uploadVolumeToImageStatus === "loading" ||
      snapshotSummaryGraphStatus === "loading" ||
      updateMetadataStatus === "loading" ||
      imageStatus === "loading" ||
      availabilityZonesStatus === "loading" ||
      volumeTypesStatus === "loading" ||
      accordianVolumeListStatus === "loading" ||
      volumeGroupStatus === "loading" ||
      volumeSnapshotStatus === "loading" ||
      loadingOperation !== "" ? true : false;

  //column definition
  const columns: any[] = [
    {
      id: "name",
      type: "text",
      disablePadding: true,
      label: "Volume Name",
      isLink: isVolumeDetailsPermission,
      link: "/storage/alpha-block-storage/volumes/details",
    },
    {
      id: "description",
      type: "text",
      disablePadding: false,
      label: "Description",
    },
    {
      id: "size",
      type: "text",
      disablePadding: false,
      label: "Size (GB)",
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: "Status",
    },
    {
      id: "group",
      type: "text",
      disablePadding: false,
      label: "Group",
      isLink: true,
      link: '/storage/alpha-block-storage/volume-groups/details'
    },
    {
      id: "volume_type",
      type: "text",
      disablePadding: false,
      label: "Volume Type",
    },
    {
      id: "attached_to",
      type: "text",
      disablePadding: false,
      label: "Attached To",
      // isLink: true,
      // link: "/compute/instance/overview",
    },
    {
      id: "availability_zone",
      type: "text",
      disablePadding: false,
      label: "Availability Zone",
    },
    {
      id: "snapshot",
      type: "text",
      disablePadding: false,
      label: "Snapshot",
    },
    {
      id: "bootable",
      type: "text",
      disablePadding: false,
      label: "Bootable",
    },
    {
      id: "encrypted",
      type: "text",
      disablePadding: false,
      label: "Encrypted",
      link: "/storage/alpha-block-storage/volumes/details"
    },
    ...(isSplitBtnEnable ? [{
      id: "actionButton",
      type: "actionButton",
      disablePadding: false,
      label: "Actions",
    }] : []),
  ];

  const totalVolumes = volumeList?.meta?.counts?.total || 0;
  const inUseVolumes = volumeList?.meta?.counts?.in_use || 0;
  const availableVolumes = volumeList?.meta?.counts?.available || 0;
  const errorVolumes = volumeList?.meta?.counts?.error || 0;

  const volumeChartData = [
    {
      label: "In-Use",
      value: inUseVolumes,
      color: "#1BAA5D",
    },
    {
      label: "Available",
      value: availableVolumes,
      color: "#D4B000",
    },
    {
      label: "Error",
      value: errorVolumes,
      color: "#E75056"

    },
  ];

  const totalSnapshot = miniSnapshotSummary?.total || 0;
  const availableSnapshot = miniSnapshotSummary?.available || 0;
  const errorSnapshot = miniSnapshotSummary?.error || 0;
  const othersSnapshot = miniSnapshotSummary?.others || 0;

  const snapshortChartData = [
    {
      label: "Available",
      value: availableSnapshot,
      color: "#1BAA5D",
    },
    {
      label: "Error",
      value: errorSnapshot,
      color: "#E75056"

    },
    {
      label: "Others",
      value: othersSnapshot,
      color: "#449AED"

    },
  ];

  const isAvailable = (v: any) => v?.status === "Available";
  const isInUse = (v: any) => v?.status === "In-use";

  const isBootable = (v: any) => v?.bootable === "Yes";
  const hasSnapshot = (v: any) => v?.snapshot === "Yes";
  const isErrorStatus = (v: any) => v?.status === "Error";


  const getActionSelectType = (volume) => {
    // ERROR STATUS – special case
    if (isErrorStatus(volume)) {
      return [
        isVolumeMetaDataUpdate && {
          id: "update_metadata",
          label: "Update Metadata",
          onClick: () => handleVolumeAction("update_metadata", volume),
        },
      ].filter(Boolean);
    }

    const actions = [
      //  Launch as Instance → Available + Bootable Yes
      ...(isLaunchInstance && isAvailable(volume) && isBootable(volume)
        ? [
          {
            id: "launch_as_instance",
            label: "Launch as Instance",
            onClick: () => navigate("/compute/instance/launch", {
              state: {
                selectedVolume: volume,
                launchRequestId: crypto.randomUUID()
              }
            }),
          },
        ]
        : []),

      //  Always allowed (except Error)
      (isVolumeExtend &&
      {
        id: "extend_volume",
        label: "Extend Volume",
        onClick: () => handleVolumeAction("extend_volume", volume),
      }
      ),
      ((isVolumeAttach || isVolumeDetach) &&
      {
        id: "manage_attachments",
        label: "Manage Attachments",
        onClick: () => handleVolumeAction("manage_attachments", volume),
      }
      ),

      (isCreateSnapshot && {
        id: "create_snapshot",
        label: "Create Snapshot",
        onClick: () => handleVolumeAction("create_snapshot", volume),
      }),

      (isVolumeRetype && volume.encrypted.toLowerCase() === 'no' && {
        id: "change_volume_type",
        label: "Change Volume Type",
        onClick: () => handleVolumeAction("change_volume_type", volume),
      }),

      (isUploadImage && {
        id: "upload_to_image",
        label: "Upload to Image",
        onClick: () => handleVolumeAction("upload_to_image", volume),
      }),

      //  Delete Volume → Available + NO snapshot
      ...(isVolumeDelete && isAvailable(volume) && !hasSnapshot(volume)
        ? [
          {
            id: "delete",
            label: "Delete Volume",
            icon: (
              <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />
            ),
            itemListColor: "#d32f2f",
            onClick: () =>
              handleDialogeModalOpen("singleDelete", volume),
          },
        ]
        : []),

      //  Always allowed
      isVolumeMetaDataUpdate && {
        id: "update_metadata",
        label: "Update Metadata",
        onClick: () => handleVolumeAction("update_metadata", volume),
      },
    ].filter(Boolean);
    return actions;
  };



  const fetchSnapshotSummaryApi = useCallback(async () => {
    const res = await dispatch(snapshotChartSummary()).unwrap();

    const data = res?.data ?? snapshotSummaryGrph;
    const quota = Number(data?.[1]?.remaining ?? 0);
    if (!Number.isFinite(quota) || quota === 0) {
      showAlert("Quota Exceeded", "error");
      return;
    }
    setOpenModal(true);
    setActiveModal("create_snapshot");

  }, [snapshotSummaryGrph])

  const handleVolumeAction = async (actionId: string, volume?: any) => {
    setSelectedVolume(volume);

    switch (actionId) {
      case "edit":
        setEditVolumeName(volume.name);
        setEditDescription(volume.description);
        setBootable(volume.bootable === "No" ? false : true)
        setIsEditModalOpen(true);
        setActiveModal('edit');
        break;
      case "extend_volume":
        setIsExtendedModalOpen(true);
        setActiveModal("extend_volume");
        setExtendVolumeName(volume.name);
        setExtendSize(volume.size.split(" ")[0]);
        break;
      case "manage_attachments":
        setActiveModal("manage_attachments");
        break;
      case "change_volume_type":
        setOpenModal(true);
        setActiveModal("change_volume_type");
        break;
      case "update_metadata":
        setOpenModal(true);
        setActiveModal("update_metadata");
        break;
      case "upload_to_image":
        setOpenModal(true);
        setActiveModal("upload_to_image");
        break;
      case "create_snapshot":
        fetchSnapshotSummaryApi();
        setActiveModal('create_snapshot')
        break;
      case "delete":
        setOpenModal(true);
        setActiveModal("delete");
        break;
      default:
        console.log("Unknown action triggered:", actionId);
    }
  };


  // useEffect(() => {
  //   return () => {
  //     dispatch(resetVolumeList());
  //   };
  // }, []);

  const handleDialogeModalOpen = (type: DeleteMode, volume: any) => {
    setSelectedVolume(volume);
    if (!type) return;
    setDeleteMode(type);
    setDialogType("delete_type");
    setOpenModal(true);
  };
  const handleDialogeModalClose = () => {
    setOpenModal(false);
    setDialogType("");
    setDeleteType("");
    setSelectedVolume(null);
  };


  type AlertType = 'success' | 'error' | 'info' | 'warning' | null;
  const [alert, setAlert] = useState<{ message: string; type: AlertType }>({
    message: '',
    type: null,
  });

  const showAlert = useCallback(
    (message: string | any, type: AlertType) => {
      // Ensure message is always a string
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      setAlert({ message: safeMessage, type });

      // Reset instance action state after showing alert
      // dispatch(resetInstanceAction());
    },
    [dispatch] // Add dispatch to dependency array
  );

  


  const refreshAccordianVolumeListParam = {
    sort: `${orderBy}:${order}`,
  };

  useEffect(() => {
    dispatch(resetVolumeDetails())
  }, [])


  const isInitialIdle = volumeTypesStatus === 'idle' &&
    availabilityZonesStatus === "idle" &&
    volumeGroupStatus === "idle" &&
    volumeSnapshotStatus === "idle" &&
    imageStatus === "idle" &&
    diskFormatListStatus === "idle";

  useEffect(() => {
    if (volumeTypesStatus === 'idle') {
      dispatch(fetchVolumeTypes());
    }
    if (availabilityZonesStatus === "idle") {
      dispatch(fetchAvailabilityZones());
    }
    if (volumeGroupStatus === "idle") {
      dispatch(fetchVolumeGroupList({ refresh: false }));
    }
    if (volumeSnapshotStatus === "idle") {
      dispatch(fetchVolumeSnapshotList({ refresh: false }));
    }
    if (imageStatus === "idle" && isImageSrcOption) {
      dispatch(fetchImageList({ refresh: false }));
    }
    if (diskFormatListStatus === "idle") {
      dispatch(diskFormatList());
    }
    if (snapshotSummaryGraphStatus === "idle") {
      dispatch(snapshotChartSummary());
    }
  }, [
    volumeTypesStatus,
    availabilityZonesStatus,
    volumeGroupStatus,
    volumeSnapshotStatus,
    imageStatus,
    diskFormatListStatus,
    snapshotSummaryGraphStatus,
    dispatch
  ]);

  useEffect(() => {
    if (!selectedVolume?.id) return;
    if (selectedVolume?.status === "Available" && activeModal === "manage_attachments") {
      dispatch(serverList(selectedVolume?.id));
    }
  }, [selectedVolume?.id, dispatch])

  useEffect(() => {
    if (

      activeModal === "manage_attachments" &&
      serverAttachmentListStatus === "succeeded"
    ) {
      setOpenModal(true);
    }
  }, [serverAttachmentListStatus, activeModal]);


  const selectAvailabilityZoneOption = useMemo(() => {
    const selectAzOption = availabilityZones?.map((item: any) => ({ label: item?.name, value: item?.name })) ?? [];
    return selectAzOption;
  }, [availabilityZones]);

  const selectVolumeTypeOption = useMemo(() => {
    const selectVtOption = volumeTypes?.map((item: any) => ({ label: item?.name, value: item?.id })) ?? [];
    return selectVtOption;
  }, [volumeTypes]);

  const selectGroupOption = useMemo(() => {
    const selectVgOption = groupList?.data?.map((item: any) => ({ label: item?.name, value: item?.id })) ?? [];
    return selectVgOption;
  }, [groupList]);

  const selectSnaphotOption = useMemo(() => {
    const selectShOption = volumeSnapshotListData?.map((item: any) => ({

      label: `${item?.name} ( ${item?.size} )`,
      value: item?.id,
      encrypted: item?.metadata?.enc
    })) ?? [];
    return selectShOption;
  }, [volumeSnapshotListData]);

  const selectImageOption = useMemo(() => {
    const selectImOption = imageList?.data?.map((item: any) => ({ label: `${item?.name} ( ${item?.size} )`, value: item?.id })) ?? [];
    return selectImOption;
  }, [imageList]);

  // const selectVolumeOption = useMemo(() => {
  //   const selectVlOption = accordianVolumeList?.data?.map((item: any) => ({ label: `${item?.name} ( ${item?.size} )`, value: item?.id })) ?? [];
  //   return selectVlOption;
  // }, [accordianVolumeList]);

  const selectServerAttachmentOption = useMemo(() => {
    const selectSattOption = serverAttachmentList?.map((item: any) => ({ label: item?.server_name, value: item?.server_id })) ?? [];
    return selectSattOption;
  }, [serverAttachmentList]);

  const diskFormatListOption = useMemo(() => {
    const selectSattOption = diskFormatLists?.map((item: any) => ({ label: item?.label, value: item?.value })) ?? [];
    return selectSattOption;
  }, [diskFormatLists]);


  useEffect(() => {
    if (timer) {
      clearTimeout(timer);
    }
    if (editVolumeStatus === "succeeded") {
      timer = setTimeout(() => {
        dispatch(restEditVolume());
      }, 5000);
    }

    if (editVolumeStatus === "failed") {
      timer = setTimeout(() => {
        dispatch(restEditVolume());
      }, 5000);
    }

    //extend 
    if (extendVolumeStatus === "succeeded") {
      timer = setTimeout(() => {
        dispatch(restExtendVolume());
      }, 5000);
    } else if (extendVolumeStatus === "failed") {
      timer = setTimeout(() => {
        dispatch(restExtendVolume());
      }, 5000);
    }
  }, [editVolumeStatus, extendVolumeStatus, dispatch]);

  useEffect(() => {
    if (
      !openModal &&
      activeModal === "manage_attachments" &&
      serverAttachmentListStatus === "success"
    ) {
      setOpenModal(true);
    }
  }, [serverAttachmentListStatus, activeModal, openModal]);

  useEffect(() => {
    if (!selectedVolume?.id) return;

    if (selectedVolume?.status === "In-use" && activeModal === "manage_attachments") {
      dispatch(attachmentsList(selectedVolume.id));
    }
  }, [selectedVolume?.id, selectedVolume?.status, activeModal, dispatch]);

  useEffect(() => {
    if (attachmentsStatus === "succeeded" && attachmentsListData) {
      const attList = attachmentsListData.map((item: any) => ({
        id: item?.server_id,
        attachmentId: item?.attachment_id,
        name: item?.server_name,
        device: item?.device,
      }));
      setManageAttachmentList(attList);
    }
  }, [attachmentsStatus, attachmentsListData]);

  useEffect(() => {
    if (!openModal &&
      activeModal === "manage_attachments" &&
      selectedVolume?.status === "In-use" &&
      attachmentsStatus === "succeeded"
    ) {
      setOpenModal(true);
    }
  }, [attachmentsStatus, activeModal, selectedVolume?.status]);

  const hideForStatus = ["Available", "In-use", "Error"];

  const requestParam = {
    page: pageNumber,
    per_page: rowsPerPage,
    sort: `${orderBy}:${order}`,
    refresh: false,
  };


  useEffect(() => {
    if (status === "idle" && isVolumeListPermission) {
      setLoadingOperation("Loading...");
      dispatch(fetchVolumeList(requestParam));
    } else if (status === "succeeded") {
      volumeList
      setLoadingOperation("");
      const tempVolumes = volumeList?.data?.map((volume: any) => {

        const getAttachedTo = (attachments: any[]) => {
          if (!attachments || attachments.length === 0) {
            return;
          }

          const att = attachments[0];

          return (
            <>
              {att.device} on{" "}
              <ECPTypography
                variant={isInstanceDetails ? "caption" : "inherit"}
                className={isInstanceDetails ? "volume-attachmented-to" : ""}
                onClick={() =>
                  // navigate(`/compute/instance/overview/${att.server_id}`)
                  isInstanceDetails && navigate(`/compute/instance/overview/${att.server_id}`, {
                    state: { overviewDetailReset: true },
                  })
                }
              >
                {att.server_name}
              </ECPTypography>
            </>
          );
        };

        const getGroupServer = (attachments: any[] | string) => {
          if (!attachments || attachments.length === 0) return "-";
          if (typeof attachments === "object" && attachments !== null) {
            const obj = attachments as Record<string, any>;
            return obj?.name || "Null";
          }
        };

        const isError = volume?.status === "Error";

        const isEncrypted = volume?.encrypted?.toLowerCase() === "yes";
        const encryptionTooltip = isEncrypted ? "Volume with Encryption" : "Volume without Encryption";
        const selectedImage = isEncrypted ? volumeEncIcon : volumeIcon;

        return {
          id: volume?.id,
          name: (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ECPTooltip
                title={encryptionTooltip}
                placement="top"
                arrow={true}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img
                    src={selectedImage}
                    alt={encryptionTooltip}
                    style={{
                      width: '24px',
                      height: '24px'
                    }}
                  />
                </span>
              </ECPTooltip>
              <ECPTypography
                variant="body2"
                sx={{
                  cursor: "pointer",
                  userSelect: "text",
                  WebkitUserSelect: "text",
                  MozUserSelect: "text",
                  msUserSelect: "text"
                }}
                onClick={() => {
                  // Check if text is selected - if so, don't navigate
                  const selection = window.getSelection();
                  if (selection && selection.toString().length > 0) {
                    return;
                  }
                  // Navigate to volume overview
                  isVolumeDetailsPermission && navigate(`/storage/alpha-block-storage/volumes/details/${volume?.id}`, {
                    state: { volumeName: volume?.name, encryption: volume?.encrypted },
                  });
                }}
              >
                {volume?.name || volume?.id?.substring(0, 8) + "..."}
              </ECPTypography>
            </div>
          ),
          server_id: volume?.attachments?.[0]?.server_id,
          description: volume?.description,
          size: volume?.size,
          status: volume?.status,
          group: getGroupServer(volume?.group),
          group_id: volume?.group?.id,
          group_name: volume?.group?.name,
          volume_type: volume?.type,
          availability_zone: volume?.availability_zone,
          bootable: volume?.bootable,
          // encrypted: volume?.encrypted,
          encrypted: volume?.encrypted?.toLowerCase() === "yes" ? (
            <ECPTypography
              variant="body2"
              sx={{
                cursor: "pointer",
                userSelect: "text",
                WebkitUserSelect: "text",
                MozUserSelect: "text",
                msUserSelect: "text",
                color: "#1976d2",
                textDecoration: "underline"
              }}
              onClick={() => {
                const selection = window.getSelection();
                if (selection && selection.toString().length > 0) {
                  return;
                }
                isVolumeDetailsPermission && navigate(`/storage/alpha-block-storage/volumes/details/${volume?.id}`, {
                  state: { volumeName: volume?.name, mainTab: 0, subTab: 5, encryption: "yes" }
                });
              }}
            >
              {volume?.encrypted}
            </ECPTypography>
          ) : (
            <>{volume?.encrypted}</>
          ),
          attached_to: getAttachedTo(volume?.attachments),
          // created_at: formatDate(volume?.created_at),
          snapshot: volume?.snapshot,
          actionButton:
            !hideForStatus.includes(volume?.status) ? (
              <ECPButton
                label="Update Metadata"
                className="metadataBtn"
                onClick={() => handleVolumeAction("update_metadata", volume)}
                disabled={!isVolumeMetaDataUpdate}
              />
            ) : (
              <ECPSplitButtonV2
                label={isError ? "Delete Volume" : "Edit Volume"}
                btnColor={isError ? "red" : undefined}
                labelColor={isError ? "white" : undefined}
                actions={getActionSelectType(volume)}
                onMainBtnClick={() =>
                  isError ?
                    handleDialogeModalOpen("singleDelete", volume) :
                    handleVolumeAction("edit", volume)
                }
                mainBtnDisabled={isError && !isVolumeDelete ? true : !isVolumeEdit ? true : false}
                disabled={!isSplitBtnEnable}
                moreActionDisabled={!isTableMoreActionEnable ? true : isError && !isVolumeMetaDataUpdate ? true : false}
              />
            )
        };
      });
      updateRows(tempVolumes || []);
    } else if (status === "failed") {
      setLoadingOperation("");
      const errMsg = typeof error === 'string'
        ? error
        : error?.details || error?.message || error?.error ||
        (typeof error?.data === 'string' ? error.data : 'Something went wrong');
      showAlert(errMsg, "error");
      // dispatch(resetVolumeList());
    }
  }, [status]);



  useLayoutEffect(() => {
    if (!pageInit) {
      setPageInit(true);
    }
  }, [pageInit]);

  useEffect(() => {
    if (pageInit && (order !== "" || pageNumber !== 0)) {


      const extractedObj = searchData?.reduce((acc: any, curr: any) => {
        // Transform key names for search parameters
        let columnKey = curr.column;
        if (columnKey === "availability_zone") {
          columnKey = "az";
        } else if (columnKey === "volume_type") {
          columnKey = "type";
        }
        acc[columnKey] = curr.value;
        return acc;
      }, {} as Record<string, string>);
      const objPayload = {
        ...extractedObj,
        page: pageNumber,
        per_page: rowsPerPage,
        sort: `${orderBy}:${order}`,
      };
      dispatch(fetchVolumeList(objPayload));
    }
  }, [order, pageNumber, rowsPerPage]);


  const getVolumeItem = (rowInfo: any) => {
    navigate(`/storage/alpha-block-storage/volumes/details/${rowInfo?.id}`, { state: { encryption: volume?.encrypted } },);
  };

  const doRefresh = () => {
    // setLoadingOperation("Loading...");
    showAlert("", null);
    const extractedObj = searchData?.reduce((acc: any, curr: any) => {
      // Transform key names for search parameters
      let columnKey = curr.column;
      if (columnKey === "availability_zone") {
        columnKey = "az";
      } else if (columnKey === "volume_type") {
        columnKey = "type";
      }
      acc[columnKey] = curr.value;
      return acc;
    }, {} as Record<string, string>);
    const requestParam = {
      ...extractedObj,
      page: pageNumber,
      per_page: rowsPerPage,
      sort: `${orderBy}:${order}`,
      refresh: true,
    };
    dispatch(fetchVolumeList(requestParam));
  };

  // const handleRefresh = () => {
  //   dispatch(fetchVolumeList({ refresh: true }));
  // };

  const doRowAction = (rowInfo: any, action: any) => {
    console.log(rowInfo, "action", action);
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (columnInfo.id === "group") {
      navigate(`${columnInfo.link}/${rowInfo?.group_id}`, {
        state: {
          groupName: rowInfo?.group_name
        }
      })
      return;
    };
    navigate(`${columnInfo.link}/${rowInfo?.id}`, { state: { encryption: volume?.encrypted }, });
  };

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setLoadingOperation("Loading...");
    setRowsPerPage(rowsPerPage);
    setPageNumber(pageNumber);
    setOrderBy(orderBy);
    setOrder(order === "asc" ? "desc" : "asc");
    setTimeout(() => setLoadingOperation(""), 500);
  };

  const getSearchDetail = (data: any) => {

    if (isInitialLoad && (!data || data.length === 0)) {
      return;
    }
    if (isInitialLoad) {
      setIsInitialLoad(false);
    }
    setSearchData(data);
    const extractedObj = data?.reduce((acc: any, curr: any) => {
      // Transform key names for search parameters
      let columnKey = curr.column;
      if (columnKey === "availability_zone") {
        columnKey = "az";
      } else if (columnKey === "volume_type") {
        columnKey = "type";
      }
      acc[columnKey] = curr.value;
      return acc;
    }, {} as Record<string, string>);
    const requestParam = {
      ...extractedObj,
      page: 1,
      per_page: rowsPerPage,
      sort: `${orderBy}:${order}`,
    };
    setLoadingOperation("Loading..."); // Set loading operation for search
    dispatch(fetchVolumeList(requestParam));
  };

  const handleExtendCancel = () => {
    setIsExtendedModalOpen(false);
    setExtendVolumeName("");
    setExtendSize(0);
    setSelectedVolume(null);
  }

  const handleClose = () => {
    setOpenModal(false);
    setActiveModal(null);
    setSelectedVolume(null);
  }


  const handleManageAttachmentListClose = () => {
    setOpenModal(false);
    setActiveModal(null);
  }

  //row single delete  logic
  const handleSingleDelete = async () => {
    if (!selectedVolume) return;
    try {
      const res = await dispatch(
        volumeDelete(selectedVolume?.id)
      ).unwrap();
      doRefresh();
      showAlert(`${res?.status?.message}`, "success");
    } catch (err: any) {
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${err?.error?.details}`
          : "Unable to delete volume",
        "error"
      );
    } finally {
      handleDialogeModalClose();
      setSelectedVolume(null);
    }
  };

  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"))
    }
  }, [loadingStatus]);

  // if (status === "failed") return <div>Error: {error}</div>;

  return (
    <>
      <ECPGrid size={12}>
        <div style={{ backgroundColor: "white" }}>
          <ECPBreadcrumb
            pathname="/storage/alpha-block-storage/volumes"
            onNavigate={(path: any) => navigate(path)}
          />
        </div>
        <ECPDivider variant="fullWidth" />
      </ECPGrid>
      {!loadingStatus && alert.message && (
        <ECPGrid size={5} >
          <ECPAlert 
            severity={alert.type || "info"} 
            message={alert.message} 
            onClose={() => setAlert({ message: "", type: null })}
          />
        </ECPGrid>
      )}
      <ECPGrid size={12} sx={{ display: "flex", gap: 2 }}>
        <ECPGrid size={6}>
          <ECPPieChart
            total={totalVolumes}
            subTitle="Total Volume"
            data={volumeChartData}
          />
        </ECPGrid>
        <ECPGrid size={6}>
          <ECPPieChart
            title="Snapshot Dashboard"
            subTitle="Total Snapshot"
            total={totalSnapshot}
            data={snapshortChartData}
          />
        </ECPGrid>
      </ECPGrid>

      <ECPGrid size={12}>
        {isVolumeCreate &&
          <ECPAccordian
            expanded={expand}
            leftIcon="add"
            title="Create Volume"
            handleExpand={() => setExpand((prev) => !prev)}
          >
            <CreateVolumeForm
              availabilityZoneList={selectAvailabilityZoneOption}
              selectVolumeTypeList={selectVolumeTypeOption}
              selectGroupList={selectGroupOption}
              selectSnapShotList={selectSnaphotOption}
              selectImageList={selectImageOption}
              // selectVolumeList={selectVolumeOption}
              handleRefresh={doRefresh}
              showAlert={showAlert}
              setExpand={setExpand}
              isImageSrc={isImageSrcOption}
            />
          </ECPAccordian>}

      </ECPGrid>

      <ECPBackdrop
        statusText={loadingOperation || "Loading..."}
        open={loadingStatus}
      />

      <ECPGrid size={12}>
        {isVolumeListPermission &&
          <ECPTableSearch
            columns={columns.filter(
              (col) =>
                col.id !== "action" &&
                col.id !== "select" &&
                col.type !== "action" &&
                col.id !== "description" &&
                col.id !== "size" &&
                col.id !== "group" &&
                col.id !== "attached_to" &&
                col.id !== "snapshot" &&
                col.id !== "bootable" &&
                col.id !== "encrypted" &&
                col.id !== "actionButton"
            )}
            data={rows}
            label="Columns"
            allowEmpty={false}
            onFilter={(data) => getSearchDetail(data)}
            isAPISearch={true}
          />}
      </ECPGrid>
      <ECPGrid size={12}>
        {isVolumeListPermission &&
          <ECPTable
            columns={columns}
            rows={rows}
            showRefreshButton={true}
            doRefresh={doRefresh}
            // doRowAction={doRowAction}
            doClickCellLink={doClickCellLink}
            actionType="action"
            rowBtnLabel="ACTION"
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={volumeList.meta?.page}
            perPage={rowsPerPage}
            totalItem={volumeList?.meta?.total}
            pageSize={Utils?.constants?.pageSize}
          />}
      </ECPGrid>
      {/* Modals */}

      {/* Edit modal */}
      <EditVolumeModal
        isEditModalOpen={isEditModalOpen && activeModal === 'edit'}
        closeEditModal={setIsEditModalOpen}
        editVolumeName={editVolumeName}
        setEditVolumeName={setEditVolumeName}
        editDescription={editDescription}
        setEditDescription={setEditDescription}
        bootable={bootable}
        setBootable={setBootable}
        setSelectedVolume={setSelectedVolume}
        selectedVolume={selectedVolume}
        handleRefresh={doRefresh}
        showAlert={showAlert}
      />
      {/* Extended modal */}
      <ExtendedVolumeModal
        isOpen={isExtendedModalOpen && activeModal === "extend_volume"}
        extendVolumeName={extendVolumeName}
        extendSize={extendSize}
        selectedVolume={selectedVolume}
        closeModal={handleExtendCancel}
        handleRefresh={doRefresh}
        showAlert={showAlert}
      />

      {/* delete lev 1*/}
      <TypeDeleteModal
        isOpen={
          deleteMode === "singleDelete" &&
          dialogType === "delete_type" &&
          openModal
        }
        deleteItem={selectedVolume?.name}
        handleModalClose={handleDialogeModalClose}
        handleModalOpen={setDialogType}
      />
      {/* delete lev 2 */}
      <ConfirmDeleteModalModal
        isOpen={
          deleteMode === "singleDelete" &&
          dialogType === "delete_confirm" &&
          openModal
        }
        handleDelete={handleSingleDelete}
        handleModalClose={handleDialogeModalClose}
      />

      {/* Manage attachment modal */}
      <ManageAttachmentsVolume
        isOpen={
          openModal &&
          activeModal === "manage_attachments" &&
          selectedVolume?.status === "Available" &&
          serverAttachmentListStatus === "succeeded" && isVolumeAttach
        }
        closeModal={handleClose}
        selectServerAttachmentOption={selectServerAttachmentOption}
        selectedVolume={selectedVolume}
        showAlert={showAlert}
        handleRefresh={doRefresh}
      />
      <ManageAttachmentsList
        isOpen={
          openModal &&
          activeModal === "manage_attachments" &&
          selectedVolume?.status === "In-use" &&
          attachmentsStatus === "succeeded" && isVolumeDetach
        }
        closeModal={handleManageAttachmentListClose}
        attachData={managementList}
        showAlert={showAlert}
        selectedVolume={selectedVolume}
        handleRefresh={doRefresh}
      />

      {/* Create volume type */}
      <CreateVolumeType
        isOpen={openModal && activeModal === "change_volume_type"}
        selectedVolume={selectedVolume}
        closeModal={handleClose}
        showAlert={showAlert}
        handleRefresh={doRefresh}
      />

      {/* Upload to Image */}
      <UploadToImage
        isOpen={openModal && activeModal === "upload_to_image"}
        selectedVolume={selectedVolume}
        showAlert={showAlert}
        handleRefresh={doRefresh}
        diskFormatListOption={diskFormatListOption}
        closeModal={handleClose}
      />

      {/* Create Volume Snapshot */}
      <CreateVolumeSnapshot
        isOpen={openModal && activeModal === "create_snapshot"}
        selectedVolume={selectedVolume}
        closeModal={handleClose}
        showAlert={showAlert}
      />

      {/* Update Metadata */}
      <EditMetaDataModal
        isOpen={openModal && activeModal === "update_metadata"}
        selectedVolumeId={selectedVolume?.id ?? null}
        closeModal={handleClose}
        showAlert={showAlert}
      />
    </>
  );
});

export default VolumeList;
