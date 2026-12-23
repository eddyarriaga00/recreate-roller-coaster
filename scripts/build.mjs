import { mkdir, cp } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
for (const file of ['index.html', 'styles.css', 'favicon.svg', 'src']) await cp(file, `dist/${file}`, { recursive: true });
console.log('Built dist/ for any static web host.');
