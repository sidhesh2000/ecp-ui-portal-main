import { configureStore, combineReducers } from '@reduxjs/toolkit';
import logger from 'redux-logger';

declare const __ENABLE_REDUX_LOGGER__: boolean | undefined;

const store = configureStore({
  reducer: {},
  middleware: (getDefaultMiddleware) => {
    const middleware = getDefaultMiddleware();
    // Add logger based on environment configuration
    // This flag is set in vite config define section based on terser drop_console setting
    if (typeof __ENABLE_REDUX_LOGGER__ !== 'undefined' && __ENABLE_REDUX_LOGGER__) {
      return middleware.concat(logger);
    }
    return middleware;
  }
});

// Attach store to window to guarantee a single global Redux store across MFEs
if (typeof window !== 'undefined') {
  if (!(window as any).__ECP_STORE__) {
    (window as any).__ECP_STORE__ = store;
  }
}

export const getGlobalStore = () => {
  return (typeof window !== 'undefined' && (window as any).__ECP_STORE__) || store;
};

export const setStore = (rootReducer: any) => {
  const activeStore = getGlobalStore();
  activeStore.replaceReducer(combineReducers(rootReducer));
};

export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;

export { store };
export default store;
