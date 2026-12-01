// @ts-nocheck
import React, { useEffect, useState, useMemo, useLayoutEffect } from "react";
import { useNavigate } from "react-router-dom";
import { store } from "ecp-store/store";
import { ECPAlert, ECPMuiIcon, ECPSelect } from "ecp-design-system";
import {
  ECPTable,
  ECPTableSearch,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPGrid,
  ECPDivider,
  ECPAccordian,
  ECPDialog,
  ECPTypography,
  ECPTextField,
  ECPButton,
  ECPSplitButtonV2,
  ECPSplitButton,
  ECPMenu,
  ECPMenuItem,
  ECPTooltip,
} from "ecp-design-system";
import {
  Autocomplete,
  TextField as MuiTextField,
  CircularProgress,
} from "@mui/material";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchShareNetworks,
  fetchShareNetworkById,
  clearSelectedNetwork,
} from "../../../slices/share-network-slice";
import {
  fetchNetworkList,
  resetNetworkList,
} from "../../../slices/network-list-slice";
import { fetchsecurityServicesList } from "../../../slices/security-services-slice";
import {
  createShareNetwork,
  EditShareNetwork,
  deleteShareNetwork,
  deleteShareNetworkBulk,
  resetShareNetworkBulkDelete,
  resetCreateShareNetwork,
  resetEditShareNetwork,
  resetDeleteShareNetwork,
} from "../../../slices/share-network-actions-slice";
import {
  Utils,
  sortTableData,
  applyClientSideFilters,
  applyPagination,
} from "ecp-utils-lib";
import "./sharenetwork.scss";

