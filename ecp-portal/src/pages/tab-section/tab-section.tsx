//@ts-nocheck
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { store } from 'ecp-store/store';
import { useSelector, useDispatch } from "ecp-store/AppProvider";
import { useNavigate, useLocation } from 'react-router-dom';
import { setTabInfo } from "../../slices/tab-info-slice";
import { resetUnsavedFormInfo, resetActiveTabNumber, resetsetStepsInfo } from "ecp-compute/launch-instance-silce";
import { resetUnsavedImgFormInfo } from "ecp-compute/image-list-slice";
import { resetUnsavedClusterFormInfo } from "ecp-compute/cluster-list-slice";
import { resetKeyPairList } from "ecp-compute/key-pair-list-slice";
import { resetUnsavedClusterTemplateFormInfo } from "ecp-compute/cluster-template-slice";
import { resetUnsavedStackFormInfo, resetUnsavedConfigaration } from "ecp-network/launch-stack-slice";
import { resetValidateStack } from "ecp-network/stack-suspend-slice";
import { resetVolumeList } from "ecp-storage/volume-list-slice";
import { resetVolumeSnapshotList } from "ecp-storage/volume-snapshot-slice";
import { resetImageList } from "ecp-store/glance-slice";
import { restDiskFormatList } from "ecp-storage/volume-action-slice";
import {
    resetVolumeTypesStatus,
    resetAvailabilityZonesStatus,
    resetVolumeGroupList,
} from "ecp-storage/volume-group-list-slice";
import { resetInstanceList } from "ecp-compute/compute-list-slice";
import { resetSecurityGroupList } from "ecp-network/security-groups-list";
import { resetNetworkList } from "ecp-network/network-list-slice";
import { resetNetworkRouterList } from "ecp-network/network-topology-slice";
import { resetLoadBalancersList } from "ecp-network/load-balancers-list-slice"
import { resetFloatingIpsList } from "ecp-network/floating-ips-list-slice"
import { resetStackList } from "ecp-network/stack-list-slice"
import { resetSharesList } from "ecp-storage/shares-list-slice"
import { unregisterTab, selectTabsWithUnsavedChanges } from "ecp-store/unsaved-changes-slice";
import { waitForStoreRestoration } from "../../utils/store-persistence-manager";

import Router from "../../routes/router";
import {
    addOrActivateTab,
    activateTab,
    closeTab,
    updateTabUrl,
    updateTabState,
    initializeTabsFromStorage,
    reorderTabs,
    type Tab
} from "../../slices/tab-manager-slice";
import './tab-section.scss'
import {
    ECPIcon,
    ECPDynamicTabs,
    ECPDynamicTab,
    ECPTabContextMenu,
    UnsavedChangesDialog,
    ECPDialog,
    ECPButton
} from "ecp-design-system";
import AppErrorBoundary from '../../error-boundary';
// Accessibility helper function
function a11yProps(index: number) {
    return {
        id: `ecp-tab-${index}`,
        'aria-controls': `ecp-tabpanel-${index}`,
    };
}

