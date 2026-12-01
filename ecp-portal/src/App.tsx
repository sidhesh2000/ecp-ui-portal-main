import './App.css';
import { BrowserRouter } from 'react-router-dom';
import PageTemplate from "./pages/page-template/page-template";
import { ThemeProvider, ecpTheme } from 'ecp-design-system';
import { usePortalAnalytics } from './hooks/usePortalAnalytics';

function App() {
  // Enable analytics - check runtime config first (string "true"), then build-time config (boolean true), default to false
  const analyticsEnabled = (window as any).appConfig?.ENABLE_ANALYTICS === "true" || 
                           (!(window as any).appConfig?.ENABLE_ANALYTICS && (process.env as any)?.ENABLE_ANALYTICS === true);

  return (
    <BrowserRouter>
      <ThemeProvider theme={ecpTheme}>
        {analyticsEnabled ? (
          <AnalyticsProvider>
            <PageTemplate />
          </AnalyticsProvider>
        ) : (
          <PageTemplate />
        )}
      </ThemeProvider>
    </BrowserRouter>
  )
}

// Component that initializes analytics for the entire portal
function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  usePortalAnalytics(); // This will track ALL MFE interactions
  return <>{children}</>;
}

export default App
