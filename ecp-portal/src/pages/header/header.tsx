import { useNavigate } from "react-router-dom";
import "./header.scss";
import TabSection from "../tab-section/tab-section";
import { useEffect, useState, useMemo } from "react";
import { ECPHeader, ECPGrid, ECPBackdrop, ECPDialog, ECPButton } from "ecp-design-system";
import { store } from "ecp-store/store";
import { useDispatch, useSelector } from "ecp-store/AppProvider";
import { logoutUserAction } from "../../slices/ecp-logout-slice";
import { clearStateExceptLogin } from "../../utils/selective-state-reset";
import SettingsDialog from "../settings/settingDialog/settingDialog";
import HeaderMenu, { mainTabs } from "../header-menu/header-menu-template";
import { resetTabsToDashboard } from "../../slices/tab-section-slice";
import api from "ecp-store/api";
import {
  resetUserInfo,
  updateSelectedProject,
} from "../../slices/ecp-login-slice";
import { downloadRCFile } from "../../slices/download-rc-file-slice";
import { clearTimer } from "../../utils/sessionManager";
import { fetchPermission } from "../../slices/permission-check-slice";

// Import all reset actions (same as TabSection)
import { resetUnsavedFormInfo, resetActiveTabNumber, resetsetStepsInfo } from "ecp-compute/launch-instance-silce";
import { resetUnsavedImgFormInfo } from "ecp-compute/image-list-slice";
import { resetUnsavedClusterFormInfo } from "ecp-compute/cluster-list-slice";
import { resetUnsavedClusterTemplateFormInfo } from "ecp-compute/cluster-template-slice";
import { resetUnsavedStackFormInfo, resetUnsavedConfigaration } from "ecp-network/launch-stack-slice";
import { resetValidateStack } from "ecp-network/stack-suspend-slice";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  type RootState = ReturnType<typeof store.getState>;
  const storeData = useSelector((state: RootState) => state);
  const authData = storeData?.loginReducer?.items;
  const logoutStatus = useSelector(
    (state: RootState) => state.logoutReducer.status
  );
  const storedlocalStorageData = localStorage.getItem('userAuthData');
  const downloadStatus = useSelector(
    (state: RootState) => state.downloadRCFileReducer.status
  );
  const [selectedProject, setSelectedProject] = useState<any>();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);

  // Get unsaved changes from Redux store
  const unsavedChangesMap = useSelector((state: RootState) => state.unsavedChangesReducer);
  const tabManager = useSelector((state: RootState) => state?.tabManagerReducer);
  const tabList = tabManager?.tabs;

  // State for project switch confirmation dialog
  const [projectSwitchDialogOpen, setProjectSwitchDialogOpen] = useState(false);
  const [pendingProject, setPendingProject] = useState<any>(null);
  const [tabsWithUnsavedChanges, setTabsWithUnsavedChanges] = useState<Array<{ id: string; name: string }>>([]);

