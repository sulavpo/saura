import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(resolve(dist, 'images'), { recursive: true });
await cp(resolve(root, 'src/index.html'), resolve(dist, 'index.html'));
await cp(resolve(root, 'src/styles.css'), resolve(dist, 'styles.css'));
await cp(resolve(root, 'src/app.js'), resolve(dist, 'app.js'));
await cp(resolve(root, 'src/box3d.js'), resolve(dist, 'box3d.js'));
await cp(resolve(root, 'public/images'), resolve(dist, 'images'), { recursive: true });
console.log('SAURA built to dist/');
