import { ports } from "./ports.config";

// Common federation configuration shared across all environments
export const commonConfig = {
  // Federation configuration
  name: "ecp-store",
  filename: "remoteEntry.js",
  exposes: {
    "./store": "./src/stores/store",
    "./AppProvider": "./src/stores/AppProvider",
    "./StoreApp": "./src/App",
    "./api": "./src/slices/shared-axios",
    "./analyticsApi": "./src/slices/analytics-api",
    "./neutron-slice": "./src/slices/neutron-slice",
    './glance-slice': "./src/slices/glance-slice",
    './unsaved-changes-slice': "./src/slices/unsaved-changes-slice",
  },
} as const;

// Re-export ports for convenience
export { ports };
