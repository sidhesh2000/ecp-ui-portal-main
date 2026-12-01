// Utility functions for MFEs to interact with the portal tab system
import { store } from 'ecp-store/store';
import { addOrActivateTab, updateTabState, updateTabUrl, type Tab } from '../slices/tab-manager-slice';

/**
 * Add or activate a tab from within an MFE
 * @param tabInfo - Tab information
 */
export const addTabFromMFE = (tabInfo: {
    name: string;
    url: string;
    panelData?: any;
}) => {
    store.dispatch(addOrActivateTab(tabInfo));
};

/**
 * Update tab state from within an MFE (for form data preservation)
 * @param tabId - The ID of the tab to update
 * @param newState - The new state data
 */
export const updateTabStateFromMFE = (tabId: string, newState: any) => {
    store.dispatch(updateTabState({ tabId, newState }));
};

/**
 * Update tab URL from within an MFE (for sub-navigation)
 * @param tabId - The ID of the tab to update
 * @param newUrl - The new URL
 */
export const updateTabUrlFromMFE = (tabId: string, newUrl: string) => {
    store.dispatch(updateTabUrl({ tabId, newUrl }));
};

/**
 * Get current tab information
 * @returns Current tab state from store
 */
export const getCurrentTabInfo = () => {
    const state = store.getState();
    return state.tabManagerReducer;
};

/**
 * Get the currently active tab
 * @returns The active tab or null if no tabs
 */
export const getActiveTab = (): Tab | null => {
    const tabManager = getCurrentTabInfo();
    return tabManager.tabs.find((tab: Tab) => tab.id === tabManager.activeTabId) || null;
};

/**
 * Check if a tab with the given name exists
 * @param name - Tab name to check
 * @returns True if tab exists, false otherwise
 */
export const tabExists = (name: string): boolean => {
    const tabManager = getCurrentTabInfo();
    return tabManager.tabs.some((tab: Tab) => tab.name === name);
};