const ShareNetworkList = React.memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [pageInit, setPageInit] = useState(false);

  const [rows, updateRows] = useState<any[]>([]);
  const [allTableData, setAllTableData] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [selectedShareNetwork, setSelectedShareNetwork] = useState<any>(null);
  const [isAccordionOpen, setIsAccordionOpen] = useState<boolean>(false);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [loadingOperation, setLoadingOperation] = useState<string>("");
  const [networkData, setNetworkData] = useState([]);
  const [originalSecurityServices, setOriginalSecurityServices] = useState<
    string[]
  >([]);

  const [shareNetworkForm, setShareNetworkForm] = useState({
    id: "",
    name: "",
    description: "",
    neutron_net: "",
    neutron_subnet: "",
    securityServices: [] as string[],
  });

  type RootState = ReturnType<typeof store.getState>;

  const shareNetworksData = useSelector(
    (state: RootState) => state.ShareNetworkReducer?.items || []
  );
  const meta = useSelector(
    (state: RootState) => state.ShareNetworkReducer?.meta || null
  );
  const status = useSelector(
    (state: RootState) => state.ShareNetworkReducer?.status || "idle"
  );
  const error = useSelector(
    (state: RootState) => state.ShareNetworkReducer?.error || null
  );

  const networkList = useSelector(
    (state: RootState) => state?.networkListReducer?.items
  );
  const networkListStatus = useSelector(
    (state: RootState) => state?.networkListReducer?.status
  );
  const networkListError = useSelector(
    (state: RootState) => state?.networkListReducer?.error
  );

  const shareNetworkDetail = useSelector(
    (state: RootState) => state?.ShareNetworkReducer?.selectedNetwork
  );
  const shareNetworkDetailStatus = useSelector(
    (state: RootState) =>
      state?.ShareNetworkReducer?.shareNetworkDetailStatus || "idle"
  );

  const securityServicesList = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer?.items?.securityServicesList?.data || []
  );
  const securityServicesStatus = useSelector(
    (state: RootState) =>
      state?.securityServicesReducer?.status?.securityServicesListStatus ||
      "idle"
  );

  const bulkDeleteStatus = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.bulkDeleteStatus || "idle"
  );
  const bulkDeleteStatusMessage = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.bulkDeletedItems?.status?.message
  );

  const bulkDeleteError = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.bulkDeleteError?.error?.details || null
  );

  const createStatus = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.createStatus || "idle"
  );
  const createStatusMessage = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.createItems?.status?.message
  );
  const createError = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.createError?.error?.details || null
  );

  const editStatus = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.editStatus || "idle"
  );

  const editStatusMessage = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.editItems?.status?.message
  );
  const editError = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.editError?.error?.details || null
  );

  const deleteStatus = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.deleteStatus || "idle"
  );

  const deleteStatusMessage = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.deleteItems?.status?.message
  );
  const deleteError = useSelector(
    (state: RootState) =>
      state?.shareNetworkActionsReducer?.deleteError?.error?.details || null
  );

  const [alert, setAlert] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<
    "success" | "error" | "warning" | "info"
  >("info");

  // useEffect(() => {
  //     return (
  //         () => {
  //             dispatch(resetNetworkList());
  //             dispatch(resetSubnetsList());
  //             dispatch(resetPortsList());
  //         }
  //     )
  // }, []);

  const manilaPermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.manilaPermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'manila');
  const permissionList = manilaPermissionList ? manilaPermissionList : userPermissionData;


  const isDetailLink = permissionList?.allowed_rules_grouped?.share_network?.includes("detail");
  const isShareNetworkList = permissionList?.allowed_rules_grouped?.share_network?.includes("index");
  const isDeleteShareNetwork = permissionList?.allowed_rules_grouped?.share_network?.includes("delete");
  const isCreateShareNetwork = permissionList?.allowed_rules_grouped?.share_network?.includes("create");

  const isMainActionButton = permissionList?.allowed_rules_grouped?.share_network?.includes("update"); // permissionList?.allowed_rules_grouped?.share_network?.includes("create");


  const isMoreOptionsEnabled = isDeleteShareNetwork;
  const isSplitBtnEnable = isMainActionButton || isMoreOptionsEnabled

  useEffect(() => {
    dispatch(clearSelectedNetwork());
  }, [])
  const securityServicesOptions = useMemo(() => {
    if (!securityServicesList || securityServicesList.length === 0) {
      return [];
    }

    return securityServicesList.map((service: any) => ({
      id: service.security_service_id,
      label: service.name,
    }));
  }, [securityServicesList]);

  const requestParam = {
    refresh: false,
  };

  useEffect(() => {
    if (networkListStatus === "idle" && isShareNetworkList) {
      setLoadingOperation("Loading...");
      dispatch(fetchNetworkList(requestParam));
    } else if (networkListStatus === "succeeded") {
      setLoadingOperation("");
      const networkListData =
        networkList?.data?.length > 0
          ? networkList?.data?.map((list: any) => {
            return {
              id: list?.id,
              name: list?.name,
              subnets_associated: list?.subnets_associated,
            };
          })
          : [];
      setNetworkData(networkListData);
    } else if (networkListStatus === "failed") {
      setLoadingOperation("");
    }
  }, [networkListStatus]);

  useEffect(() => {
    if (shareNetworkDetail) {
      const core = shareNetworkDetail.core;
      const securityServices = shareNetworkDetail.security_services || [];

      if (core) {
        const securityServiceIds = securityServices.map((service: any) => {
          return service.id;
        });

        const matchingOptions = securityServiceIds.filter((id) =>
          securityServicesOptions.some((option) => option.id === id)
        );

        setOriginalSecurityServices(securityServiceIds);

        const formData = {
          id: core.id,
          name: core.name,
          description: core.description,
          neutron_net: core.neutron_net_id,
          neutron_subnet: core.neutron_subnet_id,
          securityServices: securityServiceIds,
        };
        setShareNetworkForm(formData);
      }
    }
  }, [shareNetworkDetail, securityServicesOptions]);

  useEffect(() => {
    if (
      isEditMode &&
      shareNetworkForm.securityServices.length > 0 &&
      securityServicesOptions.length > 0
    ) {
      const matchingOptions = shareNetworkForm.securityServices.filter((id) =>
        securityServicesOptions.some((option) => option.id === id)
      );

      if (matchingOptions.length === 0) {
      }
    }
  }, [securityServicesOptions, isEditMode]);

  const [deleteConfirmationDialog, setDeleteConfirmationDialog] =
    useState(false);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [value, setValue] = useState("");

  const [selectedShareNetworks, setSelectedShareNetworks] = useState<string[]>(
    []
  );
  const [openBulkDeleteConfirmation, setOpenBulkDeleteConfirmation] =
    useState(false);
  const [openFinalBulkDeleteConfirmation, setOpenFinalBulkDeleteConfirmation] =
    useState(false);
  const [hasBulkDeleteOperationStarted, setHasBulkDeleteOperationStarted] =
    useState(false);

  const neutronNetworkOptions = useMemo(() => {
    if (!networkData || networkData.length === 0) {
      return [];
    }

    return networkData.map((network: any) => ({
      value: network.id,
      label: network.name,
      subnets_associated: network.subnets_associated,
    }));
  }, [networkData]);

  const neutronSubnetOptions = useMemo(() => {
    if (!shareNetworkForm.neutron_net || !networkData.length) {
      return [];
    }

    const selectedNetwork = networkData.find(
      (network: any) => network.id === shareNetworkForm.neutron_net
    );

    if (!selectedNetwork || !selectedNetwork.subnets_associated) {
      return [];
    }

    const subnets = selectedNetwork.subnets_associated.split(",");
    return subnets.map((subnet: string, index: number) => {
      const trimmedSubnet = subnet.trim();
      const subnetParts = trimmedSubnet.split(" ");
      const subnetId = subnetParts[0];
      const subnetDisplay = trimmedSubnet;

      return {
        value: subnetId,
        label: subnetDisplay,
      };
    });
  }, [shareNetworkForm.neutron_net, networkData]);

  const handleShareNetworkAction = (actionId: string, network?: any) => {
    switch (actionId) {
      case "edit":
        const shareNetworkId = network?.id;
        setIsEditMode(true);
        setIsAccordionOpen(true);
        dispatch(fetchsecurityServicesList({ refresh: false }));
        dispatch(fetchShareNetworkById(shareNetworkId));
        break;
      case "delete":
        setSelectedShareNetwork(network);
        setDeleteConfirmationDialog(true);
        doRefresh()
        break;
      default:
    }
  };

  const getSecurityServicesChanges = () => {
    const currentServices = shareNetworkForm.securityServices;
    const originalServices = originalSecurityServices;

    const addServices = currentServices.filter(
      (serviceId) => !originalServices.includes(serviceId)
    );

    const removeServices = originalServices.filter(
      (serviceId) => !currentServices.includes(serviceId)
    );

    return { addServices, removeServices };
  };

  const resetForm = () => {
    setShareNetworkForm({
      id: "",
      name: "",
      description: "",
      neutron_net: "",
      neutron_subnet: "",
      securityServices: [],
    });
    setOriginalSecurityServices([]);
    setIsEditMode(false);
  };

  const handleFormChange = (field: string, value: string | string[]) => {
    if (field === "neutron_net") {
      setShareNetworkForm((prev) => ({
        ...prev,
        neutron_net: value as string,
        neutron_subnet: "",
      }));
    } else {
      setShareNetworkForm((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleFormSubmit = () => {
    if (isEditMode) {
      const { addServices, removeServices } = getSecurityServicesChanges();

      const EditShareNetworkObj = {
        name: shareNetworkForm?.name,
        description: shareNetworkForm?.description,
        share_network_id: shareNetworkForm?.id,
        add_security_service_ids: addServices,
        remove_security_service_ids: removeServices,
      };

      dispatch(EditShareNetwork(EditShareNetworkObj));
    } else {
      const CreateShareNetworkObj = {
        description: shareNetworkForm?.description,
        name: shareNetworkForm?.name,
        neutron_net_id: shareNetworkForm?.neutron_net,
        neutron_subnet_id: shareNetworkForm?.neutron_subnet,
      };
      dispatch(createShareNetwork(CreateShareNetworkObj));
    }
    setIsAccordionOpen(false);
    resetForm();
  };

  const handleFormCancel = () => {
    setIsAccordionOpen(false);
    resetForm();
  };

  const handleAccordionOpen = () => {
    if (!isAccordionOpen) {
      resetForm();
    }
    setIsAccordionOpen(!isAccordionOpen);
  };

  const getActionSelectType = (network: any) => [
    ...(isDeleteShareNetwork ? [{
      id: "delete",
      label: "Delete Share Network",
      isDisabled: false,
      itemListColor: "#d32f2f",
      icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
      onClick: () => handleShareNetworkAction("delete", network),
    },] : []),

  ];

  const formatShareNetworksData = useMemo(() => {
    if (!shareNetworksData || shareNetworksData.length === 0) return [];
    return shareNetworksData.map((network: any) => {
      const hasSegmentation =
        network?.segmentation_id && network.segmentation_id !== "-";
      const neutronNetValue =
        network?.neutron_net_name || network?.neutron_net || "";

      const networkId = network?.id || network?.share_network_id || "";
      const networkName = network?.name || "";

      const tooltipText = hasSegmentation
        ? "Share network is configured"
        : "Backend setup required";

      // Icon at the start of the Name cell (same arrangement as instance list),
      // with a tooltip shown on hover.
      const nameCell = (
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <ECPTooltip title={tooltipText} placement="top" arrow={true}>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {hasSegmentation ? (
                <ECPMuiIcon
                  iconName="Beenhere"
                  sx={{ color: "green", fontSize: "20px" }}
                />
              ) : (
                <ECPMuiIcon
                  iconName="Bookmark"
                  sx={{ color: "red", fontSize: "20px" }}
                />
              )}
            </span>
          </ECPTooltip>
          <ECPTypography
            variant="body2"
            sx={{
              cursor: isDetailLink ? "pointer" : "default",
              userSelect: "text",
              WebkitUserSelect: "text",
              MozUserSelect: "text",
              msUserSelect: "text",
            }}
            onClick={() => {
              // Don't navigate if the user is selecting text
              const selection = window.getSelection();
              if (selection && selection.toString().length > 0) {
                return;
              }
              isDetailLink &&
                navigate(
                  `/storage/alpha-file-storage/share-network/${networkId}`,
                  {
                    state: {
                      name: networkName,
                      networkData: {
                        id: networkId,
                        name: networkName,
                        description: network?.description || "N/A",
                        neutron_net: neutronNetValue,
                        neutron_subnet:
                          network?.neutron_subnet_name ||
                          network?.neutron_subnet ||
                          "",
                        ip_version: network?.ip_version
                          ? String(network.ip_version)
                          : "-",
                        network_type: network?.network_type || "",
                        segmentation_id: network?.segmentation_id || "",
                      },
                    },
                  }
                );
            }}
          >
            {networkName}
          </ECPTypography>
        </div>
      );

      return {
        id: networkId,
        share_network_id: network?.share_network_id || network?.id || "",
        name: nameCell,
        name_text: networkName, // plain string used for sort / filter / router state
        description: network?.description || "N/A",
        neutron_net: neutronNetValue,
        neutron_subnet:
          network?.neutron_subnet_name || network?.neutron_subnet || "",
        ip_version: network?.ip_version ? String(network.ip_version) : "-",
        network_type: network?.network_type || "",
        segmentation_id: network?.segmentation_id || "",
        created_timestamp: network?.created_at || "N/A",
        updated_timestamp: network?.updated_at || "N/A",
        project_id: network?.project_id || "N/A",
        status: network?.status || "Active",
        actionButton: (
          <ECPSplitButtonV2
            label="Edit Share Network"
            actions={getActionSelectType(network)}
            onMainBtnClick={() => handleShareNetworkAction("edit", network)}
            mainBtnDisabled={!isMainActionButton}
            moreActionDisabled={!isMoreOptionsEnabled}
            disabled={!isSplitBtnEnable}
          />
        ),
      };
    });
  }, [shareNetworksData, isDetailLink]);

  // Status icon column removed - the icon now lives inside the Name cell
  const columns = useMemo(
    () => [
      {
        id: "name",
        type: "text",
        disablePadding: true,
        label: Utils.translate("network.networkList.name") || "Name",
        isLink: isDetailLink,
        link: "/share/networks/overview",
      },
      {
        id: "neutron_net",
        type: "text",
        disablePadding: false,
        label: "Neutron Network",
      },
      {
        id: "neutron_subnet",
        type: "text",
        disablePadding: false,
        label: "Neutron Subnet",
      },
      {
        id: "ip_version",
        type: "text",
        disablePadding: false,
        label: "IP Version",
      },
      {
        id: "segmentation_id",
        type: "text",
        disablePadding: false,
        label: "Segmentation ID",
      },
      ...(isSplitBtnEnable ? [{
        id: "actionButton",
        label: "Action",
        type: "actionButton",
        isLink: false,
        disablePadding: true,
        textalign: "center",
      }] : []),
    ],
    []
  );

  // ECPTableSearch needs a plain-string name to search on
  const searchRows = useMemo(
    () => rows.map((r: any) => ({ ...r, name: r.name_text })),
    [rows]
  );

  const handleContinueDialog = () => {
    setDeleteConfirmationDialog(false);
    setDeleteDialog(true);
    setValue("");
  };

  const handleDeleteShareNetwork = () => {
    if (!selectedShareNetwork) return;
    const obj = {
      share_network_id: selectedShareNetwork?.id,
    };

    dispatch(deleteShareNetwork(obj));
    setDeleteConfirmationDialog(false);
    setDeleteDialog(false);
    setSelectedShareNetwork(null);
  };

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchShareNetworks());
    } else if (status === "succeeded" && formatShareNetworksData.length > 0) {
      const start = (pageNumber - 1) * rowsPerPage;
      const end = start + rowsPerPage;
      setAllTableData(formatShareNetworksData);
      updateRows(formatShareNetworksData.slice(start, end));
      setFilteredData(formatShareNetworksData);
    }
  }, [status, formatShareNetworksData, dispatch]);

  useEffect(() => {
    const start = (pageNumber - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    updateRows(allTableData.slice(start, end));
  }, [pageNumber, rowsPerPage, allTableData]);

  useEffect(() => {
    const filtered = applyClientSideFilters(allTableData, activeFilters);
    setFilteredData(filtered);
    const paginated = applyPagination(filtered, pageNumber, rowsPerPage);
    updateRows(paginated);
  }, [allTableData, activeFilters, pageNumber, rowsPerPage]);

  useEffect(() => {
    if (bulkDeleteStatus === "succeeded" && hasBulkDeleteOperationStarted) {
      // setAlertSeverity("success");
      // setAlert(true);
      setAlertMessage(
        bulkDeleteStatusMessage ??
        `${selectedShareNetworks.length} share network(s) deleted successfully`
      );
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetShareNetworkBulkDelete());
      }, 5000);
      setSelectedShareNetworks([]);
      setLoadingOperation("");
      setHasBulkDeleteOperationStarted(false);
      doRefresh();
    } else if (bulkDeleteStatus === "failed" && hasBulkDeleteOperationStarted) {
      setAlertSeverity("error");
      const errorMessage = bulkDeleteError || "Unknown error occurred";
      // setAlert(true);
      setAlertMessage(
        bulkDeleteError ?? `Failed to delete share networks: ${errorMessage}`
      );
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetShareNetworkBulkDelete());
      }, 5000);
      setLoadingOperation("");
      setHasBulkDeleteOperationStarted(false);
    }
  }, [
    bulkDeleteStatus,
    hasBulkDeleteOperationStarted,
    selectedShareNetworks.length,
  ]);

  useEffect(() => {
    if (createStatus === "succeeded") {
      setAlertSeverity("success");
      setAlert(true);
      setAlertMessage(
        createStatusMessage ?? `share network(s) created successfully`
      );
      setTimeout(() => {
        setAlert(false);
        dispatch(resetCreateShareNetwork());
      }, 5000);
      doRefresh();
    } else if (createStatus === "failed") {
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(createError ?? `Failed to create share network`);
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetCreateShareNetwork());
      }, 5000);
    }
  }, [createStatus, createError]);

  useEffect(() => {
    if (editStatus === "succeeded") {
      setAlertSeverity("success");
      setAlert(true);
      setAlertMessage(editStatusMessage ?? "Share network edited successfully");
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetEditShareNetwork());
      }, 5000);
      doRefresh();
    } else if (editStatus === "failed") {
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(editError ?? `Failed to edit share network`);
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetEditShareNetwork());
      }, 5000);
    }
  }, [editStatus, editError]);

  useEffect(() => {
    if (deleteStatus === "succeeded") {
      setAlertSeverity("success");
      setAlert(true);
      setAlertMessage(
        deleteStatusMessage ?? "Share network deleted successfully"
      );
      setTimeout(() => {
        setAlert(false);
        dispatch(resetDeleteShareNetwork());
      }, 5000);
      doRefresh();
    } else if (deleteStatus === "failed") {
      setAlertSeverity("error");
      setAlert(true);
      setAlertMessage(deleteError ?? `Failed to delete share network`);
      setTimeout(() => {
        // setAlert(false);
        dispatch(resetDeleteShareNetwork());
      }, 5000);
    }
  }, [deleteStatus, deleteError]);

  const doRefresh = () => {
    const requestParam = {
      refresh: true,
    };
    dispatch(fetchShareNetworks({ refresh: true }));
    setActiveFilters([]);
    setPageNumber(1);
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {
    if (columnInfo.id === "name") {
      navigate(`/storage/alpha-file-storage/share-network/${rowInfo.id}`, {
        state: {
          name: rowInfo.name_text,
          networkData: {
            id: rowInfo.id,
            name: rowInfo.name_text,
            description: rowInfo.description,
            neutron_net: rowInfo.neutron_net,
            neutron_subnet: rowInfo.neutron_subnet,
            ip_version: rowInfo.ip_version,
            network_type: rowInfo.network_type,
            segmentation_id: rowInfo.segmentation_id,
          },
        },
      });
    }
  };

  const handleSortingAndPagination = (
    orderBy: string,
    order: string,
    pageNumber: number,
    rowsPerPage: string
  ) => {
    setRowsPerPage(Number(rowsPerPage));
    setPageNumber(Number(pageNumber));
    if (orderBy || activeFilters.length > 0) {
      // name is JSX now, so sort on the plain-string copy
      const sortKey = orderBy === "name" ? "name_text" : orderBy;
      const sorted = sortTableData(allTableData, order, sortKey);
      const start = (pageNumber - 1) * Number(rowsPerPage);
      const end = start + Number(rowsPerPage);
      updateRows(sorted.slice(start, end));
      setAllTableData(sorted);
    }
  };

  const getSearchDetail = (data: any) => {
    if (!data || data.length === 0) {
      setActiveFilters([]);
      setPageNumber(1);
      return;
    }

    const newFilters = data.map((item: any) => ({
      id: Date.now() + Math.random(),
      // name is JSX now, so filter on the plain-string copy
      column: item.column === "name" ? "name_text" : item.column,
      value: item.value,
    }));

    setActiveFilters(newFilters);
    setPageNumber(1);
  };

  const totalItems =
    filteredData.length > 0 ? filteredData.length : allTableData.length;

  const handleClosedialog = () => {
    setDeleteConfirmationDialog(false);
    setDeleteDialog(false);
  };

  const handleBulkDelete = (selectedIds: readonly number[]) => {
    if (!selectedIds || selectedIds.length === 0) {
      return;
    }

    const selectedShareNetworkIds = selectedIds
      .map((id) => {
        const shareNetwork = formatShareNetworksData.find((sn) => sn.id === id);
        return shareNetwork?.id;
      })
      .filter(Boolean);

    setSelectedShareNetworks(selectedShareNetworkIds);
    setOpenBulkDeleteConfirmation(true);
  };

  const handleBulkDeleteConfirmation = () => {
    setOpenBulkDeleteConfirmation(false);
    setOpenFinalBulkDeleteConfirmation(true);
  };

  const handleFinalBulkDelete = () => {
    setHasBulkDeleteOperationStarted(true);
    setLoadingOperation("Working...");
    const payload = { shareNetworkIds: selectedShareNetworks };
    dispatch(deleteShareNetworkBulk(payload));
    setOpenFinalBulkDeleteConfirmation(false);
    setValue("");
  };

  const closeBulkDeleteDialogs = () => {
    setOpenBulkDeleteConfirmation(false);
    setOpenFinalBulkDeleteConfirmation(false);
    setValue("");
  };

  useEffect(() => {
    if (
      deleteStatus === "succeeded" ||
      bulkDeleteStatus === "succeeded" ||
      createStatus === "succeeded" ||
      editStatus === "succeeded"
    ) {
      const requestParam = {
        refresh: true,
      };
      dispatch(fetchShareNetworks(requestParam));
    }
  }, [deleteStatus, bulkDeleteStatus, createStatus, editStatus]);

  useLayoutEffect(() => {
    if (!pageInit) {
      setPageInit(true);
    }
  }, [pageInit]);

  if (status === "failed") {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        Error: {error || "Failed to load share networks"}
      </div>
    );
  }

  return (
    <>
      {status === "loading" ||
        shareNetworkDetailStatus === "loading" ||
        bulkDeleteStatus === "loading" ||
        createStatus === "loading" ||
        editStatus === "loading" ||
        deleteStatus === "loading" ? (
        <ECPGrid size={12}>
          <ECPBackdrop
            statusText={
              status === "loading"
                ? "Loading"
                : shareNetworkDetailStatus === "loading"
                  ? "Loading"
                  : bulkDeleteStatus === "loading"
                    ? "Working"
                    : createStatus === "loading"
                      ? "Working"
                      : editStatus === "loading"
                        ? "Working"
                        : deleteStatus === "loading"
                          ? "Working"
                          : "Loading"
            }
            open={
              status === "loading" ||
                shareNetworkDetailStatus === "loading" ||
                bulkDeleteStatus === "loading" ||
                createStatus === "loading" ||
                editStatus === "loading" ||
                deleteStatus === "loading"
                ? true
                : false
            }
          />
        </ECPGrid>
      ) : null}

      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/storage/alpha-file-storage/share-network"
          onNavigate={(path: any) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
      </ECPGrid>

      {alert && (
        <ECPGrid size={12}>
          <ECPAlert
            severity={alertSeverity}
            message={alertMessage}
          />
        </ECPGrid>
      )}

      <ECPGrid size={12}>
        {isCreateShareNetwork &&
          <ECPAccordian
            title={isEditMode ? `Edit Share Network` : "Create Share Network"}
            leftIcon={isEditMode ? "edit" : "add"}
            expanded={isAccordionOpen}
            handleExpand={handleAccordionOpen}
          >
            <ECPGrid container spacing={2}>
              <ECPGrid size={12}>
                <div>
                  <ECPGrid container spacing={3}>
                    <ECPGrid size={12}>
                      <ECPGrid container spacing={2} alignItems="center">
                        <ECPGrid size={8}>
                          {!isEditMode && (
                            <ECPAlert
                              severity="warning"
                              message="Backend setup required. Contact the platform team before using this share network. (DL team Details)"
                            />
                          )}
                        </ECPGrid>


                      </ECPGrid>
                    </ECPGrid>
                    <ECPGrid size={6}>
                      <ECPGrid container spacing={2}>
                        <ECPGrid size={12}>
                          <ECPTextField
                            className="formtextfield"
                            label="Name"
                            required
                            variant="outlined"
                            fullWidth
                            ishelpertext={true}
                            size="small"
                            value={shareNetworkForm.name}
                            onChange={(e: any) =>
                              handleFormChange("name", e.target.value)
                            }
                          />
                        </ECPGrid>
                        <ECPGrid size={12}>
                          {!isEditMode ? (
                            <ECPSelect
                              className="formtextfield"
                              label="Neutron Network"
                              options={neutronNetworkOptions}
                              value={shareNetworkForm.neutron_net}
                              onSelect={(value: any) =>
                                handleFormChange("neutron_net", value)
                              }
                            />
                          ) : (
                            <ECPTextField
                              className="formtextfield"
                              label="Neutron Network"
                              variant="outlined"
                              ishelpertext={false}
                              size="small"
                              fullWidth
                              disabled={true}
                              value={shareNetworkForm.neutron_net}
                            />
                          )}
                        </ECPGrid>
                        <ECPGrid size={12}>
                          {!isEditMode ? (
                            <ECPSelect
                              className="formtextfield"
                              label="Neutron Subnet"
                              options={neutronSubnetOptions}
                              value={shareNetworkForm.neutron_subnet}
                              onSelect={(value: any) =>
                                handleFormChange("neutron_subnet", value)
                              }
                            />
                          ) : (
                            <ECPTextField
                              className="formtextfield"
                              label="Neutron Subnet"
                              variant="outlined"
                              ishelpertext={false}
                              size="small"
                              fullWidth
                              disabled={true}
                              value={shareNetworkForm.neutron_subnet}
                            />
                          )}
                        </ECPGrid>
                      </ECPGrid>
                    </ECPGrid>
                    <ECPGrid size={6}>
                      <ECPTextField
                        className="formtextfield"
                        label="Description"
                        variant="outlined"
                        fullWidth
                        multiline
                        rows={5}
                        ishelpertext={false}
                        value={shareNetworkForm.description}
                        onChange={(e: any) =>
                          handleFormChange("description", e.target.value)
                        }
                      />
                    </ECPGrid>

                    {isEditMode && (
                      <ECPGrid size={12}>
                        <ECPTypography
                          variant="h6"
                          sx={{
                            color: "#000000",
                            fontSize: "1.25rem",
                            lineheight: "100%",
                            letterspacing: "0.15%",
                          }}
                        >
                          Security Services Within Share Network
                        </ECPTypography>
                        <Autocomplete
                          multiple
                          options={securityServicesOptions}
                          getOptionLabel={(option) => option.label}
                          value={securityServicesOptions.filter((option) =>
                            shareNetworkForm.securityServices.includes(option.id)
                          )}
                          onChange={(_, newValue) => {
                            const selectedValues = newValue?.map(
                              (item) => item.id
                            );
                            handleFormChange("securityServices", selectedValues);
                          }}
                          renderInput={(params) => (
                            <MuiTextField
                              {...params}
                              label="Add security services to share network."
                              fullWidth
                              variant="outlined"
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {false ? (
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
                                  minHeight: "56px",
                                  height: "auto",
                                  overflowY: "auto",
                                  alignItems: "flex-start",
                                  position: "static !important",
                                  padding: "8px 12px",
                                },
                                "& .MuiAutocomplete-tag": {
                                  margin: "2px",
                                },
                              }}
                            />
                          )}
                        />
                      </ECPGrid>
                    )}
                  </ECPGrid>
                </div>

                <ECPGrid
                  size={12}
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1,
                    marginTop: "32px"
                  }}
                >
                  <ECPButton
                    label={isEditMode ? "Update" : "Create"}
                    variant="contained"
                    onClick={handleFormSubmit}
                    sx={{
                      marginLeft: "10px", background: "rgb(0, 129, 167)", color: "#fff", width: "11.875rem", height: "2.625rem"
                    }}
                  />
                  <ECPButton
                    label="Cancel"
                    variant="outlined"
                    onClick={handleFormCancel}
                    sx={{
                      backgroundColor: 'white',
                      color: '#003560',
                      fontWeight: '500',
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      width: "11.875rem",
                      height: "2.625rem"
                    }}
                  />
                  <div style={{ display: "none" }}>
                    <ECPButton
                      variant="outlined"
                      label="HELP"
                      size="medium"
                      iconName="HelpOutline"
                      sx={{
                        width: "22%",
                      }}
                    />
                  </div>

                </ECPGrid>
              </ECPGrid>
            </ECPGrid>
          </ECPAccordian>
        }
      </ECPGrid>

      <ECPGrid size={12}>
        {isShareNetworkList &&
          <ECPTableSearch
            columns={columns.filter(
              (col) =>
                col.id !== "actionButton" &&
                col.id !== "select" &&
                col.type !== "actionButton"
            )}
            data={searchRows}
            label="Columns"
            allowEmpty={false}
            onFilter={getSearchDetail}
          />
        }
      </ECPGrid>

      <ECPDialog
        open={deleteConfirmationDialog}
        title="Delete Confirmation"
        className="ShareNetwork-dltcnfrm-dialog"
        body={
          <>
            <div className="ShareNetworklist-dltcnfrm-dialogbody">
              <ECPTypography className="dltcnfrm-dialog-typography">
                You are about to delete the <b>"{selectedShareNetwork?.name}"</b>.
              </ECPTypography>
              <ECPTypography className="dltcnfrm-dialog-typography">
                This action is permanent and cannot be undone.
              </ECPTypography>
              <ECPTypography className="dltcnfrm-dialog-typography">
                To confirm deletion, type{" "}
                <ECPTypography component="span" color="error">DELETE</ECPTypography>{" "}
                (case-sensitive) in the text box below.
              </ECPTypography>
            </div>
            <div className="dltcnfrm-dialog-textfieldbox">
              <ECPTextField
                className="dltcnfrm-dialog-textfield"
                variant="outlined"
                value={value}
                ishelpertext={false}
                onChange={(e: any) => setValue(e.target.value)}
                placeholder="Type DELETE to confirm"
                sx={{
                  margin: "0 !important",
                  "& .MuiTextField-root": {
                    margin: "0 !important",
                  },
                  "& .ECP-Textfield": {
                    margin: "0 !important",
                  },
                }}
              />
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              className="ShareNetwork-dltcnfrm-dialog-cancel-btn"
              onClick={handleClosedialog}
              label="CANCEL"
              variant="outlined"
               sx={{width:"auto"}}
            />

            <ECPButton
              label="CONTINUE"
              className="ShareNetwork-dltcnfrm-dialog-continue-btn"
              disabled={value !== "DELETE"}
              onClick={handleContinueDialog}
              sx={{
                 width:"auto",
                backgroundColor:
                  value !== "DELETE" ? "#f5f5f5" : "#0081A7 !important",
              }}
            />
          </>
        }
      />
      <ECPDialog
        open={deleteDialog}
        className="ShareNetwork-dlt-dialog"
        title="Final Delete Confirmation "
        body={
          <>
            <div className="ShareNetwork-dlt-dialogbody">
              <ECPTypography className="ShareNetwork-dlt-dialogbody-typography">
                Are you sure you want to permanently delete this item ?{" "}
              </ECPTypography>
              <ECPTypography className="ShareNetwork-dlt-dialogbody-typography">
                This action cannot be undone.
              </ECPTypography>
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={handleClosedialog}
              className="ShareNetwork-dlt-dialog-cancel-btn"
              label="CANCEL"
              variant="outlined"
              sx={{width:"auto"}}
            />

            <ECPButton
              label="DELETE"
              className="ShareNetwork-dlt-dialog-dlt-btn"
              onClick={handleDeleteShareNetwork}
               sx={{width:"auto"}}
            />
          </>
        }
      />

      <ECPGrid size={12}>
        <ECPBackdrop statusText="Loading..." open={status === "loading"} />
        {isShareNetworkList &&
          <ECPTable
            columns={columns}
            rows={rows}
            showDeleteButton={true}
            deleteButtonLabel="Delete Share Network"
            showRefreshButton={true}
            showMoreActionButton={false}
            showExpandableRow={false}
            doRefresh={doRefresh}
            doClickCellLink={doClickCellLink}
            doPaginationAndSorting={handleSortingAndPagination}
            pageNumber={pageNumber}
            perPage={rowsPerPage}
            totalItem={totalItems}
            pageSize={Utils?.constants?.pageSize || [10, 25, 50, 100]}
            showCheckBox={true}
            doDelete={handleBulkDelete}
          />
        }
      </ECPGrid>

      <ECPDialog
        open={openBulkDeleteConfirmation}
        title="Bulk Delete Confirmation"
        className="sharenetwork-bulk-delete-confirmation-dialog"
        body={
          <>
            <div className="sharenetwork-bulk-delete-dialog-content">
              <ECPTypography className="delete-dialog-text">
                This Action Will Permanently Delete The selected{" "}
                <strong> {selectedShareNetworks?.length} </strong>Share Networks
                and Action Cannot Be Undone
              </ECPTypography>
              <ECPTypography className="delete-dialog-text">
                To Confirm Please Type{" "}
                <strong style={{ color: "red" }}>DELETE</strong> In The Below
                Box..
              </ECPTypography>
            </div>
            <div className="delete-dialog-input">
              <ECPTextField
                className="dialog-text-field"
                variant="outlined"
                ishelpertext={false}
                value={value}
                onChange={(e: any) => setValue(e.target.value)}
                placeholder="DELETE"
              />
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={closeBulkDeleteDialogs}
              className="cancel-button"
              label="CANCEL"
              variant="outlined"
               sx={{width:"auto"}}
            />
            <ECPButton
              label="CONTINUE"
              className={`continue-button ${value !== "DELETE" ? "disabled" : "enabled"
                }`}
              disabled={value !== "DELETE"}
              onClick={handleBulkDeleteConfirmation}
               sx={{width:"auto"}}
            />
          </>
        }
      />
      <ECPDialog
        open={openFinalBulkDeleteConfirmation}
        className="Shrntwrk-final-delete-dialog"
        title="Final Bulk Delete Confirmation"
        body={
          <>
            <div className="final-delete-dialog-content">
              <ECPTypography className="delete-dialog-text">
                Are You Sure You Want To Permanently delete permanently delete{" "}
                <strong>{selectedShareNetworks.length}</strong> selected share
                network(s)
              </ECPTypography>
              <ECPTypography className="delete-dialog-text">
                Action Cannot Be Undone
              </ECPTypography>
            </div>
          </>
        }
        actions={
          <>
            <ECPButton
              onClick={closeBulkDeleteDialogs}
              className="final-cancel-button"
              label="CANCEL"
              variant="outlined"
               sx={{width:"auto"}}
            />
            <ECPButton
              label="DELETE"
              onClick={handleFinalBulkDelete}
              className="delete-button"
               sx={{width:"auto"}}
            />
          </>
        }
      />
    </>
  );
});

export default ShareNetworkList;