import React, { useEffect, useLayoutEffect, useState, useCallback, useRef, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./instance-list.scss";
import { store } from "ecp-store/store";
import {
  ECPTable,
  ECPTableSearch,
  ECPBackdrop,
  ECPBreadcrumb,
  ECPGrid,
  ECPDialog,
  ECPTextField,
  ECPButton,
  ECPDivider,
  ECPMiniDashboard,
  ECPSplitButtonV2,
  ECPMuiIcon,
  TypeDeleteModal,
  ConfirmDeleteModalModal,
  ConfirmActionModal,
  ECPAlert,
  ECPTooltip,
  ECPTypography,
  ECPBox,
  ECPDynamicTabs, ECPDynamicTab
} from "ecp-design-system";
import { fetchServerGroupList } from "../../../slices/server-group-list-slice";
import { setInstanceType } from "../../../slices/launch-instance-silce";
import ResizeInstanceDialog from "../resize-instance/resize-instance";
import type { DashboardItem, DashboardAction } from "ecp-design-system";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import {
  fetchComputeList,
  fetchBaremetalComputeList,
  // resetInstanceList,
} from "../../../slices/compute-list-slice";
import { fetchFlavorList } from '../../../slices/flavor-slice';
import { fetchComputeGraphSummary } from '../../../slices/compute-graph-summary-slice';
import {
  // fetchInstanceActionsMenu,
  executeInstanceAction,
  executeInstanceBulkAction,
  resetInstanceAction,
} from "../../../slices/instance-action-slice";
import { Utils, formatSubnets } from "ecp-utils-lib";
// import FlavorPopper from "./flavor";
import ManageInterface from "../modal/manage-interface/manage-interface";
import ManageVolume from "../modal/manage-volume/manage-volume";
import type { NetworkPaylod, PortPayload } from "../type/types";
import AssociateModal from "../associate-disssociate-modal/associate-ip-modal";
import { fetchFloatingIpsList } from "../../../slices/floating-ips-list-slice";
import DisassociateIpModal from "../associate-disssociate-modal/disassociate-ip-modal";
import { fetchOverviewDetailsList, resetOverviewDetail } from "../../../slices/overview-details-slice";
import { resetInterfaceDetail } from "../../../slices/interface-slice";
import { resetActionLogDetail } from "../../../slices/action-log-slice";
import { resetLogDetail } from "../../../slices/log-slice";
import { resetConsoleDetail } from "../../../slices/console-slice";
import { getActionsByStatus, getLabelById } from "../../../constants/ui-constant";
import { fetchImageList } from "../../../slices/image-list-slice";
import instaces from '../../../assets/images/instance-VM.svg'
import instaceswithGPU from '../../../assets/images/instance-with-GPU.svg'
import baremetal from '../../../assets/images/baremetal.svg'
import baremetalwithGPU from '../../../assets/images/baremetal-with-GPU.svg'
import DeleteLockInfo from "../modal/delete-lock-instance/delete-lock-info";

type TabKey = 'allInstances' | 'baremetal';

const ComputeList = React.memo(() => { // Changed from computeList to ComputeList
  const { state } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [pageInit, setPageInit] = useState(false);
  const [rows, updateRows] = useState<any[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [order, setOrder] = useState("desc");
  const [orderBy, setOrderBy] = useState<string>("");
  const [rowsPerPage, setRowsPerPage] = useState<any>(10);
  const [loadingOperation, setLoadingOperation] = useState<string>("");
  const [selectedRowIdData, setSelectedRowIdData] = useState<any>(null);
  const [selectedData, setSelectedData] = useState<any>(null);
  const [serverGroups, setServerGroups] = useState<any[]>([]);
  const [resizeInstanceModal, setResizeInstanceModal] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [masterFlavorOptions, setMasterFlavorOptions] = useState<any[]>([]);
  const [masterComputeSummary, setMasterComputeSummary] = useState<any>({
    instances: { used: 0, total: 0 },
    vcpus: { used: 0, total: 0 },
    ram: { used: 0, total: 0 }
  });
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [dialogType, setDialogType] = useState<string>("");
  const [deleteType, setDeleteType] = useState<string>("");

  const [searchData, setSearchData] = useState<string[]>([]);

  // Additional modal states for new confirmation dialogs
  const [shutOffModal, setShutOffModal] = useState<boolean>(false);
  const [softRebootModal, setSoftRebootModal] = useState<boolean>(false);

  // Bulk action modal states
  const [bulkStartModal, setBulkStartModal] = useState<boolean>(false);
  const [bulkShutOffModal, setBulkShutOffModal] = useState<boolean>(false);
  const [bulkSoftRebootModal, setBulkSoftRebootModal] = useState<boolean>(false);
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [buttonData, setButtonData] = useState<number[]>([]);

  const [associateIpModal, setAssociateIpModal] = useState<boolean>(false);
  const [disAssociateIpModal, setDisAssociateIpModal] = useState<boolean>(false);
  const [floatingIpOptions, setFloatingIpOptions] = useState<Array<{ label: string; value: string }>>([]);
  // Snapshot modal state
  const [createSnapshotModal, setCreateSnapshotModal] = useState<boolean>(false);
  const [snapshotData, setSnapshotData] = useState({
    snapshot_name: "",
    metadata: false
  });
  const [alert, setAlert] = useState<{ message: string; type: any }>({
    message: "",
    type: null,
  });
  const [deleteLockInfoModal, setDeleteLockInfoModal] = useState<boolean>(false);

  //permission-checklist
  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionList = computePermissionList ? computePermissionList : userPermissionData;

  const isInstanceList = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:index");
  const isLaunchInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:create");
  const isInstanceDetails = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:detail");
  const isCreateSnapshot = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:create_image");
  const isAssociateFloatingIp = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-floating-ips:add") || permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-floating-ips");
  const isAssociateFloatingIpList = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-floating-ips:list") || permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-floating-ips");
  const isDisassociateFloatingIp = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-floating-ips:remove") || permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-floating-ips");
  const isLockInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-lock-server:lock");
  const isUnlockInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-lock-server:unlock");
  const isStartInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:start");
  const isStopInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:stop");
  const isResizeInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:resize");
  const isConfirmResize = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:confirm_resize");
  const isRevertResize = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:revert_resize");
  const isRebootInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:reboot");
  const isDeleteInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:delete");
  const isManageInterfaceAttach = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-attach-interfaces:create");
  const isManageInterfaceDetach = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-attach-interfaces:delete");
  const isManageVolumeAttach = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-volumes-attachments:create");
  const isManageVolumeDetach = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-volumes-attachments:delete");
  const isConsoleTab = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-console-output");

  const isSplitBtnEnable = isCreateSnapshot || (isAssociateFloatingIp && isAssociateFloatingIpList) || isDisassociateFloatingIp || isLockInstance ||
    isUnlockInstance || isStartInstance || isStopInstance
    || isResizeInstance || isConfirmResize || isRevertResize ||
    isRebootInstance || isDeleteInstance || isManageInterfaceAttach || isManageInterfaceDetach ||
    isManageVolumeAttach || isManageVolumeDetach || isConsoleTab;

  const isMoreActionTableBtnDisable = (isAssociateFloatingIp && isAssociateFloatingIpList) || isDisassociateFloatingIp || isLockInstance ||
    isUnlockInstance || isStartInstance || isStopInstance
    || isResizeInstance || isConfirmResize || isRevertResize ||
    isRebootInstance || isDeleteInstance || isManageInterfaceAttach || isManageInterfaceDetach || isManageVolumeAttach ||
    isManageVolumeDetach || isConsoleTab;
  const isMoreAction = isStartInstance || isRebootInstance;
  const [pendingOpenResize, setPendingOpenResize] = useState<string | null>(null);

  // One interval per instanceId
  const overviewIntervalsRef = useRef<Map<string, number>>(new Map());
  // Track call count per instanceId
  const overviewCountsRef = useRef<Map<string, number>>(new Map());
  const lastOverviewStatusRef = useRef<Map<string, string>>(new Map());
  const lastOverviewItemRef = useRef<Map<string, any>>(new Map());
  const activeOverviewPollingRef = useRef<Set<string>>(new Set())
  type RootState = ReturnType<typeof store.getState>;

  const computeList = useSelector(
    (state: RootState) => state.computeListReducer.items
  );
  const status = useSelector(
    (state: RootState) => state.computeListReducer.status
  );
  const error = useSelector(
    (state: RootState) => state.computeListReducer.error
  );

  // Add baremetal selectors
  const baremetalList = useSelector(
    (state: RootState) => state.computeListReducer.baremetalItems
  );
  const baremetalStatus = useSelector(
    (state: RootState) => state.computeListReducer.baremetalStatus
  );
  const baremetalError = useSelector(
    (state: RootState) => state.computeListReducer.baremetalError
  );


  const [tab, setTab] = useState<TabKey>("allInstances");
  const [allInstancesState, setAllInstancesState] = useState({
    pageNumber: 1,
    rowsPerPage: 10,
    searchData: [] as string[],
    order: "desc",
    orderBy: "",
  });

  const [baremetalState, setBaremetalState] = useState({
    pageNumber: 1,
    rowsPerPage: 10,
    searchData: [] as string[],
    order: "desc",
    orderBy: "",
  });


  useEffect(() => {
    if (state?.successMessage) {
      showAlert(state.successMessage, "success");

      navigate(location.pathname, {
        replace: true,
        state: {},
      });
    }
  }, [state, navigate]);

  // Handlers
  const handleTabChange = (_: React.SyntheticEvent, value: TabKey) => {
    setTab(value);

    // Get the state for the new tab
    const newTabState = value === "allInstances" ? allInstancesState : baremetalState;

    // Update local state from tab-specific state
    setPageNumber(newTabState.pageNumber);
    setRowsPerPage(newTabState.rowsPerPage);
    setSearchData(newTabState.searchData);
    setOrder(newTabState.order);
    setOrderBy(newTabState.orderBy);

    const requestParam = {
      page: newTabState.pageNumber,
      per_page: newTabState.rowsPerPage,
      sort: `${newTabState.orderBy}:${newTabState.order}`,
      refresh: true,
    };
    if (value === "baremetal") dispatch(fetchBaremetalComputeList(requestParam));
    else dispatch(fetchComputeList(requestParam));
  };

  // Save state changes back to the current tab state
  useEffect(() => {
    if (tab === "allInstances") {
      setAllInstancesState({
        pageNumber,
        rowsPerPage,
        searchData,
        order,
        orderBy,
      });
    } else {
      setBaremetalState({
        pageNumber,
        rowsPerPage,
        searchData,
        order,
        orderBy,
      });
    }
  }, [tab, pageNumber, rowsPerPage, searchData, order, orderBy]);

  // Handlers
  // const handleTabChange = (_: React.SyntheticEvent, value: TabKey) => {
  //   setTab(value);
  //   const requestParam = {
  //     page: pageNumber,
  //     per_page: rowsPerPage,
  //     sort: `${orderBy}:${order}`,
  //     refresh: true,
  //   };
  //   if (value === "baremetal") dispatch(fetchBaremetalComputeList(requestParam));
  //   else dispatch(fetchComputeList(requestParam));
  // };
  // Filter rows based on tab - no longer needed since we fetch separately
  const filteredRows = rows;


  const computeMap = useMemo(() => {
    return new Map(
      computeList?.data?.map((i: any) => [i.instance_id, i]) ?? []
    );
  }, [computeList]);

  const updateRowFromOverview = useCallback(
    (instanceId: string, item: any) => {
      updateRows((prev: any[]) =>
        prev.map((row: any) => {
          if (row?.id !== instanceId) {
            return row;
          }
          const updatedRow = {
            ...row,
            status: (item?.status ?? row?.status)?.toUpperCase(),
            task: item?.task ?? row?.task,
            power_state: item?.power_state ?? row?.power_state,
            locked: item?.locked ?? row?.locked,
            lock_status: item?.locked === "Locked" ? "Locked" : "Unlocked",
          };
          const computeItem: any = computeMap.get(instanceId);
          const actionPayload = {
            ...(computeItem ?? {}), // safe spread
            status: (item?.status ?? computeItem?.status)?.toUpperCase(),
            // status: item?.status ?? computeItem?.status,
            task: item?.task ?? computeItem?.task,
            power_state: item?.power_state ?? computeItem?.power_state,
            locked: item?.locked ?? computeItem?.locked,
          };

          // const isBaremetal = actionPayload?.instance_name?.toLowerCase().includes("-baremetal");
          const isBaremetal = actionPayload?.metadata?.['instance-type'] === 'baremetal' || actionPayload?.metadata?.instance_type === 'baremetal' ? true : actionPayload?.tags?.length ? true : false;

          return {
            ...updatedRow,
            actionButton: isBaremetal ? (
              <ECPSplitButtonV2
                label={actionPayload?.locked === "Locked" ? "Unlock Baremetal" : "Lock Baremetal"}
                onMainBtnClick={() => {
                  doRowAction(actionPayload, actionPayload?.locked === "Locked" ? { id: "unlock_instance", label: "Unlock Baremetal" } : { id: "lock_instance", label: "Lock Baremetal" });
                }}
                onSecondBtnClick={() => {
                  // Refresh floating IPs list when dropdown is clicked to get latest association status
                  dispatch(fetchFloatingIpsList({ refresh: true }));
                }}
                mainBtnDisabled={!isLockInstance || !isUnlockInstance}
                actions={getActionSelectType(actionPayload)}
                startIcon
                moreActionDisabled={getActionSelectType(actionPayload).length === 0}
              />
            ) : (
              <ECPSplitButtonV2
                label={actionPayload?.status === 'VERIFY_RESIZE' ? "CONFIRM RESIZE" : "CREATE SNAPSHOT"}
                onMainBtnClick={() => {
                  actionPayload?.status === 'VERIFY_RESIZE' ? doRowAction(actionPayload, { id: "confirm_resize", label: "Confirm Resize" }) :
                    doRowAction(actionPayload, { id: "create_snapshot", label: "Snapshot" });
                }}
                // label="CREATE SNAPSHOT"
                // onMainBtnClick={() => {
                //   doRowAction(actionPayload, {
                //     id: "create_snapshot",
                //     label: "Snapshot",
                //   });
                // }}
                onSecondBtnClick={() => {
                  // Refresh floating IPs list when dropdown is clicked to get latest association status
                  dispatch(fetchFloatingIpsList({ refresh: true }));
                }}
                actions={getActionSelectType(actionPayload)}
                startIcon
                mainBtnDisabled={!isCreateSnapshot}
                moreActionDisabled={!isMoreActionTableBtnDisable}
                disabled={!isSplitBtnEnable}
              />
            ),
          };
        })
      );
    },
    [
      computeList,
      dispatch,
      computeMap
    ]
  );

  const stopOverviewPolling = (instanceId: string) => {
    const existing = overviewIntervalsRef.current.get(instanceId);
    if (existing) {
      clearInterval(existing);
      overviewIntervalsRef.current.delete(instanceId);
    }
    overviewCountsRef.current.delete(instanceId);
    lastOverviewStatusRef.current.delete(instanceId);
    lastOverviewItemRef.current.delete(instanceId);
    activeOverviewPollingRef.current.delete(instanceId);

  };


  const startOverviewPolling = (instanceId: string) => {
    //  Prevent duplicate polling
    if (activeOverviewPollingRef.current.has(instanceId)) {
      return;
    }
    //  Clear old data/timer FIRST
    stopOverviewPolling(instanceId);
    //  THEN mark as active
    activeOverviewPollingRef.current.add(instanceId);
    // Reset count
    overviewCountsRef.current.set(instanceId, 0);
    // Helper to run one fetch + decide whether to stop
    const callOnce = async (): Promise<boolean> => {
      try {
        const res: any = await dispatch(
          fetchOverviewDetailsList({ instanceId })
        ).unwrap();
        // Get the first item (your API shape)
        const item = res?.data?.[0];
        // Keep the last full item so we can update the table on stop (count-cap case)
        lastOverviewItemRef.current.set(instanceId, item);
        // Update the row on every tick to reflect current task/progress
        if (item) {
          updateRowFromOverview(instanceId, item);
        }

        // if (item?.status === 'Verify_resize') doRefresh();
        // ==== STOP condition (task === "None") ====
        // Normalize task string safely: treat "None" (any case) as final
        const taskStr = typeof item?.task === "string" ? item.task.trim() : "";
        const isTaskNone = taskStr.toUpperCase() === "NONE";
        if (isTaskNone) {
          // final update (already done above), now stop
          stopOverviewPolling(instanceId);
          return true; // indicate we stopped
        }
        // If you also want to remember the last status (not required now):
        const statusStr: string | undefined = item?.status;
        if (typeof statusStr === "string") {
          lastOverviewStatusRef.current.set(instanceId, statusStr);
        }
      } catch (e) {
        // If you prefer to stop on error, uncomment next two lines:
        // stopOverviewPolling(instanceId);
        // return true;
      }
      return false; // keep polling
    };
    // Fire immediately first
    (async () => {
      const stopped = await callOnce();
      if (stopped) return;
      // We've done 1 call now
      overviewCountsRef.current.set(instanceId, 1);
      // Then create interval for subsequent calls
      const intervalId = window.setInterval(async () => {
        const currentCount = overviewCountsRef.current.get(instanceId) ?? 0;
        // SAFETY CAP: stop after 10 total calls
        if (currentCount >= 10) {
          // When stopping due to count, push the last known item onto the table
          const lastItem = lastOverviewItemRef.current.get(instanceId);
          if (lastItem) {
            updateRowFromOverview(instanceId, lastItem);
          }
          stopOverviewPolling(instanceId);
          return;
        }
        const stoppedNow = await callOnce();
        if (stoppedNow) return;
        overviewCountsRef.current.set(instanceId, currentCount + 1);
      }, 15000);
      overviewIntervalsRef.current.set(instanceId, intervalId);
    })();
  };


  // Helper function to check if instance is associated with floating IP by server_id
  const checkFloatingIpAssociation = (instanceId: string): boolean => {
    if (!floatingIpsList || !instanceId) return false;

    // Check if any floating IP has this instance's ID as server_id
    return floatingIpsList.some((floatingIp: any) => {
      return floatingIp.server_id === instanceId;
    });
  };

  // Helper function to get matching floating IPs for an instance's IP addresses
  const getMatchingFloatingIps = (instanceIpAddress: string) => {
    if (!floatingIpsList || !instanceIpAddress) return [];

    // Extract ALL IP addresses from instance string (handles complex formats with multiple IPs)
    const allIpMatches = instanceIpAddress.match(/\d+\.\d+\.\d+\.\d+/g);
    const instanceIps: string[] = allIpMatches || [];

    // Find floating IPs that match any of the instance IPs
    const matchingFloatingIps = floatingIpsList.filter((floatingIp: any) => {
      if (!floatingIp.mapped_fixed_ip_address) return false;

      // Extract IP from mapped_fixed_ip_address (format like "DAR-VM1 10.10.10.3")
      const mappedIpMatch = floatingIp.mapped_fixed_ip_address.match(/(\d+\.\d+\.\d+\.\d+)/);
      const mappedIp = mappedIpMatch ? mappedIpMatch[1] : null;

      return mappedIp && instanceIps.includes(mappedIp);
    });

    // Format for ECPSelect options
    return matchingFloatingIps.map((floatingIp: any) => ({
      label: floatingIp.address,
      value: floatingIp.address
    }));
  };



  const {
    executeStatus,
    executeError,
    executeItem,
    bulkExecuteStatus,
    bulkExecuteError,
    bulkExecuteItem,
  } = useSelector(
    (state: RootState) => state.instanceActionReducer
  );

  const serverGroupList = useSelector(
    (state: RootState) => state.computeServerGroupListReducer?.items
  );

  const floatingIpsList = useSelector(
    (state: RootState) =>
      state.floatingIpsListReducer.items.floatingIPList?.data
  );

  const overviewDetails = useSelector((state: RootState) => state.computeOverviewDetialsReducer.items?.data || []);
  const overviewStatus = useSelector(
    (state: RootState) => state?.computeOverviewDetialsReducer?.status
  );

  useEffect(() => {
    dispatch(resetOverviewDetail())
    dispatch(resetInterfaceDetail())
    dispatch(resetActionLogDetail())
    dispatch(resetLogDetail())
    dispatch(resetConsoleDetail())
    return () => {
      // Stop all active polls
      for (const [, intervalId] of overviewIntervalsRef.current.entries()) {
        clearInterval(intervalId);
      }
      overviewIntervalsRef.current.clear();
      overviewCountsRef.current.clear();
      activeOverviewPollingRef.current.clear();
    };
  }, []);

  const doRefreshDetails = (instanceId: string) => {
    // Starts polling for this instanceId:
    //  - immediate call
    //  - every 10s
    //  - stops on terminal/paused statuses or after 10 total calls
    startOverviewPolling(instanceId);
  };


  const requestParam = {
    page: pageNumber,
    per_page: rowsPerPage,
    sort: `${orderBy}:${order}`,
    refresh: true,
  };

  const flavorList = useSelector((state: RootState) => state?.flavorReducer?.items);
  const flavorListStatus = useSelector((state: RootState) => state?.flavorReducer?.status);
  const computeGraphSummary = useSelector((state: RootState) => state?.computeGraphSummaryReducer?.items?.data);
  const computeGraphSummaryStatus = useSelector((state: RootState) => state?.computeGraphSummaryReducer?.status);

  useEffect(() => {
    const items = flavorList?.data || flavorList || [];
    if (items) {
      setMasterFlavorOptions(items || []);
    }
  }, [flavorList]);

  useEffect(() => {
    const items = computeGraphSummary || [];
    if (items && Array.isArray(items) && items.length > 0) {
      // Helper function to parse numeric values (handles both integers and decimals)
      const parseNumericValue = (value: string) => {
        if (!value) return 0;
        const cleanValue = value.split(' ')[0]; // Remove units like "GB", "MB", etc.
        const parsed = parseFloat(cleanValue);
        return isNaN(parsed) ? 0 : parsed;
      };

      const projectLimits = {
        instances: {
          used: parseNumericValue(items[0]?.used) || 0,
          total: parseNumericValue(items[0]?.total) || 0,
        },
        vcpus: {
          used: parseNumericValue(items[1]?.used) || 0,
          total: parseNumericValue(items[1]?.total) || 0,
        },
        ram: {
          used: parseNumericValue(items[2]?.used) || 0,
          total: parseNumericValue(items[2]?.total) || 0,
        },
      };
      setMasterComputeSummary(projectLimits);
    }
  }, [computeGraphSummary]);

  useEffect(() => {
    if (floatingIpsList && floatingIpsList?.length > 0)
      return;
    dispatch(fetchFloatingIpsList({ refresh: false }));
  }, [dispatch]);

  useEffect(() => {
    if (serverGroupList && serverGroupList?.length > 0)
      return;
    dispatch(fetchServerGroupList(requestParam));
  }, [dispatch, pageNumber, rowsPerPage, orderBy, order]);

  useEffect(() => {
    const groups =
      serverGroupList?.map((group: any) => ({
        label: group.name,
        value: group.id,
      })) || [];

    setServerGroups([
      ...groups,
      { label: "No Group", value: "" },
    ]);

  }, [serverGroupList]);

  useEffect(() => {
    if (state?.selectedTab) {
      setTab(state.selectedTab as TabKey);

      // Clear the state after using it
      navigate(location?.pathname, {
        replace: true,
        state: {},
      });
    }
  }, [state?.selectedTab, navigate, location?.pathname]);

  const handleDialogeModalClose = () => {
    setAssociateIpModal(false);
  }
  const handleDialogeModalCloseDis = () => {
    setDisAssociateIpModal(false);
    setFloatingIpOptions([]);
  }

  const columns: any[] = [
    // {
    //   id: 'svgimg',
    //   disablePadding: true,
    // },
    {
      id: "instance_name",
      type: "text",
      disablePadding: true,
      label: Utils.translate("compute.instanceList.instanceName"),
      isLink: isInstanceDetails,
      ...(isInstanceDetails && { link: "/compute/instance/overview" }),
    },
    // {
    //   id: "image_name",
    //   type: "text",
    //   disablePadding: false,
    //   label: Utils.translate("compute.instanceList.imageName"),
    // },
    {
      id: "ip_address",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.instanceList.ipAddress"),
    },
    // {
    //   id: "flavor",
    //   type: "text",
    //   disablePadding: false,
    //   label: Utils.translate("compute.instanceList.flavor"),
    //   isLink: false,
    // },
    {
      id: "key_pair",
      type: "text",
      disablePadding: true,
      label: Utils.translate("compute.instanceList.keyPair"),
      isLink: false,
    },
    {
      id: "status",
      type: "text",
      disablePadding: false,
      label: Utils.translate("common.status"),
    },
    {
      id: "lock_status",
      type: "text",
      disablePadding: false,
      label: "",
    },
    {
      id: "availability_zone",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.instanceList.availableZone"),
    },
    {
      id: "task",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.instanceList.task"),
    },
    {
      id: "power_state",
      type: "text",
      disablePadding: false,
      label: Utils.translate("compute.instanceList.powerState"),
    },
    {
      id: "age",
      type: "text",
      disablePadding: false,
      label: Utils.translate("common.age"),
    },
    ...(isSplitBtnEnable ? [{
      id: "actionButton",
      label: "Action",
      type: "actionButton",
      isLink: false,
      disablePadding: true,
      textalign: "center",
    }] : []),
  ];


  const getActionSelectType = (rowData: any) => {
    // Check if instance is baremetal
    // const isBaremetal = rowData?.instance_name?.toLowerCase().includes("-baremetal");
    const isBaremetal = rowData?.metadata?.['instance-type'] === 'baremetal' || rowData?.metadata?.instance_type === 'baremetal' ? true : rowData?.tags?.length ? true : false;
    // Check if instance is associated with floating IP by instance_id
    const isFloatingIpAssociated = checkFloatingIpAssociation(rowData?.instance_id);

    // Get filtered actions based on status, lock status, and floating IP association
    const customActions = getActionsByStatus(
      (rowData?.status).toUpperCase(),
      rowData?.locked || rowData?.lock_status,
      isFloatingIpAssociated
    );

    const isInterfaceId = (id?: string) =>
      id === "attach_interface" || id === "detach_interface";

    const isVolumeId = (id?: string) =>
      id === "attach_volume" || id === "detach_volume";

    const isRedAction = (id?: string) =>
      id === "resize_instance" || id === "soft_reboot" || id === "stop_instance";

    const vmIncludeActions: Record<string, boolean> = {
      "associate_floating_ip": isAssociateFloatingIp && isAssociateFloatingIpList,
      "disassociate_floating_ip": isDisassociateFloatingIp,
      "attach_interface": isManageInterfaceAttach,
      "detach_interface": isManageInterfaceDetach,
      "attach_volume": isManageVolumeAttach,
      "detach_volume": isManageVolumeDetach,
      "console": isConsoleTab,
      // "view_log": isConsoleTab,
      "resize_instance": isResizeInstance,
      "revert_resize": isRevertResize,
      "confirm_resize": isConfirmResize,
      "lock_instance": isLockInstance,
      "unlock_instance": isUnlockInstance,
      "soft_reboot": isRebootInstance,
      "stop_instance": isStopInstance,
      "delete_instance": isDeleteInstance,
      "start_instance": isStartInstance,
    }

    // Baremetal instances have limited actions
    const baremetalIncludeActions: Record<string, boolean> = {
      "attach_interface": isManageInterfaceAttach,
      "detach_interface": isManageInterfaceDetach,
      // "edit_instance",
      // "console": isConsoleTab,
      // "view_log": isConsoleTab,
      //"lock_instance",
      //"unlock_instance",
      "soft_reboot": isRebootInstance,
      "stop_instance": isStopInstance,
      "delete_instance": isDeleteInstance,
    }


    // Select appropriate action list based on instance type
    const includeActions = isBaremetal ? baremetalIncludeActions : vmIncludeActions;

    function buildActionsPreservingOrder(instanceActions: any[], rowData: any) {
      // First, keep only the actions you care about, preserving original order
      const filtered = instanceActions.filter(
        (item: any) => includeActions?.[item]
      );

      // Pre-check presence for merged groups
      const hasAttachInterface = filtered.some((a: any) => a === "attach_interface");
      const hasDetachInterface = filtered.some((a: any) => a === "detach_interface");
      const hasAttachVolume = filtered.some((a: any) => a === "attach_volume");
      const hasDetachVolume = filtered.some((a: any) => a === "detach_volume");

      const mergedInterfaceId =
        hasAttachInterface && hasDetachInterface
          ? "both_interface"
          : hasAttachInterface
            ? "attach_interface"
            : hasDetachInterface
              ? "detach_interface"
              : null;

      const mergedVolumeId =
        hasAttachVolume && hasDetachVolume
          ? "both_volume"
          : hasAttachVolume
            ? "attach_volume"
            : hasDetachVolume
              ? "detach_volume"
              : null;

      let insertedInterface = false;
      let insertedVolume = false;

      const out: any[] = [];

      for (const item of filtered) {
        const id = item;

        // Handle interface group at the first encounter
        if (isInterfaceId(id)) {
          if (!insertedInterface && mergedInterfaceId) {
            out.push({
              id: mergedInterfaceId,
              label: "Manage Interface",
              enabled: true,
              onClick: () => {
                doRowAction(rowData, { id: mergedInterfaceId, label: "Manage Interface" });
              },
            });
            insertedInterface = true;
          }
          // Skip raw attach/detach items
          continue;
        }

        // Handle volume group at the first encounter
        if (isVolumeId(id)) {
          if (!insertedVolume && mergedVolumeId) {
            out.push({
              id: mergedVolumeId,
              label: "Manage Volume",
              enabled: true,
              onClick: () => {
                doRowAction(rowData, { id: mergedVolumeId, label: "Manage Volume" });
              },
            });
            insertedVolume = true;
          }
          // Skip raw attach/detach items
          continue;
        }

        const label = getLabelById(item, isBaremetal);
        // Normal (non-merged) items keep your existing logic
        out.push({
          id,
          label: label,
          enabled: true,
          // NEW: color these actions red in the list
          ...(isRedAction(id) && { itemListColor: "#d32f2f" }),
          ...(id === "delete_instance" && {
            icon: <ECPMuiIcon iconName="Delete" sx={{ color: "#d32f2f" }} />,
            itemListColor: "#d32f2f",
          }),
          onClick: () => {
            doRowAction(rowData, { id, label: label });
          },
        });
      }

      return out;
    }

    const instanceActionsArray = buildActionsPreservingOrder(customActions, rowData);
    return instanceActionsArray;
  };

  const loadingStatus =
    status === "loading" ||
    executeStatus === "loading" ||
    bulkExecuteStatus === "loading" ||
    (overviewStatus === "loading" && pendingOpenResize) ||
    loadingOperation !== "";

  const showAlert = useCallback(
    (message: string | any, type: any) => {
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

  // useEffect(() => {
  //   let timer: NodeJS.Timeout;

  //   if (!loadingStatus && alert.message) {
  //     if (alert.type === "success") {
  //       timer = setTimeout(() => {
  //         setAlert({ message: "", type: null });
  //       }, 5000);
  //     }
  //     else if (alert.type === "error") {
  //       timer = setTimeout(() => {
  //         setAlert({ message: "", type: null });
  //       }, 30000);
  //     }
  //   }

  //   return () => {
  //     if (timer) {
  //       clearTimeout(timer);
  //     }
  //   };
  // }, [loadingStatus, alert.message]);

  useEffect(() => {
    if (executeStatus === "succeeded") {
      setLoadingOperation("");
      const matchedItem = computeList?.data?.find(
        (item: { instance_id: any; }) => item.instance_id === executeItem?.data[0]?.instance_id
      );

      const instanceName = matchedItem?.instance_name || matchedItem?.name || executeItem?.data[0]?.instance_id || "Instance";
      const succmessage = `${instanceName}: ${executeItem?.status?.message}`;
      showAlert(succmessage, "success");
      dispatch(resetInstanceAction());
      doRefreshDetails(executeItem?.data[0]?.instance_id);
    } else if (executeStatus === "failed") {
      setLoadingOperation("");
      let errorMessage = "Action failed";

      if (executeError) {
        if (typeof executeError === 'string') {
          errorMessage = executeError;
        } else if (executeError.details) {
          errorMessage = executeError.details;
        } else if (executeError.message) {
          errorMessage = executeError.message;
        } else if (executeError.error) {
          errorMessage = executeError.error;
        } else {
          // Try to stringify if it's an object
          errorMessage = JSON.stringify(executeError);
        }
      }
      showAlert(errorMessage, "error");
      dispatch(resetInstanceAction());
    }
  }, [executeStatus, executeError]);

  // Handle bulk execute state changes
  useEffect(() => {
    if (bulkExecuteStatus === "succeeded") {
      setLoadingOperation("");
      const successMessage = bulkExecuteItem?.status?.message || "Bulk action completed successfully";
      showAlert(successMessage, "success");
      dispatch(resetInstanceAction());
      doRefresh();
    } else if (bulkExecuteStatus === "failed") {
      setLoadingOperation("");
      let errorMessage = "Bulk action failed";
      if (bulkExecuteError) {
        if (typeof bulkExecuteError?.error?.details === "string") {
          errorMessage = bulkExecuteError?.error?.details ||
            bulkExecuteError?.status?.message;;
        } else {
          errorMessage = 'Bulk action failed';
        }
      }
      showAlert(errorMessage, "error");
      dispatch(resetInstanceAction());
    }
  }, [bulkExecuteStatus, bulkExecuteError]);

  useEffect(() => {
    if (status === "idle" && tab === "allInstances" && isInstanceList) {
      setLoadingOperation("Loading...");
      dispatch(fetchComputeList(requestParam));
    } else if (baremetalStatus === "idle" && tab === "baremetal") {
      setLoadingOperation("Loading...");
      dispatch(fetchBaremetalComputeList(requestParam));
    }
  }, [status, baremetalStatus, tab])



  useEffect(() => {
    if (tab === "allInstances" && status === "succeeded") {
      setLoadingOperation(""); // Clear loading operation
      const tempComputes = computeList?.data?.map((comp: any) => {
        const ipAddress = formatSubnets(comp?.ip_address);
        // Determine instance type and GPU from metadata response
        const metadata = comp?.metadata || {};
        const instanceTypeMetadata = metadata['instance-type']?.toLowerCase?.();
        const gpuMetadata = metadata['Resources-GPU']?.toLowerCase?.();

        const isBaremetal = instanceTypeMetadata === 'baremetal';
        const hasGpu = gpuMetadata === 'yes';
        let selectedImage: string;
        let tooltipText: string;

        if (isBaremetal) {
          selectedImage = hasGpu ? baremetalwithGPU : baremetal;
          tooltipText = hasGpu ? "Baremetal with GPU" : "Baremetal";
        } else {
          selectedImage = hasGpu ? instaceswithGPU : instaces;
          tooltipText = hasGpu ? "Virtual Machine with GPU" : "Virtual Machine";
        }

        return {
          id: comp?.instance_id,
          instance_name: (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ECPTooltip
                title={tooltipText}
                placement="top"
                arrow={true}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={selectedImage} style={{
                    width: '24px',
                    height: '24px'
                  }} />
                </span>
              </ECPTooltip>
              <ECPTypography
                variant="body2"
                sx={{
                  cursor: isInstanceDetails ? "pointer" : "default",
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
                  // Navigate to instance overview
                  isInstanceDetails && navigate(`/compute/instance/overview/${comp?.instance_id}`, {
                    state: { instanceName: comp?.instance_name },
                  });
                }}
              >
                {comp?.instance_name}
              </ECPTypography>
            </div>
          ),
          // image_name: comp?.image_name,
          ip_address: (
            <>
              {ipAddress.map((item, index) => {
                if (item.subnetValue === "-") {
                  return (
                    <ECPTypography key={index} variant="body2" component="div">
                      -
                    </ECPTypography>
                  );
                }

                return (
                  <ECPTypography key={index} variant="body2" component="div">
                    {item.networkName && (
                      <ECPTypography component="span" fontWeight={600}>
                        {item.networkName}
                      </ECPTypography>
                    )}
                    {item.networkName ? ` ${item.subnetValue}` : item.subnetValue}
                  </ECPTypography>
                );
              })}
            </>
          ),
          // flavor: (
          //   <ECPTooltip
          //     title={<FlavorPopper details={comp?.specs} />}
          //     placement="right"
          //     arrow={true}
          //     className="flavor-tooltip-wrap"
          //   >
          //     <ECPTypography
          //       variant="caption"
          //       className="flavor-name-style"
          //       sx={{ fontSize: "14px" }}
          //     >
          //       {comp?.specs?.flavor_name}
          //     </ECPTypography>
          //   </ECPTooltip>
          // ),
          // flavor_id: comp?.specs?.flavor_id,
          key_pair: comp?.key_pair,
          status: comp?.status,
          locked: comp?.locked,
          lock_status: comp?.locked === "Locked" ? "Locked" : "Unlocked",
          availability_zone: comp?.availability_zone,
          task: comp?.task,
          power_state: comp?.power_state,
          age: comp?.age,
          vcpus: comp?.specs?.vcpus,
          ram: comp?.specs?.ram,
          disk: comp?.specs?.disk,
          actionButton: isBaremetal ? (
            <ECPSplitButtonV2
              label={comp?.locked === "Locked" ? "Unlock Baremetal" : "Lock Baremetal"}
              onMainBtnClick={() => {
                doRowAction(comp, comp?.locked === "Locked" ? { id: "unlock_instance", label: "Unlock Baremetal" } : { id: "lock_instance", label: "Lock Baremetal" });
              }}
              onSecondBtnClick={() => {
                // Refresh floating IPs list when dropdown is clicked to get latest association status
                dispatch(fetchFloatingIpsList({ refresh: true }));
              }}
              mainBtnDisabled={!isLockInstance || !isUnlockInstance}
              actions={getActionSelectType(comp)}
              startIcon
              moreActionDisabled={getActionSelectType(comp).length === 0}
            />
          ) : (
            <ECPSplitButtonV2
              label={comp?.status === 'VERIFY_RESIZE' ? "CONFIRM RESIZE" : "CREATE SNAPSHOT"}
              onMainBtnClick={() => {
                comp?.status === 'VERIFY_RESIZE' ? doRowAction(comp, { id: "confirm_resize", label: "Confirm Resize" }) :
                  doRowAction(comp, { id: "create_snapshot", label: "Snapshot" });
              }}
              // label="CREATE SNAPSHOT"
              // onMainBtnClick={() => {
              //   doRowAction(comp, { id: "create_snapshot", label: "Snapshot" });
              // }}
              onSecondBtnClick={() => {
                // Refresh floating IPs list when dropdown is clicked to get latest association status
                dispatch(fetchFloatingIpsList({ refresh: true }));
              }}
              actions={getActionSelectType(comp)}
              startIcon
              mainBtnDisabled={!isCreateSnapshot}
              moreActionDisabled={!isMoreActionTableBtnDisable}
              disabled={!isSplitBtnEnable}
            />
          ),
        };
      });
      updateRows(tempComputes);
    } else if (tab === "baremetal" && baremetalStatus === "succeeded") {
      setLoadingOperation(""); // Clear loading operation
      // const filteredBaremetalList = baremetalList?.data?.filter((comp: any) =>
      //   comp?.instance_name?.toLowerCase().includes("-baremetal")
      // ) || [];

      const filteredBaremetalList = baremetalList?.data || [];

      const tempComputes = filteredBaremetalList.map((comp: any) => {
        const ipAddress = formatSubnets(comp?.ip_address);
        // Determine GPU from metadata response
        const metadata = comp?.metadata || {};
        const gpuMetadata = metadata['Resources-GPU']?.toLowerCase?.();
        const hasGpu = gpuMetadata === 'yes';
        const selectedImage = hasGpu ? baremetalwithGPU : baremetal;
        const tooltipText = hasGpu ? "Baremetal with GPU" : "Baremetal";


        return {
          id: comp?.instance_id,
          instance_name: (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ECPTooltip
                title={tooltipText}
                placement="top"
                arrow={true}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src={selectedImage} style={{
                    width: '24px',
                    height: '24px'
                  }} />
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
                  // Navigate to instance overview
                  navigate(`/compute/instance/overview/${comp?.instance_id}`, {
                    state: { instanceName: comp?.instance_name },
                  });
                }}
              >
                {comp?.instance_name}
              </ECPTypography>
            </div>

          ),
          ip_address: (
            <>
              {ipAddress.map((item, index) => {
                if (item.subnetValue === "-") {
                  return (
                    <ECPTypography key={index} variant="body2" component="div">
                      -
                    </ECPTypography>
                  );
                }

                return (
                  <ECPTypography key={index} variant="body2" component="div">
                    {item.networkName && (
                      <ECPTypography component="span" fontWeight={600}>
                        {item.networkName}
                      </ECPTypography>
                    )}
                    {item.networkName ? ` ${item.subnetValue}` : item.subnetValue}
                  </ECPTypography>
                );
              })}
            </>
          ),
          key_pair: comp?.key_pair,
          status: comp?.status,
          locked: comp?.locked,
          lock_status: comp?.locked === "Locked" ? "Locked" : "Unlocked",
          availability_zone: comp?.availability_zone,
          task: comp?.task,
          power_state: comp?.power_state,
          age: comp?.age,
          vcpus: comp?.specs?.vcpus,
          ram: comp?.specs?.ram,
          disk: comp?.specs?.disk,
          actionButton: (
            <ECPSplitButtonV2
              label={comp?.locked === "Locked" ? "Unlock Baremetal" : "Lock Baremetal"}
              onMainBtnClick={() => {
                doRowAction(comp,
                  comp?.locked === "Locked" ? { id: "unlock_instance", label: "Unlock Baremetal" } : { id: "lock_instance", label: "Lock Baremetal" });
              }}
              onSecondBtnClick={() => {
                dispatch(fetchFloatingIpsList({ refresh: true }));
              }}
              mainBtnDisabled={!isLockInstance || !isUnlockInstance}
              actions={getActionSelectType(comp)}
              startIcon
              moreActionDisabled={getActionSelectType(comp).length === 0}
            />
          ),
        };
      });
      updateRows(tempComputes);
    } else if (tab === "allInstances" && status === "failed") {
      setLoadingOperation("");
      const errMsg = typeof error === 'string'
        ? error
        : error?.details || error?.message || error?.error ||
        (typeof error?.data === 'string' ? error.data : 'Something went wrong');
      showAlert(errMsg, "error");
    } else if (tab === "baremetal" && baremetalStatus === "failed") {
      setLoadingOperation("");
      const errMsg = typeof baremetalError === 'string'
        ? baremetalError
        : baremetalError?.details || baremetalError?.message || baremetalError?.error ||
        (typeof baremetalError?.data === 'string' ? baremetalError.data : 'Something went wrong');
      showAlert(errMsg, "error");
    }
  }, [status, baremetalStatus, tab]);

  useEffect(() => {
    if (status !== "succeeded") return;
    if (!computeList?.data?.length) return;

    computeList.data.forEach((comp: any) => {
      const taskStr =
        typeof comp?.task === "string" ? comp.task.trim().toUpperCase() : "NONE";

      // ✅ ONLY start polling if task is not None
      if (taskStr !== "NONE") {
        startOverviewPolling(comp?.instance_id || comp?.id);
      }
    });
  }, [status, computeList?.data]);

  useLayoutEffect(() => {
    if (!pageInit) {
      setPageInit(true);
    }
  }, [pageInit]);

  useEffect(() => {
    if (pageInit && (order !== '' || pageNumber !== 0)) {
      const extractedObj = searchData?.reduce((acc: any, curr: any) => {
        let columnKey = curr.column;
        if (columnKey === "key_pair") {
          columnKey = "keypair";
        } else if (columnKey === "ip_address") {
          columnKey = "ipv4";
        }
        // else if (columnKey === "flavor") {
        //   columnKey = "flavor_name";
        // } 
        else if (columnKey === "availability_zone") {
          columnKey = "az";
        }
        acc[columnKey] = curr.value;
        return acc;
      }, {} as Record<string, string>);

      const objPayload = {
        ...extractedObj,
        page: pageNumber,
        per_page: rowsPerPage,
        sort: `${orderBy}:${order}`,
      }
      if (tab === "allInstances") {
        dispatch(fetchComputeList(objPayload));
      } else if (tab === "baremetal") {
        dispatch(fetchBaremetalComputeList(objPayload));
      }
    }
  }, [order, pageNumber, rowsPerPage]);



  // Modal handlers - matching image-listing pattern
  const handleDialogModalOpen = (type: string) => {
    if (!type) return;
    setDialogType(type);
    setOpenModal(true);
    if (type === "singleDelete") {
      setDeleteType("delete_type");
    }
  };

  const handleDialogModalClose = () => {
    setOpenModal(false);
    setDialogType("");
    setDeleteType("");
  };

  const handleSingleDelete = async () => {
    if (!selectedRowIdData) return;
    try {
      if (selectedRowIdData) {
        setLoadingOperation("Deleting instance...");
        await dispatch(executeInstanceAction({
          serverId: selectedRowIdData?.instance_id || selectedRowIdData?.id,
          actionData: { "action": "delete_instance" }
        })).unwrap();

        // Show success alert
        showAlert(
          `Instance ${selectedRowIdData?.instance_name || selectedRowIdData?.instance_id} deleted successfully`,
          "success"
        );

        // Refresh the list after successful deletion       
        doRefresh();
      }
    } catch (err: any) {
      // Handle error object properly 
      const errorMessage = err?.details || err?.message || err?.error ||
        (typeof err === 'string' ? err : JSON.stringify(err)) ||
        "Failed to delete instance";
      showAlert(errorMessage, "error");
    } finally {
      setLoadingOperation("");
      handleDialogModalClose();
      setSelectedRowIdData(null);
    }
  };
  // Handle shut off instance confirmation
  const handleShutOffInstance = async () => {
    if (!selectedRowIdData) return;
    try {
      setLoadingOperation("Shutting off instance...");
      await dispatch(executeInstanceAction({
        serverId: selectedRowIdData?.instance_id || selectedRowIdData?.id,
        actionData: { "action": "stop_instance" }
      })).unwrap();

      // showAlert(
      //   `Instance ${selectedRowIdData?.instance_name || selectedRowIdData?.instance_id} shut off successfully`,
      //   "success"
      // );    
      doRefresh();
    } catch (err: any) {
      console.error("Failed to shut off instance:", err);
      showAlert(
        err?.message || "Failed to shut off instance",
        "error"
      );
    } finally {
      setLoadingOperation("");
      setShutOffModal(false);
      setSelectedRowIdData(null);
    }
  };

  // Handle soft reboot instance confirmation
  const handleSoftRebootInstance = async () => {
    if (!selectedRowIdData) return;
    try {
      setLoadingOperation("Soft rebooting instance...");
      await dispatch(executeInstanceAction({
        serverId: selectedRowIdData?.instance_id || selectedRowIdData?.id,
        actionData: { "action": "soft_reboot" }
      })).unwrap();
      doRefresh();
    } catch (err: any) {
      console.error("Failed to soft reboot instance:", err);
      showAlert(
        err?.message || "Failed to soft reboot instance",
        "error"
      );
    } finally {
      setLoadingOperation("");
      setSoftRebootModal(false);
      setSelectedRowIdData(null);
    }
  };

  // Handle single lock - matching image-listing pattern
  const handleSingleApiCall = async (selectedItem: any, action: any) => {
    try {
      setLoadingOperation(`${action?.label}...`);
      await dispatch(executeInstanceAction({
        serverId: selectedItem?.instance_id || selectedItem?.id,
        actionData: { "action": action?.id }
      })).unwrap();
      // Show success alert

      // showAlert(`Instance ${selectedItem?.instance_name} ${action?.label} successfully`, "success");
      // Refresh the list after successful lock
      await Promise.resolve(
        setTimeout(() => {
          doRefresh(true)
        }, 5000)

      );
    } catch (err: any) {
      // If your thunk uses rejectWithValue, unwrap() throws that payload directly.
      const serverMsg =
        err?.detail || err?.error || err?.message || err?.data || err?.statusText;
      showAlert(serverMsg || `Failed to ${action?.label}`, "error");
    } finally {
      setLoadingOperation("");
      setSelectedRowIdData(null);
    }
  };

  // Bulk Action Handlers
  const handleBulkStart = async () => {
    if (!selectedRows.length) return;
    try {
      setLoadingOperation("Working...");
      const serverIds = selectedRows.map(row => row.id);

      await dispatch(executeInstanceBulkAction({
        actionData: {
          "action": "start_instance",
          "server_ids": serverIds
        }
      })).unwrap();
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(errorMsg, "error");
    } finally {
      setLoadingOperation("");
      setBulkStartModal(false);
      setSelectedRows([]);
    }
  };

  const handleBulkShutOff = async () => {
    if (!selectedRows.length) return;
    try {
      setLoadingOperation("Working...");
      const serverIds = selectedRows.map(row => row.id);

      await dispatch(executeInstanceBulkAction({
        actionData: {
          "action": "stop_instance",
          "server_ids": serverIds
        }
      })).unwrap();
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(errorMsg, "error");
    } finally {
      setLoadingOperation("");
      setBulkShutOffModal(false);
      setSelectedRows([]);
    }
  };

  const handleBulkSoftReboot = async () => {
    if (!selectedRows.length) return;
    try {
      setLoadingOperation("Working...");
      const serverIds = selectedRows.map(row => row.id);

      await dispatch(executeInstanceBulkAction({
        actionData: {
          "action": "soft_reboot",
          "server_ids": serverIds
        }
      })).unwrap();
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(errorMsg, "error");
    } finally {
      setLoadingOperation("");
      setBulkSoftRebootModal(false);
      setSelectedRows([]);
    }
  };

  // Handle bulk selection - following stack-list.tsx pattern
  const handleBulkSelection = (actionId: string, selectedData?: number[]) => {
    if (!selectedData || selectedData.length === 0) {
      showAlert("Please select instances to perform bulk action", "warning");
      return;
    }

    // Find the actual instance data for selected IDs
    const selectedInstances = rows.filter((row: any) => selectedData.includes(row.id));
    setSelectedRows(selectedInstances);

    switch (actionId) {
      case "bulkStart":
        setBulkStartModal(true);
        break;
      case "bulkShutOff":
        setBulkShutOffModal(true);
        break;
      case "bulkSoftReboot":
        setBulkSoftRebootModal(true);
        break;
      default:
        console.log("Unknown bulk action:", actionId);
        break;
    }
  };

  // Pass selected data to parent - following stack-list.tsx pattern
  const passSelectedDataToStack = (data: readonly number[]) => {
    setButtonData([...data]); // Convert readonly array to mutable array
  };

  // Handle Create Snapshot 
  const handleCreateSnapshot = async () => {
    if (!selectedRowIdData || !snapshotData.snapshot_name.trim()) return;

    try {
      setLoadingOperation("Creating snapshot...");

      const actionData: any = {
        "action": "create_snapshot",
        "snapshot_name": snapshotData.snapshot_name
      };

      if (snapshotData?.metadata) {
        actionData.metadata = snapshotData.metadata;
      }

      await dispatch(executeInstanceAction({
        serverId: selectedRowIdData?.instance_id || selectedRowIdData?.id,
        actionData: actionData
      })).unwrap();

      // showAlert(
      //   `Snapshot "${snapshotData.snapshot_name}" created successfully for instance ${selectedRowIdData?.instance_name || selectedRowIdData?.instance_id}`,
      //   "success"
      // );

      handleCloseSnapshotDialog();
      dispatch(fetchImageList({ refresh: true }));

    } catch (err: any) {
      // Handle error object properly
      const errorMessage = err?.details || err?.message || err?.error ||
        (typeof err === 'string' ? err : JSON.stringify(err)) ||
        "Failed to create snapshot";
      showAlert(errorMessage, "error");
      handleCloseSnapshotDialog();
    } finally {
      setLoadingOperation("");
    }
  };
  // Close snapshot dialog handler
  const handleCloseSnapshotDialog = () => {
    setCreateSnapshotModal(false);
    setSnapshotData({
      snapshot_name: "",
      // description: "",
      metadata: false
    });
    setSelectedRowIdData(null);
  };
  //handle attach interface
  const onAttach = async (payload: NetworkPaylod | PortPayload) => {
    try {
      if (selectedRowIdData) {
        await dispatch(
          executeInstanceAction({
            serverId: selectedRowIdData?.instance_id,
            actionData: { action: "attach_interface", ...payload },
          }),
        ).unwrap();
        // doRefresh();
        // showAlert(
        //   `${res?.status?.message}`,
        //   "success",
        // );
      }
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to Attatch Interface",
        "error",
      );
    } finally {
      handleDialogModalClose();
    }
  };

  //handle detach interface
  const onDetach = async (portId: string) => {
    try {
      if (selectedRowIdData) {
        await dispatch(
          executeInstanceAction({
            serverId: selectedRowIdData?.instance_id,
            actionData: { action: "detach_interface", port_id: portId },
          }),
        ).unwrap();
        // doRefresh();
        // showAlert(
        //   `${res?.status?.message}`,
        //   "success",
        // );
      }
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to Detach Interface",
        "error",
      );
    } finally {
      handleDialogModalClose();
    }
  };

  //handle attach volume
  const onAttachVolume = async (volumeId: string) => {
    try {
      if (selectedRowIdData) {
        await dispatch(
          executeInstanceAction({
            serverId: selectedRowIdData?.instance_id,
            actionData: { action: "attach_volume", volume_id: volumeId },
          }),
        ).unwrap();
        doRefresh();
        // showAlert(
        //   `${res?.status?.message}`,
        //   "success",
        // );
      }
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to attach volume",
        "error",
      );
    } finally {
      handleDialogModalClose();
    }
  };

  //handle detach volume
  const onDetachVolume = async (volumeId: string) => {
    try {
      if (selectedRowIdData) {
        await dispatch(
          executeInstanceAction({
            serverId: selectedRowIdData?.instance_id,
            actionData: { action: "detach_volume", volume_id: volumeId },
          }),
        ).unwrap();
        doRefresh();
        // showAlert(
        //   `${res?.status?.message}`,
        //   "success",
        // );
      }
    } catch (err: any) {
      const errorMsg =
        typeof err?.error?.details === "string"
          ? err?.error?.details
          : err?.status?.message;
      showAlert(
        err?.status?.code
          ? `${err?.status?.code} : ${errorMsg}`
          : "Unable to detach volume",
        "error",
      );
    } finally {
      handleDialogModalClose();
    }
  };

  const handleResizeInstance = async (selectedFlavor: string, selectedGroup?: string, diskPartition?: string) => {
    if (!selectedRowIdData) return;
    try {
      setLoadingOperation("Resizing instance...");

      const actionData: any = {
        "action": "resize_instance",
        "flavor_id": selectedFlavor
      };

      if (selectedGroup) {
        actionData.serverGroup = selectedGroup;
      }

      if (diskPartition === "Manual") {
        actionData.disk_config = "MANUAL";
      }

      await dispatch(executeInstanceAction({
        serverId: selectedRowIdData?.instance_id || selectedRowIdData?.id,
        actionData: actionData
      })).unwrap();

      // showAlert(
      //   `Instance ${selectedRowIdData?.instance_name || selectedRowIdData?.instance_id} resize initiated successfully`,
      //   "success"
      // );

      setResizeInstanceModal(false);
      doRefresh();
      dispatch(resetOverviewDetail());
    } catch (err: any) {
      const errorMessage = err?.details || err?.message || err?.error ||
        (typeof err === 'string' ? err : JSON.stringify(err)) ||
        "Failed to resize instance";
      showAlert(errorMessage, "error");
      setResizeInstanceModal(false);
    } finally {
      setLoadingOperation("");
      setSelectedRowIdData(null);
    }
  };

  const handleAssociateInstance = async (selectedIp: string, selectedPort: string) => {
    try {
      setLoadingOperation("Associating floating IP...");

      const actionData = {
        "action": "associate_floating_ip",
        "floating_ip_id": selectedIp,
        "port_id": selectedPort
      };

      const serverId = selectedRowIdData?.instance_id || selectedRowIdData?.id; // You'll need to get this from somewhere

      await dispatch(executeInstanceAction({
        serverId: serverId,
        actionData: actionData
      })).unwrap();

      // showAlert(
      //   `Floating IP ${selectedIp} associated successfully`,
      //   "success"
      // );

      setAssociateIpModal(false);
      doRefresh();

    } catch (err: any) {
      const errorMessage = err?.details || err?.message || err?.error ||
        (typeof err === 'string' ? err : JSON.stringify(err)) ||
        "Failed to associate floating IP";
      showAlert(errorMessage, "error");
      setAssociateIpModal(false);
    } finally {
      setLoadingOperation("");
    }
  };
  const handleDisAssociateInstance = async (selectedIp: string) => {
    try {
      setLoadingOperation("Disassociate floating IP...");

      const actionData = {
        "action": "disassociate_floating_ip",
        "floating_ip_id": selectedIp,
      };

      const serverId = selectedRowIdData?.instance_id || selectedRowIdData?.id;

      await dispatch(executeInstanceAction({
        serverId: serverId,
        actionData: actionData
      })).unwrap();

      // showAlert(
      //   `Floating IP ${selectedIp} disassociated successfully`,
      //   "success"
      // );

      setAssociateIpModal(false);
      doRefresh();

    } catch (err: any) {
      const errorMessage = err?.details || err?.message || err?.error ||
        (typeof err === 'string' ? err : JSON.stringify(err)) ||
        "Failed to associate floating IP";
      showAlert(errorMessage, "error");
      setAssociateIpModal(false);
    } finally {
      setLoadingOperation("");
    }
  };


  const doRefresh = (isResizeAction = false) => {
    showAlert("", null);     
    if (!isResizeAction){
      (setLoadingOperation("Loading..."));
    } 
    const extractedObj = searchData?.reduce((acc: any, curr: any) => {
      let columnKey = curr.column;
      if (columnKey === "key_pair") {
        columnKey = "keypair";
      } else if (columnKey === "ip_address") {
        columnKey = "ipv4";
      }
      // else if (columnKey === "flavor") {
      //   columnKey = "flavor_name";
      // } 
      else if (columnKey === "availability_zone") {
        columnKey = "az";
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
    if (tab === "allInstances") {
      dispatch(fetchComputeList(requestParam));
    } else if (tab === "baremetal") {
      dispatch(fetchBaremetalComputeList(requestParam));
    }
  };

  const doClickCellLink = (rowInfo: any, columnInfo: any) => {

    navigate(`${columnInfo.link}/${rowInfo?.id}`, {
      state: { instanceName: rowInfo?.instance_name },
    });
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
    // Prevent API call only on initial load when no search has been performed yet
    if (isInitialLoad && (!data || data.length === 0)) {
      return;
    }
    // If this is the first search interaction, mark initial load as complete
    if (isInitialLoad) {
      setIsInitialLoad(false);
    }
    setSearchData(data);
    const extractedObj = data?.reduce((acc: any, curr: any) => {
      let columnKey = curr.column;
      if (columnKey === "key_pair") {
        columnKey = "keypair";
      } else if (columnKey === "ip_address") {
        columnKey = "ipv4";
      }
      // else if (columnKey === "flavor") {
      //   columnKey = "flavor_name";
      // } 
      else if (columnKey === "availability_zone") {
        columnKey = "az";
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
    setLoadingOperation("Loading...");
    if (tab === "allInstances") {
      dispatch(fetchComputeList(requestParam));
    } else if (tab === "baremetal") {
      dispatch(fetchBaremetalComputeList(requestParam));
    }
  };


  const dashboardItems: DashboardItem[] = [
    {
      label: Utils.translate("compute.instanceList.totalInstances"),
      value: computeList?.meta?.summary?.total_instances || 0,
      className: "dashboard-font-value",
    },
    {
      label: Utils.translate("common.active"),
      value: computeList?.meta?.summary?.active || 0,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider",
    },
    {
      label: Utils.translate("common.shutoff"),
      value: computeList?.meta?.summary?.shutoff || 0,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider1",
    },
    {
      label: Utils.translate("common.others"),
      value: (computeList?.meta?.summary?.error + computeList?.meta?.summary?.other) || 0,
      className: "dashboard-font-value",
      dividerClassName: "dashboard-divider3",
      showDivider: true,
    },
  ];

  const baremetalDashboardItems: DashboardItem[] = [
    {
      label: Utils.translate("compute.instanceList.totalBaremetals"),
      value: baremetalList?.meta?.summary?.total_instances || 0,
      className: "dashboard-font-value",
    },
    {
      label: Utils.translate("common.active"),
      value: baremetalList?.meta?.summary?.active || 0,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider",
    },
    {
      label: Utils.translate("common.shutoff"),
      value: baremetalList?.meta?.summary?.error || 0,
      className: "dashboard-font-value",
      showDivider: true,
      dividerClassName: "dashboard-divider1",
    },
    {
      label: Utils.translate("common.others"),
      value: (baremetalList?.meta?.summary?.shutoff + baremetalList?.meta?.summary?.other) || 0,
      className: "dashboard-font-value",
      dividerClassName: "dashboard-divider3",
      showDivider: true,
    },
  ];

  const handleLaunchInstance = () => {
    dispatch(setInstanceType("vm"));
    navigate("/compute/instance/launch");
  };

  const handleLaunchBaremetal = () => {
    dispatch(setInstanceType("baremetal"));
    navigate("/compute/instance/launch");
  };

  const dashboardActions: DashboardAction[] =
    isLaunchInstance ? [{
      label: tab === "allInstances" ? Utils.translate("compute.instanceList.launchInstance") : 'LAUNCH BARE METAL',
      onClick: tab === "allInstances" ? handleLaunchInstance : handleLaunchBaremetal,
      variant: "contained",
      className: "btn btn-Launch",
      size: "medium",
      icon: "add-circle-outline",
      iconPosition: "start",
    },
    ] : [];

  const doRowAction = (selectedItem: any, action: any) => {


    setSelectedRowIdData(selectedItem);
    if (["both_interface", "attach_interface", "detach_interface"].includes(action?.id)) {
      handleDialogModalOpen("manage_interface")
      return;
    }
    // 2) Grouped: Volume actions
    // modal for Manage volume
    if (["both_volume", "attach_volume", "detach_volume"].includes(action?.id)) {
      handleDialogModalOpen("manage_volume") // modal for interface  
      return;
    }

    if (["lock_instance", "start_instance", "unlock_instance", "revert_resize", "confirm_resize"].includes(action?.id)) {
      handleSingleApiCall(selectedItem, action);
      return;
    }

    try {
      switch (action?.id) {
        case "create_snapshot":
          setCreateSnapshotModal(true);
          setSnapshotData({
            snapshot_name: ``,
            metadata: false
          });
          break;

        case "associate_floating_ip":
          setAssociateIpModal(true);
          setSelectedData(selectedItem)
          break;
        case "disassociate_floating_ip":
          // Get matching floating IPs for this instance
          const matchingIps = getMatchingFloatingIps(selectedItem?.ip_address);
          setFloatingIpOptions(matchingIps);
          setDisAssociateIpModal(true);
          break;

        case "start_instance":
          setLoadingOperation("Starting instance...");
          setTimeout(() => setLoadingOperation(""), 2000);
          break;
        case "resize_instance":
          // Fetch data needed for resize modal
          if (flavorListStatus === 'idle') {
            dispatch(fetchFlavorList({ refresh: true }));
          }
          if (computeGraphSummaryStatus === 'idle') {
            dispatch(fetchComputeGraphSummary({ refresh: true }));
          }

          const instanceId = selectedItem?.instance_id || selectedItem?.id;
          if (instanceId) {
            // setLoadingOperation("Loading instance details...");
            setPendingOpenResize(instanceId);
            dispatch(fetchOverviewDetailsList({ instanceId })); // <— parent fetch
          }
          // setResizeInstanceModal(true);
          break;
        case "stop_instance":
          setShutOffModal(true);
          break;
        case "Reboot Instance":
          setLoadingOperation("Rebooting instance...");
          setTimeout(() => setLoadingOperation(""), 2000);
          break;
        case "soft_reboot":
          setSoftRebootModal(true);
          break;
        case "delete_instance":
          selectedItem.locked === "Locked" ? setDeleteLockInfoModal(true) :
            handleDialogModalOpen("singleDelete");
          break;
        case "console":
          navigate(`/compute/instance/overview/${selectedItem?.instance_id}`, {
            state: { instanceName: selectedItem?.instance_name, mainTab: 3 },
          });
          break;
        case "view_log":
          navigate(`/compute/instance/overview/${selectedItem?.instance_id}`, {
            state: { instanceName: selectedItem?.instance_name, mainTab: 2 },
          });
          break;
        default:
          console.log("Action not implemented yet:", action.id, action.label);
          break;
      }
    } catch (err: any) {
      console.error(err?.message, "err msg");
    }
  };

  // const currentFlavor = selectedRowIdData?.specs?.flavor_name || "Unknown";
  const currentFlavor = overviewDetails.map((item: any) => item?.specs?.flavor_name).join("");
  const currentFlavorId = overviewDetails.map((item: any) => item?.specs?.flavor_id).join("");





  useEffect(() => {
    if (pendingOpenResize && overviewStatus === "succeeded") {
      setResizeInstanceModal(true);
      setLoadingOperation("");
    }
  }, [overviewStatus, pendingOpenResize]);

  //scroll to top 
  useEffect(() => {
    if (!loadingStatus) {
      window.dispatchEvent(new CustomEvent("PARENT_SCROLL_TO_TOP"));
    }
  }, [loadingStatus]);

  // if (status === "failed") return <div>Error: {error}</div>;


  return (
    <>
      <ECPGrid size={12}>
        <ECPBreadcrumb
          pathname="/compute/instance"
          onNavigate={(path: any) => navigate(path)}
        />
        <ECPDivider variant="fullWidth" />
        <ECPGrid size={12}>
          <ECPBox sx={{ display: 'flex', flexDirection: 'column', borderBottom: '1px solid #0000001f' }}>
            <ECPDynamicTabs
              value={tab}
              onChange={handleTabChange}
              variant="fullWidth"
              sx={{
                '& .MuiTabs-indicator': {
                  backgroundColor: '#0081A7'
                }
              }}
            // className="parent-tab-wrap"
            >
              <ECPDynamicTab sx={{
                fontSize: '20px',
                '&.Mui-selected': { color: '#0081A7' }
              }} value="allInstances" label="ALL INSTANCES" className="tab-text" />
              <ECPDynamicTab sx={{
                fontSize: '20px',
                '&.Mui-selected': { color: '#0081A7' }
              }} value="baremetal" label="BARE METAL " className="tab-text" />
            </ECPDynamicTabs>
          </ECPBox>
        </ECPGrid>
      </ECPGrid>
      {/* Alert */}
      {alert.message && (
        <ECPGrid size={alert.message.length > 90 ? 8 : 5}>
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
            onClose={() => setAlert({ message: "", type: null })}
          />
        </ECPGrid>
      )}


      {/* Render content based on selected tab */}
      {tab === "allInstances" ? (
        <>
          <ECPGrid size={12}>
            <ECPMiniDashboard
              titleTranslationKey="Instances Dashboard"
              items={dashboardItems}
              actions={dashboardActions}
              dashboardSize={11}
            />
          </ECPGrid>

          <ECPGrid size={12}>
            <ECPTableSearch
              key="search-allInstances"
              columns={columns.filter(
                (col) =>
                  col.id !== "action" && col.id !== "actionButton" &&
                  col.id !== "power_state" &&
                  col.id !== "select" &&
                  col.id !== "task" &&
                  col.type !== "action" &&
                  col.id !== "age" &&
                  col.id !== "lock_status" // Add this line to exclude lock_status column
              )}
              data={rows}
              label="Columns"
              allowEmpty={false}
              onFilter={(data) => getSearchDetail(data)}
              isAPISearch={true}
            />
          </ECPGrid>

          <ECPGrid size={12}>
            <ECPBackdrop
              statusText={loadingOperation || "Loading..."}
              open={loadingStatus ? true : false}
            />
            <ECPTable
              columns={columns}
              rows={rows}
              showRefreshButton={true}
              showDeleteButton={false}
              showMoreActionButton={isMoreAction}
              showActionButton={true}
              doRefresh={() => {
                showAlert("", null);
                doRefresh();
              }}
              doRowAction={doRowAction}
              doClickCellLink={isInstanceDetails ? doClickCellLink : undefined}
              showCheckBox={isMoreAction}
              actionType="action"
              rowBtnLabel="ACTION"
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={computeList?.meta?.page}
              perPage={rowsPerPage}
              totalItem={computeList?.meta?.total}
              pageSize={Utils?.constants?.pageSize}
              passSelectedDataToStack={passSelectedDataToStack}
              moreButtonOptions={[
                ...(isStartInstance ? [{
                  id: "bulk_start",
                  label: "Start Instances",
                  onClick: () => handleBulkSelection("bulkStart", buttonData)
                }] : [])
                ,
                ...(isRebootInstance ? [
                  {
                    id: "bulk_stop",
                    label: "Shut off Instances",
                    itemListColor: "#d32f2f",
                    onClick: () => handleBulkSelection("bulkShutOff", buttonData)
                  },
                  {
                    id: "bulk_reboot",
                    label: "Soft Reboot Instances",
                    itemListColor: "#d32f2f",
                    onClick: () => handleBulkSelection("bulkSoftReboot", buttonData)
                  }
                ] : [])
              ]}

            />
          </ECPGrid>
        </>
      ) : (
        <>
          <ECPGrid size={12}>
            <ECPMiniDashboard
              titleTranslationKey="Bare Metal Dashboard"
              items={baremetalDashboardItems}
              actions={dashboardActions}
              dashboardSize={11}
            />
          </ECPGrid>

          <ECPGrid size={12}>
            <ECPTableSearch
              key="search-baremetal"
              columns={columns.filter(
                (col) =>
                  col.id !== "action" && col.id !== "actionButton" &&
                  col.id !== "power_state" &&
                  col.id !== "select" &&
                  col.id !== "task" &&
                  col.type !== "action" &&
                  col.id !== "age" &&
                  col.id !== "lock_status" // Add this line to exclude lock_status column
              )}
              data={filteredRows}
              label="Columns"
              allowEmpty={false}
              onFilter={(data) => getSearchDetail(data)}
              isAPISearch={true}
            />
          </ECPGrid>

          <ECPGrid size={12}>
            <ECPBackdrop
              statusText={loadingOperation || "Loading..."}
              open={loadingStatus ? true : false}
            />
            <ECPTable
              columns={columns}
              rows={filteredRows}
              showRefreshButton={true}
              showDeleteButton={false}
              showMoreActionButton={isMoreAction}
              showActionButton={true}
              doRefresh={() => {
                showAlert("", null);
                doRefresh();
              }}
              doRowAction={doRowAction}
              doClickCellLink={isInstanceDetails ? doClickCellLink : undefined}
              showCheckBox={isMoreAction}
              actionType="action"
              rowBtnLabel="ACTION"
              doPaginationAndSorting={handleSortingAndPagination}
              pageNumber={baremetalList?.meta?.page}
              perPage={rowsPerPage}
              totalItem={baremetalList?.meta?.total}
              pageSize={Utils?.constants?.pageSize}
              moreButtonOptions={[
                {
                  id: "bulk_start",
                  label: "Start Instances",
                  onClick: () => handleBulkSelection("bulkStart", buttonData)
                },
                {
                  id: "bulk_stop",
                  label: "Shut off Instances",
                  itemListColor: "#d32f2f",
                  onClick: () => handleBulkSelection("bulkShutOff", buttonData)
                },
                {
                  id: "bulk_reboot",
                  label: "Soft Reboot Instances",
                  itemListColor: "#d32f2f",
                  onClick: () => handleBulkSelection("bulkSoftReboot", buttonData)
                }
              ]}
              passSelectedDataToStack={passSelectedDataToStack}
            />
          </ECPGrid>
        </>
      )}

      {/* Delete Modal Level 1 */}
      <TypeDeleteModal
        isOpen={
          dialogType === "singleDelete" &&
          deleteType === "delete_type" &&
          openModal
        }
        deleteItem={
          selectedRowIdData?.name ||
          selectedRowIdData?.instance_name ||
          "this instance"
        }
        handleModalClose={handleDialogModalClose}
        handleModalOpen={setDeleteType}
      />

      {/* Delete Modal Level 2 */}
      <ConfirmDeleteModalModal
        isOpen={
          dialogType === "singleDelete" &&
          deleteType === "delete_confirm" &&
          openModal
        }
        handleDelete={handleSingleDelete}
        handleModalClose={handleDialogModalClose}
      />

      {/* Shut Off Instance Confirmation Modal */}
      <ConfirmActionModal
        isOpen={shutOffModal}
        handleConfirm={handleShutOffInstance}
        handleModalClose={() => {
          setShutOffModal(false);
          setSelectedRowIdData(null);
        }}
        title="Confirm Shut off Instance"
        message={`You have selected "${selectedRowIdData?.instance_name || "this instance"}". Please confirm your selection. This Instance(s) will shut off.`}
        confirmButtonText="Shut off instance"
        cancelButtonText="Cancel"
        confirmButtonStyle={{
          width: "auto",
          backgroundColor: "#D81C35",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#B71C1C",
          },
        }}
        cancelButtonStyle={{
          width: "auto",
          borderColor: "#003560",
          color: "#003560",
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: "#002744",
            color: "#002744",
            backgroundColor: "#0035600A",
          },
        }}
      />

      {/* Soft Reboot Instance Confirmation Modal */}
      <ConfirmActionModal
        isOpen={softRebootModal}
        handleConfirm={handleSoftRebootInstance}
        handleModalClose={() => {
          setSoftRebootModal(false);
          setSelectedRowIdData(null);
        }}
        title="Confirm Soft reboot Instance"
        message={`You have selected "${selectedRowIdData?.instance_name || "this instance"}". Please confirm your selection. Restarted instances will lose any data not saved in Persistent Storage.`}
        confirmButtonText="Soft Reboot instance"
        cancelButtonText="Cancel"
        confirmButtonStyle={{
          width: "auto",
          backgroundColor: "#D81C35",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#B71C1C",
          },
        }}
        cancelButtonStyle={{
          width: "auto",
          borderColor: "#003560",
          color: "#003560",
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: "#002744",
            color: "#002744",
            backgroundColor: "#0035600A",
          },
        }}
      />

      {/* Manage Interface modal */}
      <ManageInterface
        isOpen={dialogType === "manage_interface" && openModal}
        handleModalClose={handleDialogModalClose}
        onAttach={onAttach}
        onDetach={onDetach}
        instanceId={selectedRowIdData?.instance_id}
        isDetachDisbaled={!isManageInterfaceDetach}
        isAttachDisbaled={!isManageInterfaceAttach}

        defaultTab={isManageInterfaceAttach ? "attach" : "detach"}
      />

      {/* Create Snapshot Dialog */}
      {/* Create Snapshot Dialog */}
      <ECPDialog
        title="CREATE SNAPSHOT"
        open={createSnapshotModal}
        onClose={handleCloseSnapshotDialog}
        sx={{
          '& .MuiPaper-root': {
            width: '500px',
            maxWidth: '90vw',
            borderRadius: '8px',
            pb: '6px',
          },
        }}
        body={
          <ECPBox display="flex" flexDirection="column" gap={3} sx={{ pt: 2 }}>
            <ECPTypography variant="body2" color="text.secondary">
              Create a snapshot for instance{" "}
              <b>"{selectedRowIdData?.instance_name || selectedRowIdData?.instance_id || 'this instance'}"</b>
            </ECPTypography>

            <ECPTextField
              label="Snapshot Name"
              value={snapshotData.snapshot_name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSnapshotData({ ...snapshotData, snapshot_name: e.target.value })
              }
              required
              fullWidth
              size="small"
              helperText="Enter a name for the snapshot"
              placeholder="e.g., backup-2024-01"
              variant="outlined"
            />


          </ECPBox>
        }
        actions={
          <ECPBox display="flex" gap="12px" justifyContent="flex-end">
            <ECPButton
              onClick={handleCloseSnapshotDialog}
              sx={{
                width: "auto",
              }}
              label="Close"
              variant="outlined"
              disabled={loadingOperation === "Creating snapshot..."}
            >
              Cancel
            </ECPButton>
            <ECPButton
              onClick={handleCreateSnapshot}
              sx={{
                width: "auto",
                // fontWeight: '500',
                // fontSize: '0.8rem',
                // padding: '4px 10px',
                // background: "#0081A7"
              }}
              size="medium"
              label="CREATE SNAPSHOT"
              color="primary"
              disabled={!snapshotData.snapshot_name.trim() || loadingOperation === "Creating snapshot..."}
              loading={loadingOperation === "Creating snapshot..."}
            >
              Create Snapshot
            </ECPButton>
          </ECPBox>
        }
      />

      {/* <AssociateModal
        isOpen={dialogType === "associate" && openModal}
        handleModalClose={handleDialogeModalClose}
        selectedIP={selectedIP}
        showAlert={showAlert}
        doRefresh={doRefresh}
      /> */}

      <AssociateModal
        isOpen={associateIpModal}
        handleModalClose={handleDialogeModalClose}
        selectedIP={selectedRowIdData?.ip_address}
        //@ts-ignore
        instancename={selectedData?.instance_name}
        selectedId={selectedData?.instance_id}
        onAssociate={handleAssociateInstance}
      />

      <DisassociateIpModal
        isOpen={disAssociateIpModal}
        handleModalClose={handleDialogeModalCloseDis}
        selectedIP={selectedRowIdData?.ip_address}
        floatingIpOptions={floatingIpOptions}
        onDisassociate={handleDisAssociateInstance}
      />
      <ResizeInstanceDialog
        isOpen={resizeInstanceModal}
        onClose={() => {
          setResizeInstanceModal(false);
          setSelectedRowIdData(null);
          dispatch(resetOverviewDetail());
          setPendingOpenResize(null);
        }}
        onResize={handleResizeInstance}
        // flavorOptions={masterFlavorOptions.filter(flavor => flavor?.id !== selectedRowIdData?.specs?.flavor_id)}
        flavorOptions={masterFlavorOptions.filter(flavor => flavor?.id !== currentFlavorId)}
        serverGroupOptions={serverGroups}
        currentFlavor={currentFlavor}
        projectLimits={masterComputeSummary}
      />

      {/* Manage Volume Modal */}
      {openModal && <ManageVolume
        isOpen={dialogType === "manage_volume" && openModal}
        handleModalClose={handleDialogModalClose}
        onAttach={onAttachVolume}
        onDetach={onDetachVolume}
        instanceId={selectedRowIdData?.instance_id}
        instanceName={selectedRowIdData?.instance_name}
        isDetachDisbaled={!isManageVolumeDetach}
        isAttachDisbaled={!isManageVolumeAttach}
        defaultTab={isManageVolumeAttach ? "attach" : "detach"}
      />}

      {/* Bulk Start Instances Confirmation Modal */}
      <ConfirmActionModal
        isOpen={bulkStartModal}
        handleConfirm={handleBulkStart}
        handleModalClose={() => {
          setBulkStartModal(false);
          setSelectedRows([]);
        }}
        title="Confirm Start Instances"
        message={`You have selected ${selectedRows.length} instance(s). Please confirm your selection. These instances will be started.`}
        confirmButtonText="Start Instances"
        cancelButtonText="Cancel"
        confirmButtonStyle={{
          width: "auto",
          backgroundColor: "#0081a7",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#006d8c",
          },
        }}
        cancelButtonStyle={{
          width: "auto",
          borderColor: "#003560",
          color: "#003560",
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: "#002744",
            color: "#002744",
            backgroundColor: "transparent",
          },
        }}
      />

      {/* Bulk Shut off Instances Confirmation Modal */}
      <ConfirmActionModal
        isOpen={bulkShutOffModal}
        handleConfirm={handleBulkShutOff}
        handleModalClose={() => {
          setBulkShutOffModal(false);
          setSelectedRows([]);
        }}
        title="Confirm Shut off Instances"
        message={`You have selected ${selectedRows.length} instance(s). Please confirm your selection. These instances will be shut off.`}
        confirmButtonText="Shut off Instances"
        cancelButtonText="Cancel"
        confirmButtonStyle={{
          width: "auto",
          backgroundColor: "#D81C35",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#B71C1C",
          },
        }}
        cancelButtonStyle={{
          width: "auto",
          borderColor: "#003560",
          color: "#003560",
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: "#002744",
            color: "#002744",
            backgroundColor: "transparent",
          },
        }}
      />

      {/* Bulk Soft Reboot Instances Confirmation Modal */}
      <ConfirmActionModal
        isOpen={bulkSoftRebootModal}
        handleConfirm={handleBulkSoftReboot}
        handleModalClose={() => {
          setBulkSoftRebootModal(false);
          setSelectedRows([]);
        }}
        title="Confirm Soft Reboot Instances"
        message={`You have selected ${selectedRows.length} instance(s). Please confirm your selection. Restarted instances will lose any data not saved in Persistent Storage.`}
        confirmButtonText="Soft Reboot Instances"
        cancelButtonText="Cancel"
        confirmButtonStyle={{
          width: "auto",
          backgroundColor: "#D81C35",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#B71C1C",
          },
        }}
        cancelButtonStyle={{
          width: "auto",
          borderColor: "#003560",
          color: "#003560",
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: "#002744",
            color: "#002744",
            backgroundColor: "transparent",
          },
        }}
      />
      <DeleteLockInfo
        isOpen={deleteLockInfoModal}
        handleModalClose={setDeleteLockInfoModal}
        selectedRowIdData={selectedRowIdData}

      />
    </>
  );
});

export default ComputeList;