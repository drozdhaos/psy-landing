import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export default {
  root: path.join(repoRoot, 'docs'),
  cacheDir: path.join(repoRoot, '.vite'),
};
