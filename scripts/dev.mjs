import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';
const npmBin = isWin ? 'npm.cmd' : 'npm';

function launch(name, cwd, args) {
  const child = spawn(npmBin, args, {
    cwd,
    stdio: 'inherit',
    shell: isWin,
  });
  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
}

console.log('[Monorepo] Starting Medusa v2 Backend (:9000) & React Storefront (:5173)...');
const backend = launch('backend', path.join(root, 'apps/backend'), ['run', 'dev']);
const storefront = launch('storefront', path.join(root, 'apps/storefront'), ['run', 'dev']);

function shutdown() {
  backend.kill();
  storefront.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
