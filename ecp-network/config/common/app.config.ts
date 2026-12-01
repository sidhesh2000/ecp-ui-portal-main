import { ports } from "./ports.config";

// Common federation configuration shared across all environments
export const commonConfig = {
  // Federation configuration
  name: "ecp-network",
  filename: "remoteEntry.js",
  exposes: {
    "./app": "./src/App",
    "./floating-ips-list-slice": "./src/slices/floating-ips-list-slice.ts",
    "./compute-slice": "./src/slices/counter-slice.ts",
    "./app-tab-controller-slice": "./src/slices/app-tab-controller-slice.ts",
    "./network-router-slice": "./src/slices/network-router-slice.ts",
    "./network-topology-slice": "./src/slices/network-topology-slice.ts",
    "./network-overview-details-slice":
      "./src/slices/network-overview-details-slice.ts",
    "./network-router-interface-details":
      "./src/slices/router-interface-details-slice.ts",
    "./network-list-slice": "./src/slices/network-list-slice.ts",
    "./load-balancers-list-slice": "./src/slices/load-balancers-list-slice.ts",
    "./overview-details-slice": "./src/slices/overview-details-slice.ts",
    "./subnets-list-slice": "./src/slices/subnets-list-slice.ts",
    "./loadbalancer-listener-details-slice":
      "./src/slices/loadbalancer-listener-details-slice.tsx",

    "./stack-list-slice": "./src/slices/stack-list-slice.ts",
    "./stack-details-slice": "./src/slices/stack-details-slice.ts",
    "./stack-resource-list-slice": "./src/slices/stack-resource-list-slice.ts",
    "./stack-events-list-slice": "./src/slices/stack-events-list-slice.ts",
    "./stack-template-slice": "./src/slices/stack-template-slice.ts",
    "./stack-resource-detail-slice":
      "./src/slices/stack-resource-details-slice.ts",
    "./preview-stack-slice": "./src/slices/preview-stack-slice.ts",
    "./launch-stack-slice": "./src/slices/launch-stack-slice.ts",

    // "./network-security-group-slice": "./src/slices/security-groups-list.ts",
    "./security-groups-list": "./src/slices/security-groups-list.ts",
    "./network-security-group-rule-slice":
      "./src/slices/security-groups-view-rule.ts",
    "./network-orchestration-resource-type-slice":
      "./src/slices/resource-type-list",
    "./network-orchestration-resource-type-details-slice":
      "./src/slices/resource-type-details",

    // './network-port-details-slice': './src/slices/network-port-details-slice.ts',
    "./listeners-list-slice": "./src/slices/listeners-list-slice.ts",
    "./pools-list-slice": "./src/slices/pools-list-slice.ts",
    "./orchestration-template-version-list-slice":
      "./src/slices/template-version-list-slice",
    "./network-template-version-detail-slice":
      "./src/slices/template-version-detail-slice",

    "./ports-list-slice": "./src/slices/ports-list-slice.ts",
    "./port-allowed-slice": "./src/slices/port-allowed-slice.ts",
    "./network-port-details-slice":
      "./src/slices/network-port-details-slice.ts",
    "./stack-suspend-slice": "./src/slices/stack-suspend-slice"
  } as const,
};
// Re-export ports for convenience
export { ports };
