//@ts-nocheck
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface TabUnsavedState {
  hasUnsavedChanges: boolean;
  url: string;
  cleanupAction?: () => void;
  lastUpdated: number;
  tabName?: string;
}

interface UnsavedChangesState {
  [tabId: string]: TabUnsavedState;
}

// Load initial state from localStorage if available
const loadState = (): UnsavedChangesState => {
  try {
    const serializedState = localStorage.getItem('ecp-unsaved-changes');
    if (serializedState === null) {
      console.log('No saved unsaved changes found in localStorage');
      return {};
    }
    const parsed = JSON.parse(serializedState);
    console.log('Loaded unsaved changes from localStorage:', parsed);
    return parsed;
  } catch (err) {
    console.error('Failed to load unsaved changes from localStorage:', err);
    return {};
  }
};

// Save state to localStorage
const saveState = (state: UnsavedChangesState) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem('ecp-unsaved-changes', serializedState);
    console.log('Saved unsaved changes to localStorage:', state);
  } catch (err) {
    console.error('Failed to save unsaved changes to localStorage:', err);
  }
};

const initialState: UnsavedChangesState = loadState();

const unsavedChangesSlice = createSlice({
  name: 'unsavedChanges',
  initialState,
  reducers: {
    registerTab: (
      state,
      action: PayloadAction<{ tabId: string; url: string; tabName: string; cleanupAction?: () => void }>
    ) => {
      const { tabId, url, tabName, cleanupAction } = action.payload;
      console.log(`registerTab called for tab ${tabId} (${tabName})`);
      
      if (!state[tabId]) {
        console.log(`Creating new entry for tab ${tabId}`);
        state[tabId] = {
          hasUnsavedChanges: false,
          url,
          tabName,
          cleanupAction,
          lastUpdated: Date.now(),
        };
      } else {
        console.log(`Tab ${tabId} already exists, updating cleanupAction if provided`);
        if (cleanupAction) {
          state[tabId].cleanupAction = cleanupAction;
        }
      }
      saveState(state);
    },
    unregisterTab: (state, action: PayloadAction<{ tabId: string }>) => {
      const { tabId } = action.payload;
      console.log(`unregisterTab called for tab ${tabId}`);
      delete state[tabId];
      saveState(state);
    },
    setUnsavedChanges: (
      state,
      action: PayloadAction<{ tabId: string; hasUnsavedChanges: boolean }>
    ) => {
      const { tabId, hasUnsavedChanges } = action.payload;
      console.log(`setUnsavedChanges called for tab ${tabId}:`, hasUnsavedChanges);
      
      if (state[tabId]) {
        if (state[tabId].hasUnsavedChanges !== hasUnsavedChanges) {
          console.log(`Updating tab ${tabId} from ${state[tabId].hasUnsavedChanges} to ${hasUnsavedChanges}`);
          state[tabId].hasUnsavedChanges = hasUnsavedChanges;
          state[tabId].lastUpdated = Date.now();
          saveState(state);
        }
      } else {
        console.warn(`Tab ${tabId} not found, auto-creating`);
        state[tabId] = {
          hasUnsavedChanges,
          url: window.location.pathname,
          tabName: 'Unknown',
          lastUpdated: Date.now(),
        };
        saveState(state);
      }
    },
    clearAllUnsavedChanges: (state) => {
      console.log('clearAllUnsavedChanges called');
      Object.keys(state).forEach((tabId) => {
        if (state[tabId]) {
          state[tabId].hasUnsavedChanges = false;
          state[tabId].lastUpdated = Date.now();
        }
      });
      saveState(state);
    },
    cleanupOrphanedTabs: (state, action: PayloadAction<{ activeTabIds: string[] }>) => {
      const { activeTabIds } = action.payload;
      console.log('cleanupOrphanedTabs called with activeTabIds:', activeTabIds);
      
      // Only cleanup tabs that are NOT in the active list AND have been inactive for a while
      const now = Date.now();
      const FIVE_MINUTES = 5 * 60 * 1000; // 5 minutes
      
      const tabIdsToDelete = Object.keys(state).filter(tabId => {
        // Don't delete if it's in active tabs
        if (activeTabIds.includes(tabId)) {
          return false;
        }
        
        // Only delete if it's been more than 5 minutes since last update
        // This prevents deleting tabs that are just temporarily unmounted
        const lastUpdated = state[tabId]?.lastUpdated || 0;
        return (now - lastUpdated) > FIVE_MINUTES;
      });
      
      if (tabIdsToDelete.length > 0) {
        console.log('Deleting orphaned tabs (inactive for >5min):', tabIdsToDelete);
        tabIdsToDelete.forEach(tabId => {
          delete state[tabId];
        });
        saveState(state);
      } else {
        console.log('No orphaned tabs to delete');
      }
    },
  },
});

export const {
  registerTab,
  unregisterTab,
  setUnsavedChanges,
  clearAllUnsavedChanges,
  cleanupOrphanedTabs,
} = unsavedChangesSlice.actions;

// Selector to get all tabs with unsaved changes
export const selectTabsWithUnsavedChanges = (state: { unsavedChangesReducer: UnsavedChangesState }) => {
  const result = Object.entries(state.unsavedChangesReducer)
    .filter(([_, tabState]) => tabState.hasUnsavedChanges)
    .map(([tabId, tabState]) => ({ 
      id: tabId, 
      name: tabState.tabName || tabState.url.split('/').pop() || 'Unknown',
      url: tabState.url 
    }));
  
  console.log('selectTabsWithUnsavedChanges returning:', result);
  return result;
};

export type { UnsavedChangesState, TabUnsavedState };
export default unsavedChangesSlice.reducer;