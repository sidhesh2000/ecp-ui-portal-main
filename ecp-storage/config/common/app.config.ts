import { ports } from "./ports.config";

// Common federation configuration shared across all environments
export const commonConfig = {
  // Federation configuration
  name: "ecp-storage",
  filename: "remoteEntry.js",
  exposes: {
    "./app": "./src/App",
    "./compute-slice": "./src/slices/counter-slice.ts",
    "./app-tab-controller-slice": "./src/slices/app-tab-controller-slice.ts",
    "./volume-list-slice": "./src/slices/volume-list-slice.ts",
    "./volume-details-slice": "./src/slices/volume-details-slice.ts",
    "./volume-action-log-slice": "./src/slices/volume-action-log-slice.ts",
    "./volume-snapshot-slice": "./src/slices/volume-snapshot-slice.ts",
    "./container-object-slice": "./src/slices/container-objects-slice.ts",
    "./container-list-slice": "./src/slices/container-list-slice.ts",
    "./share-network-slice": "./src/slices/share-network-slice.ts",
    "./share-network-actions-slice": "./src/slices/share-network-actions-slice",
    "./volume-create-container-slice":
      "./src/slices/volume-create-container-slice.ts",
    "./volume-delete-container-slice":
      "./src/slices/volume-delete-container-slice.ts",
    "./volume-group-list-slice": "./src/slices/volume-group-list-slice.ts",
    "./volume-group-details-slice":
      "./src/slices/volume-group-details-slice.ts",
    "./object-store-create-folder-slice":
      "./src/slices/object-store-create-folder-slice.ts",
    "./object-store-upload-folder-slice":
      "./src/slices/object-store-upload-folder-slice.ts",
    "./object-store-copy-folder-slice":
      "./src/slices/object-store-copy-folder-slice.ts",
    "./object-store-delete-folder-slice":
      "./src/slices/object-store-delete-folder-slice.ts",
    "./object-store-download-folder-slice":
      "./src/slices/object-store-download-folder-slice.ts",
    "./object-store-edit-folder-slice":
      "./src/slices/object-store-edit-folder-slice.ts",
    "./group-snapshot-slice": "./src/slices/group-snapshot-slice.ts",
    "./shares-list-slice": "./src/slices/shares-list-slice.ts",
    "./shares-action-slice": "./src/slices/shares-action-slice.ts",
    "./shares-details.slice": "./src/slices/shares-details.slice.ts",
    "./share-snapshot-list-slice": "./src/slices/share-snapshot-list.ts",
    "./share-snapshot-actions-slice": "./src/slices/share-snapshot-actions-slice.ts",
    "./security-services-slice": "./src/slices/security-services-slice.ts",
    "./share-group-snapshot-list": "./src/slices/share-group-snapshot-list.ts",
    "./create-volume-slice": "./src/slices/create-volume-slice.ts",
    "./accordian-volume-list-dropdown-slice":
      "./src/slices/accordian-volume-list-dropdown-slice.ts",
      
    './share-group-types-slice':'./src/slices/share-group-types-slice.ts',
    './share-types-slice':'./src/slices/share-types-slice.ts',
    './share-group-create-slice':'./src/slices/share-group-create-slice.ts',
    './volume-action-slice': './src/slices/volume-action-slice.ts',
    './share-group-delete-slice':'./src/slices/share-group-delete-slice',
    './share-group-snapshot-create-slice':'./src/slices/create-share-group-snap-slice',
    './workload-list-slice':'./src/slices/workload-list-slice',
    "./workloads-details-slice": "./src/slices/workloads-details-slice.ts",
    "./workload-restore-details-slice":'./src/slices/workload-restore-details-slice',
    './workloads-file-search-slice': './src/slices/workloads-file-search-slice'
  },
} as const;

// Re-export ports for convenience
export { ports };
