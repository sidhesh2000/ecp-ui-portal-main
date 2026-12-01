// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { setStore } from 'ecp-store/store';
import { RootReducer } from "./root-reducer.ts";
import AppProvider from 'ecp-store/AppProvider';
import { restoreStateAfterRefresh, setupRefreshPersistence } from './utils/store-persistence-manager';

// Initialize store with persistence management
setStore(RootReducer);

// Restore state if this was a page refresh
restoreStateAfterRefresh();

// Setup page refresh persistence
setupRefreshPersistence();

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
  <AppProvider>
    <App />
  </AppProvider>
  // </StrictMode>
)
