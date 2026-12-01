import { ports } from './ports.config'

// Common federation configuration shared across all environments
export const commonConfig = {
  // Federation configuration
  name: "ecp-compute",
  filename: "remoteEntry.js",
  exposes: {
    './app': './src/App',
    './compute-slice': './src/slices/counter-slice.ts',
    './app-tab-controller-slice': './src/slices/app-tab-controller-slice.ts',
    './compute-list-slice': './src/slices/compute-list-slice.ts',
    './interface-slice': './src/slices/interface-slice',
    './overview-details-slice': './src/slices/overview-details-slice',
    './action-log-slice': './src/slices/action-log-slice',
    './log-slice': './src/slices/log-slice',
    './availability-zones-slice': './src/slices/availability-zones-slice',
    './flavor-slice': './src/slices/flavor-slice',
    './compute-graph-summary-slice': './src/slices/compute-graph-summary-slice.ts',
    './console-slice': './src/slices/console-slice',
    './key-pair-list-slice': './src/slices/key-pair-list-slice',
    './server-group-slice': './src/slices/server-group-list-slice.ts',
    './image-list-slice': './src/slices/image-list-slice',
    './server-group-instance-slice': "./src/slices/server-group-instance-slice.ts",
    './cluster-list-slice': './src/slices/cluster-list-slice.ts',
    './cluster-template-slice': './src/slices/cluster-template-slice.ts',
    './image-format-slice': './src/slices/image-format-slice',
    './os-names-slice': './src/slices/os-names-slice',
    './kernel-names-slice': './src/slices/kernel-names-slice',
    './ramdisk-names-slice': './src/slices/ramdisk-names-slice',
    './instance-action-slice': './src/slices/instance-action-slice.ts',
    './launch-instance-silce': './src/slices/launch-instance-silce'
  }
} as const

// Re-export ports for convenience
export { ports }