//checking for monitoring Status in header
      const storedUserAuthData = localStorage.getItem('userAuthData');
      const localAuthData = storedUserAuthData ? JSON.parse(storedUserAuthData) : null;
      
      // Use Redux first, fallback to localStorage
      const SelectedProject = authData?.selected_project?.name || localAuthData?.selected_project?.name || '';
  
  
  
      const projectListData = useSelector((state: RootState) => 
        state.loginReducer.items?.projects)
  
      const currentProjectDetails = projectListData?.find((item: any) => item.name === SelectedProject);
      const currentProjectMetadata = currentProjectDetails?.metadata;
      const MonitoringEnabled = currentProjectMetadata && Object.keys(currentProjectMetadata).length


        //checking admin permission-for showing users and groups in menu
  const keystonePermissionList = useSelector((state: RootState) => state?.permissionCheckReducer?.keystonePermissionList);
  const userPermissionData = JSON.parse(localStorage.getItem("userPermission") as any)?.find((el: any) => el.service === 'keystone');
  const permissionList = keystonePermissionList ? keystonePermissionList : userPermissionData;


    const groupsListAllowed = permissionList?.allowed_rules?.includes("identity:create_group");
    const usersListAllowed = permissionList?.allowed_rules?.includes("identity:create_user");

  const handleOpenSettings = () => {
    setSettingsOpen(true);
  }

  const handleCloseSettings = () => {
    setSettingsOpen(false);
  }

  const handleOpenAdminMenu = () => {
    setAdminMenuOpen((prev) => !prev);
  }

  const handleCloseAdminMenu = () => {
    setAdminMenuOpen(false);
  }

  // Function to get tab name from tab ID
  const getTabNameFromId = (tabId: string) => {
    const tabManager = storeData?.tabManagerReducer;
    const tab = tabManager?.tabs?.find((t: any) => t.id === tabId);
    return tab ? tab.name : null;
  };

  // Function to check for unsaved changes (only for project switch)
  const getTabsWithUnsavedChanges = () => {
    const tabsWithChanges: Array<{ id: string; name: string }> = [];

    // Only check Redux unsavedChangesMap
    if (unsavedChangesMap) {
      Object.entries(unsavedChangesMap).forEach(([tabId, tabData]: [string, any]) => {
        if (tabData?.hasUnsavedChanges === true) {
          const tabName = getTabNameFromId(tabId);
          // Only add if we have a valid tab name
          if (tabName) {
            tabsWithChanges.push({
              id: tabId,
              name: tabName
            });
          }
        }
      });
    }

    if (tabsWithChanges.length === 0) {
      console.log('[Unsaved Check] No unsaved changes detected');
    } else {
      console.log(`[Unsaved Check] Total tabs with unsaved changes: ${tabsWithChanges.length}`);
    }

    return tabsWithChanges;
  };

  // Function to clear all unsaved data and reset Redux states
  const clearAllUnsavedData = () => {

    // Reset all Redux states (same as TabSection's performCloseTab)
    // Launch Instance
    dispatch(resetUnsavedFormInfo());
    dispatch(resetActiveTabNumber());
    dispatch(resetsetStepsInfo());

    // Images (Create and Edit)
    dispatch(resetUnsavedImgFormInfo());

    // Clusters
    dispatch(resetUnsavedClusterFormInfo());

    // Cluster Templates (Create and Edit)
    dispatch(resetUnsavedClusterTemplateFormInfo());

    // Stack
    dispatch(resetValidateStack());
    dispatch(resetUnsavedStackFormInfo());
    dispatch(resetUnsavedConfigaration());

    // Clear unsaved form info from localStorage
    const unsavedKeys = [
      'unsavedFormInfo',
      'unsavedImgFormInfo',
      'unsavedClusterFormInfo',
      'unsavedClusterTemplateFormInfo',
      'unsavedStackFormInfo',
      'unsavedConfigaration'
    ];

    unsavedKeys.forEach(key => {
      localStorage.removeItem(key);
    });

    // Clear all tab data from localStorage
    const tabKeys = Object.keys(localStorage).filter(key => key.startsWith('tab-'));
    tabKeys.forEach(key => {
      localStorage.removeItem(key);
    });

  };

  // userdata after page refresh or url copying to another tab if not coming from reducer it can detect from localStorage
  const userAuthData = !Array?.isArray(authData) ? authData : JSON.parse(storedlocalStorageData as any);

  const isShowAdmin = (() => {
    try {
      const data = localStorage.getItem('userAuthData');
      return data ? JSON.parse(data)?.isAdmin === true : false;
    } catch {
      return false;
    }
  })();

  // Build flat search list from the new menu structure for ECPHeader search
  const searchMenuItems = useMemo(() => {
    const items: any[] = [];
    mainTabs.forEach((tab) => {
      if (tab.id === 'favourites') return;
      // Direct-link tab (e.g. Metering) — admin only
      if (!tab.items && !tab.subTabs && tab.url) {
        if (isShowAdmin) {
          items.push({ name: tab.label, menuName: 'Metering', url: tab.url, newTab: tab.newTab, isAdmin: true });
        }
        return;
      }
      // Admin-only tabs
      const isAdminOnlyTab = tab.id === 'system' || tab.id === 'instanceha';
      if (isAdminOnlyTab && !isShowAdmin) return;
      if (tab.hasSubTabs && tab.subTabs) {
        tab.subTabs.forEach((subTab) => {
          subTab.items.forEach((item) => {
            if (item.isAdmin && !isShowAdmin) return;
            items.push({
              name: item.label,
              menuName: item.isAdmin ? `${subTab.label} (Admin)` : `${subTab.label} (Project)`,
              url: item.url,
              newTab: item.newTab,
              isAdmin: item.isAdmin,
            });
          });
        });
      } else if (tab.items) {
        tab.items.forEach((item) => {
          if (item.isAdmin && !isShowAdmin) return;
          items.push({
            name: item.label,
            menuName: item.isAdmin ? `${tab.label} (Admin)` : `${tab.label} (Project)`,
            url: item.url,
            newTab: item.newTab,
            isAdmin: item.isAdmin,
          });
        });
      }
    });
    return items;
  }, [isShowAdmin]);

  useEffect(() => {
    if (logoutStatus === "succeeded") {
      dispatch(resetUserInfo());
      clearAllUnsavedData();
      localStorage.clear();
      navigate("/");
    }
  }, [logoutStatus === "succeeded"]);

  const navigateToMenuPage = (event: any) => {
    navigate(event?.url);
  };

  const handleLogout = () => {
    clearTimer();
    dispatch(logoutUserAction());
  };

  const downloadRcFile = () => {
    dispatch(downloadRCFile());
  };

  const handleResetMenu = async (projectData?: any) => {
    try {
      const projectToUse = projectData || selectedProject;
      const response = await api.post("/auth/scope", projectToUse, {
        headers: { "Content-Type": "application/json;charset=utf-8" },
      });

      if (response.status === 200) {
        // UPDATE PROJECT
        const fullProj = userAuthData?.projects?.find(
          (p: any) => p.id === projectToUse.project_id || p.name === projectToUse.project_name
        );
        const updatedProject = fullProj || {
          name: projectToUse.project_name,
          id: projectToUse.project_id,
        };
        dispatch(updateSelectedProject(updatedProject));
        if (updatedProject.metadata) {
          try {
            localStorage.setItem("dbMonitoringMetadata", JSON.stringify(updatedProject.metadata));
          } catch (e) {
            console.error("Error setting dbMonitoringMetadata:", e);
          }
        }

        // RESET TABS TO DASHBOARD ONLY (keeps dashboard tab open)
        dispatch(resetTabsToDashboard());

        // CLEAR STATE (except login) - only if there were other tabs
        if (tabList?.length > 1) {
          await clearStateExceptLogin();
        }

        // NAVIGATE TO DASHBOARD
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Error changing project scope:", error);
    }
  };

  const handleSelectProject = async (data: any) => {
    if (data?.id && data?.name) {
      const newProject = { project_name: data.name, project_id: data.id };

      // Check for unsaved changes before switching project
      const tabsWithChanges = getTabsWithUnsavedChanges();

      if (tabsWithChanges.length > 0) {
        // Store the pending project and show confirmation dialog
        setPendingProject(newProject);
        setTabsWithUnsavedChanges(tabsWithChanges);
        setProjectSwitchDialogOpen(true);
        return;
      }

      setSelectedProject(newProject);
      if (data?.metadata) {
        try {
          localStorage.setItem("dbMonitoringMetadata", JSON.stringify(data.metadata));
        } catch (e) {
          console.error("Error setting dbMonitoringMetadata:", e);
        }
      }
      localStorage.setItem(
        "userAuthData",
        JSON.stringify({
          ...userAuthData,
          selected_project: data,
        })
      );
      await handleResetMenu(newProject);
      dispatch(fetchPermission());
    }
  };

  // Handle project switch confirmation
  const handleProjectSwitchConfirm = async () => {
    setProjectSwitchDialogOpen(false);

    // Clear all unsaved data and reset Redux states
    clearAllUnsavedData();

    if (pendingProject) {
      setSelectedProject(pendingProject);
      await handleResetMenu(pendingProject);
      dispatch(fetchPermission());
      setPendingProject(null);
    }
  };

  const handleProjectSwitchCancel = () => {
    setProjectSwitchDialogOpen(false);
    setPendingProject(null);
    setTabsWithUnsavedChanges([]);
  };

  return (
    <>
      {downloadStatus === "loading" ? (
        <ECPGrid size={12}>
          <ECPBackdrop
            statusText={
              downloadStatus === "loading" ? "Downloading" : "Loading"
            }
            open={downloadStatus === "loading" ? true : false}
          />
        </ECPGrid>
      ) : null}
      <ECPHeader
        navigateToMenuPage={navigateToMenuPage}
        handleLogout={handleLogout}
        projectList={userAuthData?.projects}
        selectedProject={userAuthData?.selected_project}
        resetHeaderMenu={handleResetMenu}
        handleSelectProject={handleSelectProject}
        downloadRcFile={downloadRcFile}
        handleOpenSettings={handleOpenSettings}
        onOpenAdminMenu={handleOpenAdminMenu}
        onCloseAdminMenu={handleCloseAdminMenu}
        domainName={userAuthData?.domain_name}
        username={userAuthData?.username}
        searchMenuItems={searchMenuItems}
        MonitoringEnabled ={MonitoringEnabled}
        groupsListAllowed={groupsListAllowed}
        usersListAllowed={usersListAllowed}

      />
      <SettingsDialog open={settingsOpen} onClose={handleCloseSettings} />
      <HeaderMenu open={adminMenuOpen} onClose={handleCloseAdminMenu} />
      <TabSection />

      {/* Project Switch Confirmation Dialog */}
      <ECPDialog
        open={projectSwitchDialogOpen}
        title="Unsaved Changes Detected"
        className="project-switch-dialog"
        body={
          <div>
            <p>The following tabs have unsaved changes:</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '16px', maxHeight: '200px', overflowY: 'auto' }}>
              {tabsWithUnsavedChanges.map((tab, index) => (
                <li key={tab.id || index} style={{ fontWeight: 'bold', color: '#d32f2f', marginBottom: '4px' }}>
                  {tab.name}
                </li>
              ))}
            </ul>
            <p>If you switch projects now, all unsaved progress in these tabs will be lost.</p>
            <p><strong>Are you sure you want to proceed?</strong></p>
          </div>
        }
        actions={
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', padding: '16px' }}>
            <ECPButton
              onClick={handleProjectSwitchConfirm}
              label="SWITCH PROJECT"
              variant="outlined"
              color="error"
            />
            <ECPButton
              onClick={handleProjectSwitchCancel}
              label="CANCEL"
              variant="contained"
              sx={{ background: 'rgb(0, 129, 167)', color: 'white' }}
            />
          </div>
        }
      />
    </>
  );
};

export default Header;