#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const root = path.join(__dirname, '..');
const outPath = path.join(root, 'tololus-cpanel-deployment.zip');

const include = [
  'server.js',
  'package.json',
  'package-lock.json',
  '.env.example',
  'README.md',
  'server/dist',
  'server/knexfile.cjs',
  'client/dist',
  'database',
  'scripts',
  'public',
  'public/og-image.jpg',
  'uploads/.gitkeep',
];

async function main() {
  if (fs.existsSync(outPath)) fs.unlinkSync(outPath);

  const clientDist = path.join(root, 'client', 'dist');
  const serverDist = path.join(root, 'server', 'dist');
  if (!fs.existsSync(clientDist) || !fs.existsSync(serverDist)) {
    console.error('Build artifacts missing. Run npm run build first.');
    process.exit(1);
  }

  const output = fs.createWriteStream(outPath);
  const archive = archiver('zip', { zlib: { level: 9 } });

  archive.on('error', (err) => {
    throw err;
  });

  archive.pipe(output);

  for (const item of include) {
    const full = path.join(root, item);
    if (!fs.existsSync(full)) continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      archive.directory(full, item);
    } else {
      archive.file(full, { name: item });
    }
  }

  // Ensure empty uploads folder marker
  archive.append('', { name: 'uploads/.gitkeep' });

  await archive.finalize();

  await new Promise((resolve, reject) => {
    output.on('close', resolve);
    output.on('error', reject);
  });

  console.log(`Created ${outPath} (${archive.pointer()} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
