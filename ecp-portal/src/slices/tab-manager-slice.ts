import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Tab {
    id: string;
    name: string;
    url: string;
    showCloseIcon: boolean;
    state: any;
    isActive: boolean;
    panelType: 'dashboard' | 'compute' | 'identity' | 'network' | 'unknown';
    panelData?: any;
}

interface TabManagerState {
    tabs: Tab[];
    activeTabId: string | null;
}

const initialState: TabManagerState = {
    tabs: [],
    activeTabId: null
};

// Helper function to determine panel type from URL
const getPanelType = (url: string): Tab['panelType'] => {
    if (url.includes('/dashboard')) return 'dashboard';
    if (url.includes('/compute/*')) return 'compute';
    if (url.includes('/identity/*')) return 'identity';
    if (url.includes('/network/*')) return 'network';
    return 'unknown';
};

// Helper function to update URL and notify MFEs
const updateBrowserUrl = (url: string) => {
    if (typeof globalThis !== 'undefined' && globalThis.history) {
        globalThis.history.replaceState(null, '', url);
        // Dispatch custom event for MFEs to listen to
        globalThis.dispatchEvent(new CustomEvent('urlchange', { detail: { url } }));
    }
};

export const tabManagerSlice = createSlice({
    name: 'tabManager',
    initialState,
    reducers: {
        // Add a new tab or activate existing one
        addOrActivateTab: (state, action: PayloadAction<{
            name: string;
            url: string;
            panelData?: any;
        }>) => {
            const { name, url, panelData } = action.payload;

            // Check if tab already exists
            const existingTab = state.tabs.find(tab => tab.name === name);

            if (existingTab) {
                // Activate existing tab
                for (const tab of state.tabs) {
                    tab.isActive = tab.id === existingTab.id;
                    tab.url = tab.id === existingTab.id ? url : tab.url;
                }
                state.activeTabId = existingTab.id;

                // Update URL in browser
                updateBrowserUrl(url);
            } else {
                // Create new tab
                const tabId = `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

                // Deactivate all existing tabs
                for (const tab of state.tabs) {
                    tab.isActive = false;
                }

                // Update showCloseIcon for existing tabs
                for (const [index, tab] of state.tabs.entries()) {
                    tab.showCloseIcon = index !== 0; // First tab never has close icon
                }

                // Create new tab
                const newTab: Tab = {
                    id: tabId,
                    name,
                    url,
                    showCloseIcon: state.tabs.length > 0, // New tab has close icon if not first
                    state: null,
                    isActive: true,
                    panelType: getPanelType(url),
                    panelData: panelData || {}
                };

                state.tabs.push(newTab);
                state.activeTabId = tabId;

                // Update URL in browser
                updateBrowserUrl(url);
            }
        },

        // Activate a specific tab
        activateTab: (state, action: PayloadAction<string>) => {
            const tabId = action.payload;
            const tab = state.tabs.find(t => t.id === tabId);

            if (tab) {
                for (const t of state.tabs) {
                    t.isActive = t.id === tabId;
                }
                state.activeTabId = tabId;

                // Update URL in browser
                updateBrowserUrl(tab.url);
            }
        },

        // Close a tab
        closeTab: (state, action: PayloadAction<string>) => {
            const tabId = action.payload;
            const tabIndex = state.tabs.findIndex(t => t.id === tabId);

            if (tabIndex > -1 && state.tabs.length > 1) {
                const wasActive = state.tabs[tabIndex].isActive;

                // Remove the tab
                state.tabs.splice(tabIndex, 1);

                // If the closed tab was active, activate another tab
                if (wasActive && state.tabs.length > 0) {
                    let newActiveIndex = tabIndex;
                    if (tabIndex >= state.tabs.length) {
                        newActiveIndex = state.tabs.length - 1;
                    }

                    state.tabs[newActiveIndex].isActive = true;
                    state.activeTabId = state.tabs[newActiveIndex].id;

                    // Update URL in browser
                    updateBrowserUrl(state.tabs[newActiveIndex].url);
                } else if (state.tabs.length === 0) {
                    state.activeTabId = null;
                }

                // Update showCloseIcon for remaining tabs
                for (const [index, tab] of state.tabs.entries()) {
                    tab.showCloseIcon = index !== 0; // First tab never has close icon
                }
            }
        },

        // Update tab state (for form data preservation)
        updateTabState: (state, action: PayloadAction<{
            tabId: string;
            newState: any;
        }>) => {
            const { tabId, newState } = action.payload;
            const tab = state.tabs.find(t => t.id === tabId);

            if (tab) {
                tab.state = newState;
            }
        },

        // Update tab URL (for sub-navigation within MFEs)
        updateTabUrl: (state, action: PayloadAction<{
            tabId: string;
            newUrl: string;
        }>) => {
            const { tabId, newUrl } = action.payload;
            const tab = state.tabs.find(t => t.id === tabId);

            if (tab) {
                tab.url = newUrl;

                // If this is the active tab, update browser URL
                if (tab.isActive) {
                    updateBrowserUrl(newUrl);
                }
            }
        },

        // Clear all tabs (for logout)
        clearAllTabs: (state) => {
            state.tabs = [];
            state.activeTabId = null;
        },

        // Initialize tabs from localStorage (for page refresh recovery)
        initializeTabsFromStorage: (state, action: PayloadAction<Tab[]>) => {
            const savedTabs = action.payload;
            if (savedTabs && savedTabs.length > 0) {
                state.tabs = savedTabs.map(tab => ({
                    ...tab
                }));
                const activeTab = savedTabs.find(tab => tab.isActive);
                state.activeTabId = activeTab?.id || savedTabs[0].id;

                // Ensure only one tab is active
                for (const tab of state.tabs) {
                    tab.isActive = tab.id === state.activeTabId;
                }
            }
        },

        // Reorder tabs (for drag and drop functionality)
        reorderTabs: (state, action: PayloadAction<{
            fromIndex: number;
            toIndex: number;
        }>) => {
            const { fromIndex, toIndex } = action.payload;
            if (fromIndex >= 0 && toIndex >= 0 && fromIndex < state.tabs.length && toIndex < state.tabs.length) {
                const [movedTab] = state.tabs.splice(fromIndex, 1);
                state.tabs.splice(toIndex, 0, movedTab);
            }
        }
    }
});

export const {
    addOrActivateTab,
    activateTab,
    closeTab,
    updateTabState,
    updateTabUrl,
    clearAllTabs,
    initializeTabsFromStorage,
    reorderTabs
} = tabManagerSlice.actions;

export default tabManagerSlice.reducer;