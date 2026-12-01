// Selective Store Reset Manager - clears state while preserving login data

import store, { setStore } from 'ecp-store/store';

/**
 * Selective state reset - clears all data except login authentication state
 * Preserves login data to maintain user session while clearing application data
 */
export const clearStateExceptLogin = async () => {
  try {
    // Get current store state
    const currentState = store.getState();

    // Extract login data that should be preserved
    const loginData = {
      loginReducer: currentState?.loginReducer || null,
      logoutReducer: currentState?.logoutReducer || null
    };

    const storedlocalStorageData = localStorage.getItem('userAuthData');
    const userAuthData = JSON.parse(storedlocalStorageData as any);
    // Validate that we have valid login data to preserve
    const hasValidAuth = (
      (loginData?.loginReducer?.items &&
        loginData?.loginReducer?.status === 'succeeded' &&
        loginData?.loginReducer?.items?.username) || (
        userAuthData?.username
      )
    )

    if (!hasValidAuth) {
      console.warn('No valid authentication data found to preserve during state reset');
      // If no valid login data, perform complete reset
      const { RootReducer } = await import('../root-reducer');
      setStore(RootReducer);
      return;
    }

    // Import fresh root reducer to get clean initial state
    const { RootReducer } = await import('../root-reducer');

    // Create a custom reducer that preserves login data
    const preserveLoginReducer = () => {
      // Get fresh initial state from root reducer
      const freshState = Object.keys(RootReducer).reduce((acc, key) => {
        // For login and logout reducers, use preserved data
        if (key === 'loginReducer' && loginData.loginReducer) {
          acc[key] = loginData.loginReducer;
        } else if (key === 'logoutReducer' && loginData.logoutReducer) {
          acc[key] = loginData.logoutReducer;
        } else {
          // For all other reducers, use their initial state
          const reducer = (RootReducer as any)[key];
          acc[key] = reducer(undefined, { type: '@@INIT' });
        }
        return acc;
      }, {} as any);

      return freshState;
    };

    // Apply the custom reducer temporarily
    store.replaceReducer(preserveLoginReducer);

    // Restore normal reducer functionality asynchronously
    Promise.resolve().then(async () => {
      setStore(RootReducer);
    });

    console.log('State reset completed - login data preserved, all other data cleared');

  } catch (error) {
    console.error('Failed to perform selective state reset:', error);
    // Fallback to complete reset on error
    try {
      const { RootReducer } = await import('../root-reducer');
      setStore(RootReducer);
    } catch (fallbackError) {
      console.error('Fallback reset also failed:', fallbackError);
    }
  }
};

/**
 * Check if current state has valid login data that can be preserved
 */
export const hasValidLoginData = (): boolean => {
  try {
    const currentState = store.getState();
    return !!(currentState?.loginReducer?.items &&
      currentState?.loginReducer?.status === 'succeeded' &&
      currentState?.loginReducer?.items?.username);
  } catch (error) {
    console.error('Error checking login data validity:', error);
    return false;
  }
};

/**
 * Get current login data for inspection or backup purposes
 */
export const getLoginData = () => {
  try {
    const currentState = store.getState();
    return {
      loginReducer: currentState?.loginReducer || null,
      logoutReducer: currentState?.logoutReducer || null
    };
  } catch (error) {
    console.error('Error retrieving login data:', error);
    return null;
  }
};

/**
 * Preview what will be cleared (for debugging/logging purposes)
 */
export const getDataToBeClearedPreview = () => {
  try {
    const currentState = store.getState();
    const dataToBeCleared = Object.keys(currentState).filter(key =>
      key !== 'loginReducer' && key !== 'logoutReducer'
    );

    return {
      preservedReducers: ['loginReducer', 'logoutReducer'],
      reducersToBeClearedCount: dataToBeCleared.length,
      reducersToBeClearedList: dataToBeCleared
    };
  } catch (error) {
    console.error('Error generating preview:', error);
    return null;
  }
};