import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseLine(line) {
  const idx = line.indexOf('=');
  if (idx === -1) return null;
  const key = line.slice(0, idx).trim();
  let value = line.slice(idx + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  return { key, value };
}

const envPaths = [
  path.join(process.cwd(), 'config', '.env.local'),
  path.join(process.cwd(), '.env.local'),
  path.join(__dirname, '..', '.env.local'),
  path.join(__dirname, '..', '..', '.env.local')
];

for (const envPath of envPaths) {
  try {
    if (!fs.existsSync(envPath)) continue;
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split(/\r?\n/).forEach(rawLine => {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) return;
      const parsed = parseLine(line);
      if (!parsed || !parsed.key) return;
      if (!process.env[parsed.key]) process.env[parsed.key] = parsed.value;
    });
    // stop after first found file
    break;
  } catch (e) {
    // ignore and continue
  }
}
export {}; // keep this file a module
