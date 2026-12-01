// env-loader moved to scripts folder.
// This TypeScript loader is safe to import in tooling. It mirrors the previous
// implementation but lives under config/scripts so it's clearly a script/runtime helper.
declare const process: any;

const isNode = typeof process !== 'undefined' && process.versions && process.versions.node;

function parseLine(line: string) {
  const idx = line.indexOf('=');
  if (idx === -1) return null;
  const key = line.slice(0, idx).trim();
  let value = line.slice(idx + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  return { key, value };
}

export function loadEnvLocal(): void {
  if (!isNode) return;

  let nodeRequire: any;
  try {
    nodeRequire = new Function('return require')();
  } catch (e) {
    return;
  }

  const fs = nodeRequire('fs');
  const path = nodeRequire('path');

  const envPaths = [
    path.join(process.cwd(), 'config', '.env.local'),
    path.join(process.cwd(), '.env.local')
  ];

  envPaths.forEach((envPath: string) => {
    try {
      if (!fs.existsSync(envPath)) return;
      const envContent = fs.readFileSync(envPath, 'utf8');

      envContent.split(/\r?\n/).forEach((rawLine: string) => {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) return;

        const parsed = parseLine(line);
        if (!parsed || !parsed.key) return;

        if (!process.env[parsed.key]) {
          process.env[parsed.key] = parsed.value;
        }
      });
    } catch (error) {
      // ignore
    }
  });
}

// Run automatically when imported (keeps previous behavior)
loadEnvLocal();

export default loadEnvLocal;
