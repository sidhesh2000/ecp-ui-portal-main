import { ports } from "./ports.config";

// Common federation configuration shared across all environments
export const commonConfig = {
  // Federation configuration
  name: "ecp-database",
  filename: "remoteEntry.js",
  exposes: {
    "./app": "./src/App",
    "./app-tab-controller-slice": "./src/slices/app-tab-controller-slice.ts",
    "./db-instance-slice": "./src/slices/db-instance-slice.ts",
    "./db-instance-details-slice": "./src/slices/db-instance-details-slice.ts",
    "./db-config-group-slice": "./src/slices/db-config-group-slice.ts",
    "./dbConfigGroupDetailSlice": "./src/slices/dbConfigGroupDetailSlice.ts",
    "./db-backup-slice": "./src/slices/db-backup-slice.ts",
    "./db-dashboard-slice": "./src/slices/db-dashboard-slice.ts",
    "./config-group-slice": "./src/slices/config-group-slice.ts",
    "./data-store-slice": "./src/slices/data-store-slice.ts",
    "./backup-strategies-slice": "./src/slices/backup-strategies-slice.ts",
    "./Iframe-token-slice": "./src/slices/Iframe-token-slice.ts"
  } as const,
};
// Re-export ports for convenience
export { ports };
