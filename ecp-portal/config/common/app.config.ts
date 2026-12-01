import { ports } from './ports.config'

// Common federation configuration shared across all environments
export const commonConfig = {
  // Federation configuration
  name: "ecp-portal"
} as const

// Re-export ports for convenience
export { ports }