const TabSection = React.memo(() => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    type RootState = ReturnType<typeof store.getState>;
    // Get tab data from store
    const tabManager = useSelector((state: RootState) => state.tabManagerReducer);
    const tabList = tabManager.tabs;
    const activeTabId = tabManager.activeTabId;

    // Only select unsaved changes when needed - use memo to prevent unnecessary re-renders
    const unsavedChangesMap = useSelector((state: RootState) => state.unsavedChangesReducer);

    // Memoized function to check unsaved changes for specific tabs
    const getTabsWithUnsavedChanges = useCallback((tabsToCheck: Tab[]) => {
        return tabsToCheck.filter(tab => {
            const hasChanges = unsavedChangesMap[tab.id]?.hasUnsavedChanges === true;
            return hasChanges;
        }).map(tab => ({ id: tab.id, name: tab.name }));
    }, [unsavedChangesMap]);

    const [draggedTab, setDraggedTab] = useState<string | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const [contextAnchorEl, setContextAnchorEl] = useState<HTMLElement | null>(null);
    const [contextTab, setContextTab] = useState<Tab | null>(null);

    // State for single tab close confirmation dialog
    const [closeDialogOpen, setCloseDialogOpen] = useState(false);
    const [pendingCloseTab, setPendingCloseTab] = useState<{ tabId: string; tab: Tab } | null>(null);

    // State for multiple tabs close confirmation dialog
    const [closeAllDialogOpen, setCloseAllDialogOpen] = useState(false);
    const [closeAllOthersDialogOpen, setCloseAllOthersDialogOpen] = useState(false);
    const [tabsWithUnsavedChanges, setTabsWithUnsavedChanges] = useState<Array<{ id: string; name: string }>>([]);
    const [closeAction, setCloseAction] = useState<'all' | 'others' | null>(null);
    const [contextTabForAction, setContextTabForAction] = useState<Tab | null>(null);

    // Refs to prevent infinite loops
    const isInitializedRef = useRef(false);
    const isUpdatingFromStorageRef = useRef(false);
    const lastPathnameRef = useRef(location.pathname);
    const lastTabListLengthRef = useRef(tabList.length);
    const isCheckingUnsavedRef = useRef(false);

    useEffect(() => {
        const handleScrollToTop = () => {
            scrollRef.current?.scrollTo({ top: 0 });
        }

        window.addEventListener("PARENT_SCROLL_TO_TOP", handleScrollToTop);
        return () => {
            window.removeEventListener("PARENT_SCROLL_TO_TOP", handleScrollToTop);
        }
    }, []);

    // Initialize tabs from localStorage - wait for store restoration
    useEffect(() => {
        if (isInitializedRef.current) return;

        const initializeTabs = async () => {
            // Wait for store restoration to complete before tab initialization
            await waitForStoreRestoration();
            const savedTabs = localStorage.getItem('ecp-portal-tabs');
            if (tabList.length === 0) {
                if (savedTabs) {
                    try {
                        const parsedTabs = JSON.parse(savedTabs);
                        if (parsedTabs && Array.isArray(parsedTabs) && parsedTabs.length > 0) {
                            isUpdatingFromStorageRef.current = true;
                            dispatch(initializeTabsFromStorage(parsedTabs));
                            setTimeout(() => {
                                isUpdatingFromStorageRef.current = false;
                            }, 100);
                            isInitializedRef.current = true;
                            return;
                        }
                    } catch (error) {
                        console.warn('Failed to parse saved tabs from localStorage:', error);
                    }
                }

                dispatch(addOrActivateTab({
                    name: 'Dashboard',
                    url: '/dashboard'
                }));
            } else {
                try {
                    if (tabList && Array.isArray(tabList) && tabList.length > 0) {
                        dispatch(initializeTabsFromStorage(tabList));
                        setTimeout(() => {
                            isUpdatingFromStorageRef.current = false;
                        }, 100);
                        isInitializedRef.current = true;
                        return;
                    }
                } catch (error) {
                    console.warn('Failed to parse saved tabs from localStorage:', error);
                }
            }
            isInitializedRef.current = true;
        };
        initializeTabs();
    }, [dispatch, tabList.length]);

    // Save tabs to localStorage - only when tabs change significantly
    useEffect(() => {
        if (isUpdatingFromStorageRef.current) return;

        // Only save if tab IDs changed (new tab added/removed) or active tab changed
        const currentTabIds = tabList.map(t => t.id).join(',');
        const lastTabIds = lastTabListLengthRef.current !== tabList.length ? '' : '';

        if (lastTabListLengthRef.current !== tabList.length) {
            localStorage.setItem('ecp-portal-tabs', JSON.stringify(tabList));
            lastTabListLengthRef.current = tabList.length;
        }
    }, [tabList]);

    // Handle URL pattern and create/activate tabs - only on pathname change
    useEffect(() => {
        if (isUpdatingFromStorageRef.current) return;
        if (lastPathnameRef.current === location.pathname) return;

        lastPathnameRef.current = location.pathname;

        const pathname = location.pathname;
        const pathSegments = pathname.split('/').filter(segment => segment !== '');

        if (pathSegments.length >= 2) {
            const mfe = pathSegments[0];
            let tabname = pathSegments[1];

            if (mfe === 'storage' && pathSegments.length >= 3) {
                tabname = pathSegments[2];
            }

            const tabDisplayName = tabname.split(/[-_\s]+/).map(word =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            ).join(' ');

            dispatch(addOrActivateTab({
                name: tabDisplayName.replace('-', ' '),
                url: pathname
            }));
        } else if (pathname === '/dashboard') {
            dispatch(addOrActivateTab({
                name: 'Dashboard',
                url: '/dashboard'
            }));
        }
    }, [location.pathname, dispatch]);

    // Sync current route with active tab state
    const isSameOrSubPath = (pathname: string, base: string): boolean => {
        if (!base) return false;
        return pathname === base || pathname.startsWith(base.endsWith('/') ? base : `${base}/`);
    };

    useEffect(() => {
        if (activeTabId && location.pathname && !isUpdatingFromStorageRef.current) {
            const activeTab = tabList.find((tab: Tab) => tab.id === activeTabId);
            if (activeTab) {

                if (isSameOrSubPath(location.pathname, activeTab.url) && location.pathname !== activeTab.url) {
                    dispatch(updateTabUrl({ tabId: activeTabId, newUrl: location.pathname }));
                }
                if (activeTab.state?.lastRoute !== location.pathname) {
                    dispatch(updateTabState({ tabId: activeTabId, newState: { ...activeTab.state, lastRoute: location.pathname } }));
                }
            }
        }
    }, [location.pathname, activeTabId, tabList, dispatch]);

    // useEffect(() => {
    //     if (activeTabId && location.pathname && !isUpdatingFromStorageRef.current) {
    //         const activeTab = tabList.find((tab: Tab) => tab.id === activeTabId);
    //         if (activeTab) {
    //             if (location.pathname.startsWith(activeTab.url) && location.pathname !== activeTab.url) {
    //                 dispatch(updateTabUrl({
    //                     tabId: activeTabId,
    //                     newUrl: location.pathname
    //                 }));
    //             }

    //             if (activeTab.state?.lastRoute !== location.pathname) {
    //                 dispatch(updateTabState({
    //                     tabId: activeTabId,
    //                     newState: { ...activeTab.state, lastRoute: location.pathname }
    //                 }));
    //             }
    //         }
    //     }
    // }, [location.pathname, activeTabId, tabList, dispatch]);

    const handleSelectTab = (tab: Tab) => {
        const currentActiveTab = tabList.find((t: Tab) => t.isActive);

        if (currentActiveTab && currentActiveTab.id !== tab.id) {
            dispatch(updateTabUrl({
                tabId: currentActiveTab.id,
                newUrl: location.pathname
            }));
            dispatch(updateTabState({
                tabId: currentActiveTab.id,
                newState: { ...currentActiveTab.state, lastRoute: location.pathname }
            }));
        }

        dispatch(activateTab(tab.id));
        dispatch(setTabInfo({ url: tab.url, data: tab.state }));

        let targetRoute;
        if (tab.state?.lastRoute && tab.state.lastRoute.indexOf(tab.url) > -1) {
            targetRoute = tab.state?.lastRoute || tab.url || '/';
        } else {
            targetRoute = tab.url || tab.state?.lastRoute || '/';
        }

        if (location.pathname !== targetRoute) {
            navigate(targetRoute);
        }
    }

    const performCloseTab = useCallback((tabId: string, tab: Tab) => {
        const currentActiveTab = tabList.find((tab: Tab) => tab.isActive);
        const tabToCloseIndex = tabList.findIndex((tab: Tab) => tab.id === tabId);

        const tabNames = tabList.map((tab: Tab) => tab.name);
        const hasSnapshots = tabNames.includes("Snapshots");
        const hasVolumeGroups = tabNames.includes("Volume Groups");

        if (currentActiveTab?.id === tabId) {
            const remainingTabs = tabList.filter((tab: Tab) => tab.id !== tabId);
            if (remainingTabs.length > 0) {
                let nextActiveTab;
                if (tabToCloseIndex === tabList.length - 1) {
                    nextActiveTab = remainingTabs[tabToCloseIndex - 1];
                } else {
                    nextActiveTab = remainingTabs[tabToCloseIndex] || remainingTabs[tabToCloseIndex - 1];
                }
                if (nextActiveTab) {
                    navigate(nextActiveTab.url);
                }
            } else {
                navigate('/dashboard');
            }
        }

        // Reset various states when closing specific tabs
        if (tab.url === '/compute/instance/launch') {
            setTimeout(() => {
                dispatch(resetUnsavedFormInfo());
                dispatch(resetActiveTabNumber());
                dispatch(resetsetStepsInfo());
            }, 2000);
        }
        if (tab.url === '/compute/images/create') {
            setTimeout(() => {
                dispatch(resetUnsavedImgFormInfo());
            }, 1000);
        }
        if (tab.url.startsWith('/compute/images/edit/')) {
            setTimeout(() => {
                dispatch(resetUnsavedImgFormInfo());
            }, 1000);
        }
        if (tab.url === '/infra/clusters/create') {
            setTimeout(() => {
                dispatch(resetUnsavedClusterFormInfo());
            }, 1000);
        }
        if (tab.url === '/infra/cluster-templates/create') {
            setTimeout(() => {
                dispatch(resetUnsavedClusterTemplateFormInfo());
            }, 1000);
        }
        if (tab.url.startsWith('/infra/cluster-templates/edit/')) {
            setTimeout(() => {
                dispatch(resetUnsavedClusterTemplateFormInfo());
            }, 1000);
        }
        if (tab.url === '/orchestration/stack/create-stack') {
            setTimeout(() => {
                dispatch(resetValidateStack());
                dispatch(resetUnsavedStackFormInfo());
                dispatch(resetUnsavedConfigaration());
            }, 1000);
        }
        if (tab.url === '/storage/alpha-block-storage/volumes') {
            setTimeout(() => {
                dispatch(resetVolumeList());
                dispatch(resetVolumeTypesStatus());
                dispatch(resetAvailabilityZonesStatus());
                dispatch(resetImageList());
                dispatch(restDiskFormatList());
                if (!(hasSnapshots && hasVolumeGroups)) {
                    hasSnapshots && dispatch(resetVolumeGroupList());
                    hasVolumeGroups && dispatch(resetVolumeSnapshotList());
                }
            }, 1000);
        }
        if (tab.url === '/compute/instance') {
            setTimeout(() => {
                dispatch(resetInstanceList());
            }, 1000);
        }
        if (tab.url === '/compute/key-pair') {
            setTimeout(() => {
                dispatch(resetKeyPairList());
            }, 1000);
        }
        if (tab.url === '/storage/alpha-file-storage/shares') {
            setTimeout(() => {
                dispatch(resetSharesList());
            }, 1000);
        }
        if (tabNames.includes("Security Groups")) {
            setTimeout(() => {
                dispatch(resetSecurityGroupList());
            }, 1000);
        }
        if (tabNames.includes("Networks")) {
            setTimeout(() => {
                dispatch(resetNetworkList());
            }, 1000);
        }
        if (tabNames.includes("Network Topology")) {
            setTimeout(() => {
                dispatch(resetNetworkRouterList());
            }, 1000);
        }
        if (tabNames.includes("Load Balancers")) {
            setTimeout(() => {
                dispatch(resetLoadBalancersList());
            }, 1000);
        }
        if (tabNames.includes("Floating Ips")) {
            setTimeout(() => {
                dispatch(resetFloatingIpsList());
            }, 1000);
        }
        if (tabNames.includes("Stack")) {
            setTimeout(() => {
                dispatch(resetStackList());
            }, 1000);
        }

        // Execute cleanup action if exists
        const tabUnsavedState = unsavedChangesMap[tabId];
        if (tabUnsavedState?.cleanupAction) {
            tabUnsavedState.cleanupAction();
        }

        // Unregister the tab
        dispatch(unregisterTab({ tabId }));
        dispatch(closeTab(tabId));
    }, [tabList, navigate, dispatch, unsavedChangesMap]);

    const handleCloseTab = useCallback((event: React.MouseEvent, tabId: string, tab: Tab) => {
        event.stopPropagation();

        const tabUnsavedState = unsavedChangesMap[tabId];

        if (tabUnsavedState?.hasUnsavedChanges) {
            setPendingCloseTab({ tabId, tab });
            setCloseDialogOpen(true);
        } else {
            performCloseTab(tabId, tab);
        }
    }, [unsavedChangesMap, performCloseTab]);

    const handleCloseConfirm = useCallback(() => {
        if (pendingCloseTab) {
            performCloseTab(pendingCloseTab.tabId, pendingCloseTab.tab);
        }
        setCloseDialogOpen(false);
        setPendingCloseTab(null);
    }, [pendingCloseTab, performCloseTab]);

    const handleCloseDismiss = useCallback(() => {
        setCloseDialogOpen(false);
        setPendingCloseTab(null);
    }, []);

    const handleCloseOthers = useCallback(() => {
        if (!contextTab) return;

        // Prevent recursive checking
        if (isCheckingUnsavedRef.current) return;
        isCheckingUnsavedRef.current = true;

        try {
            // Check which tabs (excluding current and dashboard) have unsaved changes
            const tabsToClose = tabList.filter(tab =>
                tab.id !== contextTab.id && tabList[0].id !== tab.id
            );

            const tabsWithChanges = tabsToClose
                .filter(tab => {
                    const hasChanges = unsavedChangesMap[tab.id]?.hasUnsavedChanges === true;
                    return hasChanges;
                })
                .map(tab => ({ id: tab.id, name: tab.name }));

            if (tabsWithChanges.length > 0) {
                setTabsWithUnsavedChanges(tabsWithChanges);
                setCloseAction('others');
                setContextTabForAction(contextTab);
                setCloseAllOthersDialogOpen(true);
                setContextAnchorEl(null);
                setContextTab(null);
                return;
            }

            // No unsaved changes, proceed with closing
            tabList.forEach((tab: Tab) => {
                if (tab.id !== contextTab.id && tabList[0].id !== tab.id) {
                    const tabUnsavedState = unsavedChangesMap[tab.id];
                    if (tabUnsavedState?.cleanupAction) {
                        tabUnsavedState.cleanupAction();
                    }
                    dispatch(unregisterTab({ tabId: tab.id }));
                    dispatch(closeTab(tab.id));
                }
            });

            dispatch(activateTab(contextTab.id));
            setContextAnchorEl(null);
            setContextTab(null);
        } finally {
            isCheckingUnsavedRef.current = false;
        }
    }, [contextTab, tabList, unsavedChangesMap, dispatch]);

    const handleCloseAll = useCallback(() => {
        // Prevent recursive checking
        if (isCheckingUnsavedRef.current) return;
        isCheckingUnsavedRef.current = true;

        try {
            // Check all non-dashboard tabs for unsaved changes
            const nonDashboardTabs = tabList.slice(1);

            const tabsWithChanges = nonDashboardTabs
                .filter(tab => {
                    const hasChanges = unsavedChangesMap[tab.id]?.hasUnsavedChanges === true;
                    return hasChanges;
                })
                .map(tab => ({ id: tab.id, name: tab.name }));

            if (tabsWithChanges.length > 0) {
                setTabsWithUnsavedChanges(tabsWithChanges);
                setCloseAction('all');
                setCloseAllDialogOpen(true);
                setContextAnchorEl(null);
                setContextTab(null);
                return;
            }

            // No unsaved changes, proceed with closing all
            const dashboardTab = tabList[0];

            tabList.slice(1).forEach((tab: Tab) => {
                const tabUnsavedState = unsavedChangesMap[tab.id];
                if (tabUnsavedState?.cleanupAction) {
                    tabUnsavedState.cleanupAction();
                }
                dispatch(unregisterTab({ tabId: tab.id }));
                dispatch(closeTab(tab.id));
            });

            dispatch(activateTab(dashboardTab.id));
            navigate(dashboardTab.url);
            setContextAnchorEl(null);
            setContextTab(null);
        } finally {
            isCheckingUnsavedRef.current = false;
        }
    }, [tabList, unsavedChangesMap, dispatch, navigate]);

    const handleCloseAllConfirm = useCallback(() => {
        if (closeAction === 'others' && contextTabForAction) {
            // Perform close others
            tabList.forEach((tab: Tab) => {
                if (tab.id !== contextTabForAction.id && tabList[0].id !== tab.id) {
                    const tabUnsavedState = unsavedChangesMap[tab.id];
                    if (tabUnsavedState?.cleanupAction) {
                        tabUnsavedState.cleanupAction();
                    }
                    dispatch(unregisterTab({ tabId: tab.id }));
                    dispatch(closeTab(tab.id));
                }
            });
            dispatch(activateTab(contextTabForAction.id));
        } else if (closeAction === 'all') {
            // Perform close all
            const dashboardTab = tabList[0];
            tabList.slice(1).forEach((tab: Tab) => {
                const tabUnsavedState = unsavedChangesMap[tab.id];
                if (tabUnsavedState?.cleanupAction) {
                    tabUnsavedState.cleanupAction();
                }
                dispatch(unregisterTab({ tabId: tab.id }));
                dispatch(closeTab(tab.id));
            });
            dispatch(activateTab(dashboardTab.id));
            navigate(dashboardTab.url);
        }

        setCloseAllDialogOpen(false);
        setCloseAllOthersDialogOpen(false);
        setTabsWithUnsavedChanges([]);
        setCloseAction(null);
        setContextTabForAction(null);
    }, [closeAction, contextTabForAction, tabList, unsavedChangesMap, dispatch, navigate]);

    const handleCloseAllDismiss = useCallback(() => {
        setCloseAllDialogOpen(false);
        setCloseAllOthersDialogOpen(false);
        setTabsWithUnsavedChanges([]);
        setCloseAction(null);
        setContextTabForAction(null);
    }, []);

    // Memoized drag handlers
    const handleDragStart = useCallback((e: React.DragEvent, tabId: string) => {
        setDraggedTab(tabId);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', tabId);
        setTimeout(() => {
            if (e.target instanceof HTMLElement) {
                e.target.style.opacity = '0.5';
            }
        }, 0);
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverIndex(targetIndex);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setDragOverIndex(null);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        if (draggedTab) {
            const fromIndex = tabList.findIndex((tab: Tab) => tab.id === draggedTab);
            if (fromIndex !== -1 && fromIndex !== targetIndex) {
                dispatch(reorderTabs({ fromIndex, toIndex: targetIndex }));
            }
        }
        setDraggedTab(null);
        setDragOverIndex(null);
        const allTabs = document.querySelectorAll('[data-tab-id]');
        allTabs.forEach(tab => {
            if (tab instanceof HTMLElement) {
                tab.style.opacity = '1';
            }
        });
    }, [draggedTab, tabList, dispatch]);

    const handleDragEnd = useCallback((e: React.DragEvent) => {
        setDraggedTab(null);
        setDragOverIndex(null);
        if (e.target instanceof HTMLElement) {
            e.target.style.opacity = '1';
        }
    }, []);

    return (
        <>
            <div className='tab-section-container' style={{ display: 'flex' }}>
                {/* Fixed First Tab */}
                {tabList.length > 0 && (
                    <div style={{
                        position: 'sticky',
                        left: 0,
                        backgroundColor: '#F0F0F0',
                        minWidth: 'auto',
                        zIndex: 1
                    }}>
                        <ECPDynamicTabs
                            value={tabList[0].isActive ? 0 : false}
                            onChange={() => { }}
                            sx={{
                                height: '32px',
                                minHeight: '32px',
                                '& .MuiTabs-flexContainer': {
                                    height: '32px',
                                    minHeight: '32px',
                                },
                                '& .MuiTab-root': {
                                    justifyContent: 'flex-start'
                                },
                                '& .MuiTabs-indicator': {
                                    display: 'none'
                                }
                            }}
                        >
                            <ECPDynamicTab
                                key={`fixed-tab-${tabList[0].name}`}
                                data-tab-id={tabList[0].id}
                                label={
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        width: '100%',
                                        height: '100%',
                                        textAlign: 'left'
                                    }}>
                                        <span style={{ flex: 1, textAlign: 'left' }}>{tabList[0].name}</span>
                                    </div>
                                }
                                onClick={() => handleSelectTab(tabList[0])}
                                {...a11yProps(0)}
                                sx={{
                                    textTransform: 'none',
                                    width: tabList.length >= 6 ? '16vw' : '17.5vw',
                                    height: '32px',
                                    minHeight: '32px',
                                    padding: '0px 16px',
                                    borderRight: tabList[0].isActive ? '0px' : '1px solid #8C8C8C',
                                    backgroundColor: tabList[0].isActive ? '#0081A7' : '#F0F0F0',
                                    color: tabList[0].isActive ? '#FFFFFF' : '#8C8C8C',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    '&.Mui-selected': {
                                        backgroundColor: '#0081A7',
                                        color: '#FFFFFF'
                                    },
                                    '&:hover': {
                                        backgroundColor: '#32B2CA',
                                        color: '#FFFFFF',
                                        borderRight: '0px'
                                    },
                                    '&:pressed': {
                                        backgroundColor: '#004B78',
                                        color: '#FFFFFF',
                                    }
                                }}
                            />
                        </ECPDynamicTabs>
                    </div>
                )}

                {/* Scrollable Tabs */}
                {tabList.length > 1 && (
                    <div style={{
                        flex: 1,
                        overflowX: 'auto',
                        scrollbarWidth: 'thin'
                    }}>
                        <ECPDynamicTabs
                            value={
                                (() => {
                                    const scrollableTabs = tabList.slice(1);
                                    const activeScrollableIndex = scrollableTabs.findIndex((tab: any) => tab.isActive);
                                    return activeScrollableIndex >= 0 ? activeScrollableIndex : false;
                                })()
                            }
                            variant="scrollable"
                            scrollButtons={tabList.length >= 6}
                            onChange={() => { }}
                            sx={{
                                height: '32px',
                                minHeight: '32px',
                                '& .MuiTabs-flexContainer': {
                                    height: '32px',
                                    minHeight: '32px',
                                },
                                '& .MuiTab-root': {
                                    justifyContent: 'flex-start'
                                },
                                '& .MuiTabs-indicator': {
                                    display: 'none'
                                },
                                '& .MuiTabScrollButton-root': {
                                    width: '2vw',
                                    height: '32px',
                                    minHeight: '32px',
                                    padding: '0px 16px',
                                    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.2)',
                                    backgroundColor: '#32B2CA',
                                    color: '#FFFFFF',
                                    '&:hover': {
                                        backgroundColor: '#0081A7',
                                    },
                                    '&:pressed': {
                                        backgroundColor: '#004B78',
                                        transform: 'scale(0.98)',
                                    },
                                    "&.Mui-disabled": {
                                        backgroundColor: '#D9D9D9',
                                        opacity: 1,
                                        color: '#BFBFBF',
                                    }
                                }
                            }}
                        >
                            {tabList.slice(1).map((tab: any, index: number) => {
                                const originalIndex = index + 1;
                                return (
                                    <ECPDynamicTab
                                        key={`scrollable-tab-${tab.id}-${originalIndex}`}
                                        data-tab-id={tab.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, tab.id)}
                                        onDragOver={(e) => handleDragOver(e, originalIndex)}
                                        onDragLeave={handleDragLeave}
                                        onDrop={(e) => handleDrop(e, originalIndex)}
                                        onDragEnd={handleDragEnd}
                                        onContextMenu={(e) => {
                                            e.preventDefault();
                                            const nonDashboardTabs = tabList.slice(1);
                                            if (nonDashboardTabs.length <= 1) return;
                                            setContextAnchorEl(e.currentTarget);
                                            setContextTab(tab);
                                        }}
                                        label={
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                width: '100%',
                                                height: '100%',
                                                textAlign: 'left'
                                            }}>
                                                <span style={{ flex: 1, textAlign: 'left' }}>{tab.name}</span>
                                                {tab.showCloseIcon !== false && (
                                                    <div
                                                        onClick={(event) => handleCloseTab(event, tab.id, tab)}
                                                        style={{
                                                            cursor: 'pointer',
                                                            marginLeft: '8px',
                                                            display: 'flex',
                                                            alignItems: 'center'
                                                        }}
                                                    >
                                                        <ECPIcon iconName='close' />
                                                    </div>
                                                )}
                                            </div>
                                        }
                                        onClick={() => handleSelectTab(tab)}
                                        {...a11yProps(originalIndex)}
                                        sx={{
                                            textTransform: 'none',
                                            width: tabList.length >= 6 ? '16vw' : '16.5vw',
                                            height: '32px',
                                            minHeight: '32px',
                                            padding: '0px 16px',
                                            borderRight: tab.isActive ? '0px' : '1px solid #8C8C8C',
                                            backgroundColor: tab.isActive ? '#0081A7' : '#F0F0F0',
                                            color: tab.isActive ? '#FFFFFF' : '#8C8C8C',
                                            alignItems: 'center',
                                            cursor: draggedTab ? 'grabbing' : 'grab',
                                            transform: dragOverIndex === originalIndex ? 'scale(1.02)' : 'scale(1)',
                                            transition: 'transform 0.2s ease',
                                            '&.Mui-selected': {
                                                backgroundColor: '#0081A7',
                                                color: '#FFFFFF',
                                            },
                                            '&:hover': {
                                                backgroundColor: '#32B2CA',
                                                color: '#FFFFFF',
                                                borderRight: '0px'
                                            },
                                            '&:pressed': {
                                                backgroundColor: '#004B78 !important',
                                                color: '#FFFFFF',
                                            }
                                        }}
                                    />
                                );
                            })}
                        </ECPDynamicTabs>
                    </div>
                )}
            </div>

            {/* Single Tab Close Confirmation Dialog */}
            <UnsavedChangesDialog
                open={closeDialogOpen}
                onConfirm={handleCloseConfirm}
                onCancel={handleCloseDismiss}
                title="Leave This Page?"
                message="You're In The Middle Of A Process. If You Go Back Now, Your Progress Will Be Lost."
                confirmLabel="LEAVE"
                cancelLabel="STAY HERE"
            />

            {/* Multiple Tabs Close Confirmation Dialog for "Close All" */}
            <ECPDialog
                open={closeAllDialogOpen}
                title="Unsaved Changes Detected"
                className="unsaved-changes-multiple-dialog"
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
                        <p>If you close all tabs now, all unsaved progress in these tabs will be lost.</p>
                        <p><strong>Are you sure you want to proceed?</strong></p>
                    </div>
                }
                actions={
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', padding: '16px' }}>
                        <ECPButton
                            onClick={handleCloseAllConfirm}
                            label="CLOSE ALL"
                            variant="outlined"
                            color="error"
                        />
                        <ECPButton
                            onClick={handleCloseAllDismiss}
                            label="CANCEL"
                            variant="contained"
                            sx={{ background: 'rgb(0, 129, 167)', color: 'white' }}
                        />
                    </div>
                }
            />

            {/* Multiple Tabs Close Confirmation Dialog for "Close Others" */}
            <ECPDialog
                open={closeAllOthersDialogOpen}
                title="Unsaved Changes Detected"
                className="unsaved-changes-multiple-dialog"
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
                        <p>If you close other tabs now, all unsaved progress in these tabs will be lost.</p>
                        <p><strong>Are you sure you want to proceed?</strong></p>
                    </div>
                }
                actions={
                    <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', padding: '16px' }}>
                        <ECPButton
                            onClick={handleCloseAllConfirm}
                            label="CLOSE OTHERS"
                            variant="outlined"
                            color="error"
                        />
                        <ECPButton
                            onClick={handleCloseAllDismiss}
                            label="CANCEL"
                            variant="contained"
                            sx={{ background: 'rgb(0, 129, 167)', color: 'white' }}
                        />
                    </div>
                }
            />

            <div className="scoll-div-container main-container" ref={scrollRef}>
                <AppErrorBoundary>
                    <Router />
                </AppErrorBoundary>
            </div>

            <ECPTabContextMenu
                anchorEl={contextAnchorEl}
                open={Boolean(contextAnchorEl)}
                onClose={() => {
                    setContextAnchorEl(null);
                    setContextTab(null);
                }}
                onCloseOthers={handleCloseOthers}
                onCloseAll={handleCloseAll}
            />
        </>
    );
});

export default TabSection;