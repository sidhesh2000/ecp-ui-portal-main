import { useCallback, useEffect, useState } from "react";
import "./overview-details.scss";
import {
  useNavigate,
  useLocation,
  useParams
} from "react-router-dom";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { store } from "ecp-store/store";
import {
  fetchOverviewDetailsList,
  resetOverviewDetail,
  setSliceMainTab,
  setSliceSubTab
} from "../../../slices/overview-details-slice";
import {
  // fetchInstanceActionsMenu,
  executeInstanceAction,
  resetInstanceAction,
} from "../../../slices/instance-action-slice";
// import { resetActionLogDetail } from "../../../slices/action-log-slice";
// import { resetLogDetail } from "../../../slices/log-slice";
// import { resetInterfaceDetail } from "../../../slices/interface-slice";
// import { resetConsoleDetail } from "../../../slices/console-slice";
import InstanceInterfaces from "../interface-detail/interface";
import { Box, Tabs, Tab, Typography } from "@mui/material";
import Log from "../log/log";
import ActionLog from "../action-log/action-log";
import Console from "../console/console";
import { Utils } from "ecp-utils-lib";
import { ECPBreadcrumb, ECPGrid, ECPDivider, DetailTabPanel, ECPBackdrop, ECPSplitButtonV2, ConfirmActionModal, ECPAlert, ECPSnackbar } from "ecp-design-system";
import EditInstanceMetaDataModal from "../modal/edit-instance-metadata/edit-metadata";
import RebuildInstanceModal from "../modal/rebuild-instance/rebuild-instance-modal";
import EditInstanceModal from "../modal/edit-instance/edit-instance-modal";
import RescueInstanceModal from "../modal/rescue-instance/rescue-instance-modal";
import { getActionsByStatus, getLabelById } from "../../../constants/ui-constant";
import { resetInterfaceDetail } from "../../../slices/interface-slice";
import { resetActionLogDetail } from "../../../slices/action-log-slice";
import { resetLogDetail } from "../../../slices/log-slice";
import { resetConsoleDetail } from "../../../slices/console-slice";
import Monitoring from "../monitoring-iframe/monitoring";

type SpacesType = {
  flavor_name: string;
  ram: number;
  vcpus: number;
  disk: number;
};
type FaultType = {
  code: string;
  created: any;
  deatils: string;
  message: string;
};

type IP = {
  network_name: string;
  ipv4: string;
  ipv6?: string;
};

type SecurityGroups = {
  name: string;
  rules: string[];
};

type Metadata = Record<string, string>;

type Volumes = {
  volumes: [];
  attachments: {
    volume_id: string;
    volume_name: string;
    device: string;
  }[];
};

type InstDetailsResponse = {
  age: number;
  availability_zone: string;
  created: string;
  description: string;
  id: string;
  ip: IP[];
  locked: string;
  name: string;
  project_id: string;
  specs: SpacesType;
  security_groups: SecurityGroups[];
  status: string;
  metadata: Metadata;
  volumes: Volumes,
  fault: FaultType,
};


