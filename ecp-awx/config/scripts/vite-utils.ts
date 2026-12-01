// Minimal ambient declaration for projects without @types/node
declare const process: any;

import loadEnvLocal from './env-loader';

export async function loadAppConfig(variant: string = 'local') {
  // Try ESM loader first, then fallback to TS loader
  try {
    await import('./env-loader.js');
  } catch (e) {
    try { loadEnvLocal(); } catch (e2) { /* ignore */ }
  }

  // Convention-based config loading: try to load config.{variant}.ts from {variant}/ folder
  // This allows adding new environments without code changes
  let mod: any;
  
  try {
    // Standard pattern: {variant}/config.{variant}.ts
    // Examples: dev/config.dev.ts, uat/config.uat.ts, local/config.local.ts, prod/config.prod.ts
    mod = await import(`../${variant}/config.${variant}.ts`);
  } catch (e1) {
    throw new Error(`Configuration not found for variant '${variant}'. Expected: ${variant}/config.${variant}.ts or a valid module path.`);
  }
  
  return (mod && (mod.default || mod));
}

export function getPortFromEnvOrConfig(appConfig: any): number {
  // Derive the environment variable name from the app name, e.g.
  // appConfig.name === 'ecp-network' -> 'ECP_NETWORK_PORT'
  const envVarName = appConfig && appConfig.name
    ? `${String(appConfig.name).toUpperCase().replace(/-/g, '_')}_PORT`
    : 'ECP_NETWORK_PORT';

  const env = process.env[envVarName];
  if (env) {
    const p = parseInt(env, 10);
    if (!Number.isNaN(p)) return p;
  }

  // Prefer the port defined on the appConfig (it usually contains the ports map)
  const cfgVal = Number(appConfig && appConfig[appConfig.name]);
  if (!Number.isNaN(cfgVal) && cfgVal) return cfgVal;

  // Last-resort default (kept for backward compatibility)
  return 5001;
}
export default { loadAppConfig, getPortFromEnvOrConfig };
