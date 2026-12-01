// Type declarations for Node.js globals
declare const require: any;
declare const process: any;

/**
 * Return a numeric port read from environment variable `envVarName` if present
 * and numeric, otherwise return the provided fallback value.
 */
export function getPortFromEnvOrFallback(envVarName: string, fallback: number): number {
  try {
    if (process && process.env && process.env[envVarName]) {
      const p = parseInt(process.env[envVarName], 10);
      if (!Number.isNaN(p) && p > 0) return p;
    }
  } catch (e) {
    // ignore and fall back
  }
  return fallback;
}

// Port configuration for all services with environment variable support
export const ports = {
  'ecp-compute': getPortFromEnvOrFallback('ECP_COMPUTE_PORT', 14000),
  'ecp-store': getPortFromEnvOrFallback('ECP_STORE_PORT', 11000),
  'ecp-network': getPortFromEnvOrFallback('ECP_NETWORK_PORT', 12000),
  'ecp-storage': getPortFromEnvOrFallback('ECP_STORAGE_PORT', 18000),
  'ecp-database': getPortFromEnvOrFallback('ECP_DATABASE_PORT', 15000),
  'ecp-awx': getPortFromEnvOrFallback('ECP_AWX_PORT', 16000),
  'ecp-portal': getPortFromEnvOrFallback('ECP_PORTAL_PORT', 7001)
}

export default { ports, getPortFromEnvOrFallback };