const ComputeInstanceDetails = () => {
  const { id } = useParams<{ id: string }>()
  const instanceId = id ?? '';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  type RootState = ReturnType<typeof store.getState>;
  const overviewDetails = useSelector((state: RootState) => state.computeOverviewDetialsReducer.items?.data || []);
  const overviewStatus = useSelector(
    (state: RootState) => state?.computeOverviewDetialsReducer.status
  );
  const mainTabState = useSelector(
    (state: RootState) => state?.computeOverviewDetialsReducer.mainTab
  );
  const subTabState = useSelector(
    (state: RootState) => state?.computeOverviewDetialsReducer.subTab
  );
  const [overviewDetail, setOverviewDetail] = useState<InstDetailsResponse>();
  const [mainTab, setMainTab] = useState(location?.state?.mainTab || mainTabState);
  const [subTab, setSubTab] = useState(subTabState);
  //permission-checklist
  const computePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.computePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'nova');
  const permissionList = computePermissionList ? computePermissionList : userPermissionData;
  const isConsoleTab = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-console-output");
  const isActionTab = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-instance-actions:show");
  const isInterfaceTab = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-attach-interfaces:show");
  const isMetaDataTab = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("server-metadata:show");
  const isSecurityGroupTab = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-security-groups:get");
  const isSecurityGroupTabList = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-security-groups:list");
  const isEditInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:update");
  const isUpdateMetadata = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("server-metadata:update");
  const isPauseInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-pause-server:pause");
  const isUnPauseInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-pause-server:unpause");
  const isShelveInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-shelve:shelve");
  const isUnShelveInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-shelve:unshelve");
  const isSuspendInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-suspend-server:suspend");
  const isResumeInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-suspend-server:resume");
  const isUnrescueInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-unrescue");
  const isRescueInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("os-rescue");
  const isRebuildInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:rebuild");
  const isRebootInstance = permissionList?.allowed_rules_grouped?.os_compute_api?.includes("servers:reboot");

  const isSplitBtnEnable = isEditInstance || isUpdateMetadata || isPauseInstance || isUnPauseInstance || isShelveInstance ||
    isUnShelveInstance || isSuspendInstance || isResumeInstance || isUnrescueInstance ||
    isRescueInstance || isRebuildInstance || isRebootInstance;

  const isMoreActionBtnDisable = isUpdateMetadata || isPauseInstance || isUnPauseInstance || isShelveInstance ||
    isUnShelveInstance || isSuspendInstance || isResumeInstance || isUnrescueInstance ||
    isRescueInstance || isRebuildInstance || isRebootInstance;

  const [loadingOperation, setLoadingOperation] = useState<string>(''); // Track specific operations

  // Hard reboot modal state
  const [hardRebootModal, setHardRebootModal] = useState<boolean>(false);

  // Edit metadata modal state
  const [editMetadataModal, setEditMetadataModal] = useState<boolean>(false);

  // Rebuild instance modal state
  const [rebuildInstanceModal, setRebuildInstanceModal] = useState<boolean>(false);

  // Edit instance modal state
  const [editInstanceModal, setEditInstanceModal] = useState<boolean>(false);



  // Edit instance modal state
  const [isRescueOpen, setRescueOpen] = useState<boolean>(false);



  // Alert state
  const [alert, setAlert] = useState<{ message: string; type: any }>({
    message: "",
    type: null,
  });

  const currentItem = overviewDetail?.name


  const instanceActionStore = useSelector(
    (state: RootState) => state.instanceActionReducer
  );
  const { executeStatus, executeError } = instanceActionStore;

  // Get instance type from metadata (case-insensitive support)
  const getInstanceType = (): string => {
    if (!overviewDetail?.metadata) return '';
    return overviewDetail.metadata['instance-type'] ||
      overviewDetail.metadata['Instance-Type'] ||
      overviewDetail.metadata['INSTANCE-TYPE'] ||
      overviewDetail.metadata.instance_type || '';
  };

  const customActions = getActionsByStatus(overviewDetail?.status?.toUpperCase());

  useEffect(() => {
    if (location?.state?.overviewDetailReset) {
      dispatch(resetOverviewDetail())
      dispatch(resetInterfaceDetail())
      dispatch(resetActionLogDetail())
      dispatch(resetLogDetail())
      dispatch(resetConsoleDetail())
    }
  }, []);

  useEffect(() => {
    const mainContainerRef = document.getElementsByClassName('scoll-div-container');
    (mainContainerRef[0] as HTMLElement).style.overflowY = 'clip';
    return () => {
      // dispatch(resetOverviewDetail())
      // dispatch(resetInterfaceDetail())
      // dispatch(resetActionLogDetail())
      // dispatch(resetLogDetail())
      // dispatch(resetConsoleDetail())
      const mainContainerRef = document.getElementsByClassName('scoll-div-container');
      (mainContainerRef[0] as HTMLElement).style.overflowY = 'auto';
    }
  }, [])

  useEffect(() => {
    if (instanceId) {
      setLoadingOperation('Loading...');
      dispatch(fetchOverviewDetailsList({ instanceId }));
    }
  }, [instanceId, dispatch]);

  useEffect(() => {
    if (overviewStatus === 'succeeded') {
      setLoadingOperation('');
      setOverviewDetail(overviewDetails[0]);
    }
  }, [overviewStatus, overviewDetails]);


  const showAlert = useCallback(
    (message: string | any, type: any) => {
      // Ensure message is always a string
      const safeMessage = typeof message === 'string' ? message :
        message?.details || message?.message ||
        message?.error || JSON.stringify(message) || "An error occurred";
      if (type !== "success")
        setAlert({ message: safeMessage, type });
    },
    [] // Remove the [alert] dependency to avoid stale closures
  );

  // Clear alert after 5 seconds
  

  // Handle execute action status changes
  useEffect(() => {
    if (executeStatus === "succeeded") {
      setLoadingOperation("");
      // showAlert("Action completed successfully", "success");
      // Refresh overview details after successful action
      dispatch(fetchOverviewDetailsList({ instanceId: instanceId }));
    } else if (executeStatus === "failed") {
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
      setLoadingOperation("");
      showAlert(errorMessage, "error");
      dispatch(resetInstanceAction());
    }
  }, [executeStatus, executeError, instanceId]);

  // Fetch instance actions menu when instance ID is available
  // useEffect(() => {
  //   if (instanceId) {
  //     dispatch(fetchInstanceActionsMenu(instanceId));
  //   }
  // }, [instanceId, dispatch]);

  function TabPanel(props: {
    children?: React.ReactNode;
    index: number;
    value: number;
  }) {
    const { children, value, index, ...other } = props;
    return (
      <div
        style={{ height: '100%' }}
        role="tabpanel"
        // style={{paddingTop:"16px"}}
        hidden={value !== index}
        id={`tabpanel-${index}`}
        aria-labelledby={`tab-${index}`}
        {...other}
      >
        {value === index &&
          <Box sx={{ height: '100%', overflowY: 'auto' }}>
            {children}
          </Box>}
      </div>
    );
  }

  function primaryTabProps(index: number) {
    return {
      id: `tab-${index}`,
      "aria-controls": `tabpanel-${index}`,
    };
  }

  const handleMainChange = (
    _event: React.SyntheticEvent,
    newValue: number
  ) => {
    setMainTab(newValue);
    setSubTab(0);
    dispatch(setSliceMainTab(newValue));
    dispatch(setSliceSubTab(0));
  };

  const handleSubChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSubTab(newValue);
    dispatch(setSliceSubTab(newValue));
  };



  const authData = useSelector((state: RootState) => state?.loginReducer?.items);
  const storedUserAuthData = localStorage.getItem('userAuthData');
  const localAuthData = storedUserAuthData ? JSON.parse(storedUserAuthData) : null;

  // Use Redux first, fallback to localStorage
  const SelectedProject = authData?.selected_project?.name || localAuthData?.selected_project?.name || '';



  const projectListData = useSelector((state: RootState) =>
    state.loginReducer.items?.projects)

  const currentProjectDetails = projectListData?.find((item: any) => item.name === SelectedProject);
  const currentProjectMetadata = currentProjectDetails?.metadata;
  const HealthMetrix = currentProjectMetadata && Object.keys(currentProjectMetadata).length

  const mainTabs = HealthMetrix ? [
    Utils.translate('compute.overview.overview'),
    Utils.translate('compute.overview.interfaces'),
    Utils.translate('compute.overview.log'),
    Utils.translate('compute.overview.console'),
    Utils.translate('compute.overview.actionLog'),
    Utils.translate('compute.overview.HealthMetrics')
  ] : [
    Utils.translate('compute.overview.overview'),
    Utils.translate('compute.overview.interfaces'),
    Utils.translate('compute.overview.log'),
    Utils.translate('compute.overview.console'),
    Utils.translate('compute.overview.actionLog'),
  ];

  // Create actions dynamically for the instance - matching instance-list pattern
  const getActionSelectType = () => {
    console.log(overviewDetail, "overviewDetails")
    // Check if instance is baremetal
    //const isBaremetal = overviewDetail?.name?.toLowerCase().includes("-baremetal");
    const isBaremetal = overviewDetail?.metadata['instance-type'] === 'baremetal' ? true : false;
    const isRedAction = (id?: string) =>
      id === "hard_reboot" || id === "rebuild_instance";

    const vmIncludeActions: Record<string, boolean> = {
      'update_metadata': isUpdateMetadata,
      'rescue_instance': isRescueInstance,
      'unrescue_instance': isUnrescueInstance,
      'pause_instance': isPauseInstance,
      'unpause_instance': isUnPauseInstance,
      'suspend_instance': isSuspendInstance,
      'resume_instance': isResumeInstance,
      'shelve_instance': isShelveInstance,
      'unshelve_instance': isUnShelveInstance,
      'hard_reboot': isRebootInstance,
      'rebuild_instance': isRebuildInstance
    }

    // Baremetal instances have limited actions
    const baremetalIncludeActions: Record<string, boolean> = {
      // 'attach_interface': isPauseInstance,
      // 'detach_interface': isPauseInstance,
      // 'console': isPauseInstance,
      // 'view_log': isPauseInstance,
      // 'lock_instance': isPauseInstance,
      // 'unlock_instance': isPauseInstance,
      // 'soft_reboot': isPauseInstance,
      // 'stop_instance': isPauseInstance,
      // 'delete_instance': isPauseInstance,
      'update_metadata': isUpdateMetadata,
    }

    // Select appropriate action list based on instance type
    const includeActions = isBaremetal ? baremetalIncludeActions : vmIncludeActions;

    return customActions
      .filter((item: any) => includeActions?.[item])
      .map((item: any) => {
        const label = getLabelById(item, isBaremetal);
        return {
          id: item,
          label: label,
          enabled: true,
          ...(isRedAction(item?.id) && { itemListColor: "#d32f2f" }),
          onClick: () => {
            if (item?.id === 'hard_reboot') {
              setHardRebootModal(true);
            } else {
              doRowAction({ id: item, label: label });
            }
          },
        }
      }
      );
  };

  // Handle single lock - matching image-listing pattern
  const handleSingleApiCall = async (action: any) => {
    try {
      setLoadingOperation(`${action?.label}...`);
      await dispatch(executeInstanceAction({
        serverId: overviewDetails[0]?.id,
        actionData: { "action": action?.id }
      })).unwrap();
      // Show success alert     
      // const sucmessage = `Instance ${overviewDetail?.name} ${action?.label} successfully`;
      navigate(`/compute/instance/`);
      // showAlert(`Instance ${overviewDetail?.name} ${action?.label} successfully`, "success");
      // Refresh the list after successful lock
      // await Promise.resolve(doRefresh());
    } catch (err: any) {
      // If your thunk uses rejectWithValue, unwrap() throws that payload directly.
      const serverMsg =
        err?.detail || err?.error || err?.message || err?.data || err?.statusText;
      showAlert(serverMsg || `Failed to ${action?.label}`, "error");
    } finally {
      setLoadingOperation("");
    }
  };


  // Row action handlers - matching instance-list pattern
  const doRowAction = (action: any) => {
    if (["pause_instance", "confirm_resize", "unrescue_instance", "unpause_instance", "suspend_instance", "resume_instance", "shelve_instance", "unshelve_instance"].includes(action?.id)) {
      handleSingleApiCall(action);
      return;
    }
    try {
      switch (action.id) {
        case "edit_instance":
          setEditInstanceModal(true);
          break;
        case "rescue_instance":
          setRescueOpen(true);
          break;
        case "hard_reboot":
          setHardRebootModal(true);
          break;
        case "update_metadata":
          setEditMetadataModal(true);
          break;
        case "rebuild_instance":
          setRebuildInstanceModal(true);
          break;
        default:
          break;
      }
    } catch (err: any) {
      console.error(err?.message, "err msg");
    }
  };

  // Refresh overview details
  const doRefresh = () => {
    navigate(`/compute/instance/`);
  };

  // Handle hard reboot instance confirmation
  const handleHardRebootInstance = async () => {
    if (!overviewDetail?.id) return;
    try {
      setLoadingOperation("Hard rebooting instance...");
      await dispatch(executeInstanceAction({
        serverId: overviewDetail.id,
        actionData: { "action": "hard_reboot" }
      })).unwrap();
      navigate(`/compute/instance/`);
    } catch (err: any) {
      console.error("Failed to hard reboot instance:", err);
      showAlert(
        err?.message || "Failed to hard reboot instance",
        "error"
      );
    } finally {
      setLoadingOperation("");
      setHardRebootModal(false);
    }
  };

  const subTabConfig = [
    // --- DETAILS ---
    {
      label: Utils.translate('compute.overview.details'),
      render: () => (
        <DetailTabPanel
          rows={[
            [Utils.translate('compute.overview.name'), overviewDetail?.name],
            [Utils.translate('compute.overview.id'), overviewDetail?.id],
            [Utils.translate('compute.overview.description'), overviewDetail?.description || "-"],
            [Utils.translate('compute.overview.projectId'), overviewDetail?.project_id],
            [Utils.translate('common.status'), overviewDetail?.status],
            [Utils.translate('compute.overview.availabilityZone'), overviewDetail?.availability_zone || "-"],
            [Utils.translate('compute.overview.createdAt'), overviewDetail?.created || "-"],
            [Utils.translate('compute.overview.locked'), overviewDetail?.locked || "-"],
            [Utils.translate('common.age'), overviewDetail?.age || "-"],
          ]}
          columns={8}
        />
      )
    },

    // --- FAULT TAB (Only if fault exists) ---
    overviewDetail?.fault && {
      label: Utils.translate('compute.overview.fault'),
      render: () => (
        <DetailTabPanel
          rows={[
            [Utils.translate('compute.overview.code'), overviewDetail.fault.code || "-"],
            [Utils.translate('compute.overview.created'), overviewDetail.fault.created || "-"],
            [Utils.translate('compute.overview.faultDetails'), overviewDetail.fault.deatils || "-"],
            [Utils.translate('compute.overview.message'), overviewDetail.fault.message || "-"],
          ]}
          columns={8}
        />
      )
    },

    // --- SPECS TAB ---
    {
      label: Utils.translate('compute.overview.specs'),
      render: () =>
        overviewDetail?.specs ? (
          <DetailTabPanel
            rows={[
              [Utils.translate('compute.overview.flavorName'), overviewDetail.specs.flavor_name],
              [Utils.translate('compute.overview.ram'), `${overviewDetail.specs.ram}`],
              [Utils.translate('compute.overview.disk'), `${overviewDetail.specs.disk}`],
              [Utils.translate('compute.overview.vcpus'), overviewDetail.specs.vcpus],
            ]}
            columns={8}
          />
        ) : (
          <Typography>{Utils.translate('compute.overview.noSpecsData')}</Typography>
        )
    },

    // --- IP ADDRESSES ---
    {
      label: Utils.translate('compute.overview.ipAddress'),
      render: () =>
        overviewDetail?.ip?.length ? (

          <DetailTabPanel
            rows={overviewDetail.ip.map(item => [
              Utils.translate(`${item.network_name}`),
              <>
                {item.ipv4 || ''}
                <br />
                {item.ipv6 || ''}
              </>
            ])}
            columns={8}
          />
        ) : (
          <Typography>{Utils.translate('compute.overview.noIpsFound')}</Typography>
        )
    },

    // --- SECURITY GROUPS ---
    ...(isSecurityGroupTab) ? [{
      label: Utils.translate('compute.overview.securityGroups'),
      render: () =>
        overviewDetail?.security_groups?.length && isSecurityGroupTabList ? (

          <DetailTabPanel
            rows={overviewDetail.security_groups.map(group => [
              Utils.translate(`${group.name}`),
              group.rules?.map((rule, idx) => (
                <span key={idx}>{rule}<br /></span>
              ))
            ])}
            columns={8}
          />
        ) : (
          <Typography>{Utils.translate('compute.overview.noSecurityGroups')}</Typography>
        )
    }] : [],

    // --- METADATA ---
    ...(isMetaDataTab) ? [{
      label: Utils.translate('compute.overview.metadata'),
      render: () =>
        overviewDetail?.metadata ? (
          <DetailTabPanel
            rows={Object.entries(overviewDetail.metadata).map(([key, val]) => {
              return [
                key.replace("_", " "),
                key === 'image_name' && overviewDetail?.metadata?.image_id ? (
                  <span>
                    <a
                      role="button"
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/compute/images/details/${overviewDetail?.metadata?.image_id}`);
                      }}
                      style={{ color: "#1976d2", textDecoration: "none" }}
                    >
                      {val}
                    </a>
                  </span>
                ) : (val || "-")
              ];
            })}
            columns={8}
          />
        ) : (
          <Typography>{Utils.translate('compute.overview.noMetadata')}</Typography>
        )
    }] : [],

    // --- VOLUMES ---
    {
      label: Utils.translate('compute.overview.volumeAttached'),
      render: () =>
        overviewDetail?.volumes?.attachments?.length ? (
          <DetailTabPanel
            rows={overviewDetail?.volumes?.attachments?.map((attachment: any, idx: number) => {
              return [
                `${Utils.translate('compute.overview.volume')} ${idx + 1}`,
                <span>
                  {attachment?.volume_id ? (
                    <a
                      role="button"
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/storage/alpha-block-storage/volumes/details/${attachment?.volume_id}`);
                      }}
                      style={{ color: "#1976d2", textDecoration: "none" }}
                    >
                      {attachment?.volume_name}
                    </a>
                  ) : (
                    attachment?.volume_name
                  )}
                  {attachment?.device && ` on ${attachment.device}`}
                </span>
              ];
            })}
            columns={8}
          />

          //      <DetailTabPanel
          //   rows={overviewDetail.volumes.volumes.map((volume: any, idx: number) => {
          //     let name = '';
          //     let path = '';

          //     // Check if volume is a string or an object
          //     if (typeof volume === 'string') {
          //       [name, path] = volume.split(" on ");
          //     } else if (volume && typeof volume === 'object') {

          //       name = volume.name || '';
          //       path = volume.path || '';
          //     }

          //     return [
          //       `${Utils.translate('compute.overview.volume')} ${idx + 1}`,
          //       <span>
          //         <a
          //           href="#"
          //           onClick={(e) => {
          //             e.preventDefault();
          //           }}
          //           style={{ color: "#1976d2", textDecoration: "none" }}
          //         >
          //           {name}
          //         </a>
          //         {path && ` on ${path}`}
          //       </span>
          //     ];
          //   })}
          //   columns={8}
          // />

        ) : (
          <Typography>{Utils.translate('compute.overview.noVolumesAttached')}</Typography>
        )
    },
  ].filter(Boolean); // removes undefined if fault doesn't exist

  return (
    <>
      <ECPBackdrop
        statusText={loadingOperation || 'Loading...'}
        open={overviewStatus === 'loading' || loadingOperation !== '' ? true : false}
      />

      {/* //Breadcrumb- to be moved to app.tsx*/}
      <ECPGrid size={12}>
        <ECPGrid container size={12} columns={12} >
          <ECPGrid container size={10} columns={10}
            sx={{ justifyContent: "flex-start" }}>

            <ECPBreadcrumb
              pathname={`/compute/instance/${currentItem}`}
              onNavigate={(path: any) => navigate(path)} />
          </ECPGrid>


          <ECPGrid container size={2} columns={2}
            sx={{
              justifyContent: "flex-end",
              alignItems: "center"
            }}>
            {isSplitBtnEnable &&
              <div className="action-btn-wrapper">
                <ECPSplitButtonV2
                  // label={overviewDetail?.name?.toLowerCase().includes("-baremetal") ? "Edit Baremetal" : "Edit Instance"}
                  label={overviewDetail?.metadata['instance-type'] === 'baremetal' ? "Edit Baremetal" : "Edit Instance"}
                  onMainBtnClick={() => {
                    const label = overviewDetail?.metadata['instance-type'] === 'baremetal' ? "Edit Baremetal" : "Edit Instance";
                    doRowAction({ id: "edit_instance", label: label });
                  }}

                  sx={{
                    "& .MuiButtonBase-root": {
                      background: "#0B6FE2 !important", color: '#FFFFFF !important'
                    }
                  }}
                  actions={getActionSelectType()}
                  startIcon
                  size="small"
                  variant="outlined"
                  iconName='ArrowDropDown'
                  disabled={!isSplitBtnEnable}
                  mainBtnDisabled={!isEditInstance}
                  // moreActionDisabled={overviewDetail?.name?.toLowerCase().includes("-baremetal") ? true : !isMoreActionBtnDisable}
                  moreActionDisabled={!isMoreActionBtnDisable}
                />
              </div>}
          </ECPGrid>

          {/* divider */}
          <ECPGrid size={12} >
            <ECPDivider variant="fullWidth" />
          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Detail Section - reusable code start here */}
      <ECPGrid size={12} sx={{
        alignItems: "stretch", backgroundColor: "#f5f5f5",
        marginLeft: { laptop: '-16px', desktop: '-24px', monitorL: '-24px', monitorXL: '-32px' },
        paddingLeft: { laptop: '16px', desktop: '24px', monitorL: '24px', monitorXL: '32px' },
        width: { laptop: 'calc(100% + 16px)', desktop: 'calc(100% + 24px)', monitorL: 'calc(100% + 24px)', monitorXL: 'calc(100% + 32px)' },
        marginTop: { laptop: '-16px', desktop: '-16px', monitorL: '-24px', monitorXL: '-24px' },
        height: "calc(100vh - 205px)",
        overflow: "hidden",
        fontFamily: "poppins"
      }}>
        <ECPGrid container columns={12} sx={{ alignItems: "stretch", height: "100%" }}>
          <ECPGrid size={2}
            sx={{
              borderRight: 1,
              height: "100%",
              borderColor: "divider",
              boxShadow: "2px 0 4px rgba(0, 0, 0, 0.1)",
              paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' },
            }}>
            <Tabs
              value={mainTab}
              onChange={handleMainChange}
              orientation="vertical" sx={{ height: "100%" }}
            >
              {mainTabs.map((label, index) => (
                <Tab key={index} label={label} {...primaryTabProps(index)} sx={{
                  justifyContent: "flex-start",
                  alignItems: "stretch",
                  marginBottom: "4px",
                  borderRadius: "4px 0 0 4px",
                  textTransform: "none",
                  textAlign: "left",
                }} />
              ))}
            </Tabs>
          </ECPGrid>


          <ECPGrid size={10} sx={{ backgroundColor: "#ffffff", height: "100%" }}>
            <TabPanel value={mainTab} index={0}>

              {overviewDetails.length > 0 && (
                <ECPGrid container columns={10} sx={{
                  alignItems: "stretch", height: "100%", font: "poppins"
                }}>

                  <ECPGrid size={2} sx={{
                    borderRight: 1, height: "100%",
                    borderColor: "divider", paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' }
                  }}>
                    <Tabs value={subTab} onChange={handleSubChange} orientation="vertical"
                      sx={{
                        height: "100%",
                        alignItems: "space-around",
                      }}
                    >
                      {subTabConfig.map((tab: any, index) => (
                        <Tab key={index} label={tab.label}
                          sx={{
                            alignItems: "stretch",
                            justifyContent: "flex-start",
                            marginBottom: "4px",
                            borderRadius: "4px 0 0 4px",
                            textTransform: "none",
                            textAlign: "left"
                          }}
                        />
                      ))}
                    </Tabs>

                  </ECPGrid>


                  <ECPGrid size={8} sx={{ paddingTop: { laptop: '16px', desktop: '16px', monitorL: '24px', monitorXL: '24px' } }}>
                    {subTabConfig.map((tab: any, index) => (
                      <TabPanel value={subTab} index={index} key={index} >
                        {tab.render()}
                      </TabPanel>
                    ))}
                  </ECPGrid>

                </ECPGrid>
              )}

            </TabPanel>
            {/* different main's Tab panel */}
            {isInterfaceTab && <TabPanel value={mainTab} index={1}>
              <InstanceInterfaces
                instanceId={instanceId}
                securityGroups={overviewDetail?.security_groups}
                customActions={customActions}
              />
            </TabPanel>}
            <TabPanel value={mainTab} index={2}>

              <ECPGrid container columns={12} sx={{
                alignItems: "stretch", height: "100%", font: "poppins"
              }}>
                <ECPGrid size={12} sx={{ mt: 1 }}>
                  <Log instanceId={instanceId} />
                </ECPGrid>
              </ECPGrid>
            </TabPanel>

            {isConsoleTab && <TabPanel value={mainTab} index={3}>
              <ECPGrid container columns={12} sx={{
                alignItems: "stretch", height: "100%", font: "poppins"
              }}>
                <ECPGrid size={12} sx={{ m: 1 }}>
                  <Console instanceId={instanceId} />
                </ECPGrid>
              </ECPGrid>
            </TabPanel>}

            {isActionTab && <TabPanel value={mainTab} index={4}>
              <ActionLog instanceId={instanceId} />
            </TabPanel>
            }

            {HealthMetrix &&
              <TabPanel value={mainTab} index={5}>
                <Monitoring instanceId={instanceId} instanceName={overviewDetail?.name} volumesAttched={overviewDetail?.volumes?.attachments?.length} />
              </TabPanel>
            }


          </ECPGrid>
        </ECPGrid>
      </ECPGrid>

      {/* Hard Reboot Instance Confirmation Modal */}
      <ConfirmActionModal
        isOpen={hardRebootModal}
        handleConfirm={handleHardRebootInstance}
        handleModalClose={() => {
          setHardRebootModal(false);
        }}
        title="Confirm Hard reboot Instance"
        message={`You have selected "${overviewDetail?.name || 'this instance'}". Please confirm your selection. Restarted instances will lose any data not saved in Persistent Storage.`}
        confirmButtonText="Hard Reboot instance"
        cancelButtonText="Cancel"
        confirmButtonStyle={{
           width:"auto",
          backgroundColor: "#D81C35",
          color: "#FFFFFF",
          "&:hover": {
            backgroundColor: "#B71C1C"
          }
        }}
        cancelButtonStyle={{
           width:"auto",
          borderColor: "#003560",
          color: "#003560",
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: "#002744",
            color: "#002744",
            backgroundColor: "#0035600A"
          }
        }}
      />

      {/* Edit Instance Metadata Modal */}
      <EditInstanceMetaDataModal
        isOpen={editMetadataModal}
        handleModalClose={() => {
          setEditMetadataModal(false);
        }}
        instanceId={overviewDetail?.id || instanceId}
        metadataSelection={overviewDetail?.metadata || {}}
        showAlert={showAlert}
        doRefresh={doRefresh}
      />

      {/* Rebuild Instance Modal */}
      <RebuildInstanceModal
        isOpen={rebuildInstanceModal}
        handleModalClose={() => {
          setRebuildInstanceModal(false);
        }}
        instanceId={overviewDetail?.id || instanceId}
        instanceName={overviewDetail?.name}
        showAlert={showAlert}
        doRefresh={doRefresh}
      />

      {/* Edit Instance Modal */}
      <EditInstanceModal
        isOpen={editInstanceModal}
        handleModalClose={() => {
          setEditInstanceModal(false);
        }}
        instanceId={overviewDetail?.id || instanceId}
        instanceName={overviewDetail?.name}
        instanceDescription={overviewDetail?.description}
        isInstanceType={getInstanceType()}
        showAlert={showAlert}
        doRefresh={doRefresh}
      />

      {/* Rescue Instance Modal */}
      <RescueInstanceModal
        isOpen={isRescueOpen}
        handleModalClose={() => setRescueOpen(false)}
        instanceId={overviewDetail?.id || instanceId}
        instanceName={overviewDetail?.name}
        showAlert={showAlert}
        doRefresh={doRefresh}

      />

      {/* Alert */}
      {!loadingOperation && alert.message && (
        <ECPSnackbar
          open={true}
          autoHideDuration={30000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        // onClose={handleClose}
        >
          <ECPAlert
            severity={alert.type || "info"}
            message={alert.message}
          />

        </ECPSnackbar>
      )}
    </>
  );

};

export default ComputeInstanceDetails;
