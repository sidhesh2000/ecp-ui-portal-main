// Store Persistence Manager - handles store reset and page refresh persistence

import store, { setStore } from 'ecp-store/store';
import { RootReducer } from '../root-reducer';

const STORE_PERSISTENCE_KEY = 'ecp-store-persistence';

// Coordination flags and promise for store restoration
let isStoreRestorationComplete = false;
let storeRestorationPromise: Promise<void> | null = null;
let resolveStoreRestoration: (() => void) | null = null;

/**
 * Wait for store restoration to complete before initializing components
 */
export async function waitForStoreRestoration(): Promise<void> {
    if (isStoreRestorationComplete) {
        return Promise.resolve();
    }
    
    if (!storeRestorationPromise) {
        // Create promise that will be resolved when restoration completes
        storeRestorationPromise = new Promise<void>((resolve) => {
            resolveStoreRestoration = resolve;
        });
    }
    
    return storeRestorationPromise;
}

/**
 * Check if store restoration is complete (for synchronous checks)
 */
export function isStoreRestorationCompleted(): boolean {
    return isStoreRestorationComplete;
}

/**
 * Complete ECP data cleanup for logout and session expiry
 */
export const clearAllECPData = async () => {
  try {
    localStorage.clear();
    
    setStore(RootReducer);
  } catch (error) {
    console.error('Failed to reset ECP data:', error);
    localStorage.clear();
  }
};

/**
 * Saves current store state to localStorage
 */
export function saveStateOnRefresh(): void {
    try {
        const state = store.getState();
        localStorage.setItem(STORE_PERSISTENCE_KEY, JSON.stringify(state));
    } catch (error) {
        console.error('Error saving state on refresh:', error);
    }
}

/**
 * Restores store state for page refresh and navigation scenarios
 * Excludes login page to prevent showing old errors
 */
export function restoreStateAfterRefresh(): void {
    try {
        // Initialize restoration promise if not already created
        if (!storeRestorationPromise) {
            storeRestorationPromise = new Promise<void>((resolve) => {
                resolveStoreRestoration = resolve;
            });
        }

        // Fallback for older browsers without Performance Navigation Timing API
        let navigationType: string = 'navigate';
        
        if ('performance' in window && 'getEntriesByType' in performance) {
            const performanceNavigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
            navigationType = performanceNavigation && performanceNavigation.type || 'navigate';
        } else {
            // Fallback for older browsers using deprecated API
            navigationType = (performance as any).navigation?.type === 1 ? 'reload' : 'navigate';
        }
        
        const currentPath = window.location.pathname;
        const isLoginPage = currentPath === '/' || currentPath === '/login' || currentPath.includes('login');
        
        const persistedState = localStorage.getItem(STORE_PERSISTENCE_KEY);
        const parsedStateKey = JSON.parse(persistedState as any);
        const oldParseUserId = parsedStateKey?.loginReducer?.items?.user_id;

        const userAuthData = localStorage.getItem('userAuthData');
        const parsedUserData = JSON.parse(userAuthData as any);
        const ShouldsameUSerID = (oldParseUserId === parsedUserData?.user_id ? true : false)
        const shouldRestore = (
            navigationType === 'reload' ||
            navigationType === 'navigate' ||
            navigationType === 'back_forward'
        ) || (
            // Duplicate tab scenario with browser compatibility check
            document.referrer && document.referrer !== '' && 
            navigationType === 'back_forward' && 
            !isLoginPage &&
            window.location && window.location.origin &&
            document.referrer.includes(window.location.origin)
        );

        if (shouldRestore && !isLoginPage && ShouldsameUSerID) {
            if (persistedState) {
                const parsedState = JSON.parse(persistedState);
                
                const hasValidAuth = parsedState?.loginReducer?.items && 
                                   parsedState?.loginReducer?.status === 'succeeded' &&
                                   parsedState?.loginReducer?.items?.username;
                if (hasValidAuth) {
                    const restoreReducer = () => parsedState;
                    store.replaceReducer(restoreReducer);
                    
                    Promise.resolve().then(async () => {
                        const { RootReducer } = await import('../root-reducer');
                        setStore(RootReducer);
                    });
                } else {
                    localStorage.removeItem(STORE_PERSISTENCE_KEY);
                }
            }
        } 
        // Mark restoration as complete regardless of whether state was actually restored
        isStoreRestorationComplete = true;
        if (resolveStoreRestoration) {
            resolveStoreRestoration();
            resolveStoreRestoration = null;
        }
        console.log('Store state after refresh restoration:', store.getState());        
    } catch (error) {
        console.error('Error restoring state after refresh:', error);
        localStorage.clear();
        // Mark restoration as complete even on error so components don't hang
        isStoreRestorationComplete = true;
        if (resolveStoreRestoration) {
            resolveStoreRestoration();
            resolveStoreRestoration = null;
        }
    }
}

/**
 * Sets up page refresh persistence
 */
export function setupRefreshPersistence(): void {
    window.addEventListener('beforeunload', saveStateOnRefresh);
}