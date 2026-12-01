import { ports } from "./ports.config";

// Common federation configuration shared across all environments for ecp-awx
export const commonConfig = {
  name: "ecp-awx",
  filename: "remoteEntry.js",
  exposes: {
    "./app": "./src/App",
    "./awx-dashboard-slice": "./src/slices/awx-dashboard-slice.ts",
    "./awx-inventory-slice": "./src/slices/awx-inventory-slice.ts",
    "./awx-credential-slice": "./src/slices/awx-credential-slice.ts",
     "./awx-scm-projects-slice": "./src/slices/awx-scm-projects-slice.ts",
     "./awx-job-templates-slice": "./src/slices/awx-job-templates-slice.ts",
     "./awx-job-history-slice": "./src/slices/awx-job-history-slice.ts",
    "./awx-source-host-slice": "./src/slices/awx-source-host-slice.ts",
  } as const,
};

// Re-export ports for convenience
export { ports };
