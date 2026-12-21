import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'icons');

/**
 * Open book icon on deep emerald background (#062A1E) matching the app theme.
 * Works cleanly for both regular and maskable icons.
 */
function buildIconSvg(size, maskable = false) {
  const pad = maskable ? size * 0.16 : size * 0.1;
  const rx = maskable ? 0 : Math.round(size * 0.22);
  const cx = size / 2;
  const cy = size / 2 + (maskable ? size * 0.01 : 0);
  const scale = (size - pad * 2) / 100;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0D4834"/>
      <stop offset="55%" stop-color="#062A1E"/>
      <stop offset="100%" stop-color="#041C14"/>
    </linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#43DF9D"/>
      <stop offset="100%" stop-color="#1EA86B"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#2ECC8A" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#2ECC8A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${rx}" fill="url(#bg)"/>
  <circle cx="${cx}" cy="${cy}" r="${size * 0.44}" fill="url(#halo)"/>
  <g transform="translate(${cx}, ${cy}) scale(${scale}) translate(-50, -50)">
    <!-- Subtle star halo above book -->
    <circle cx="50" cy="18" r="3.2" fill="#7CF2BC" opacity="0.9"/>
    <path d="M50 11v2.6M50 22.4V25M43 18h2.6M54.4 18H57" stroke="#7CF2BC" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
    <!-- Book stand/base shadow -->
    <path d="M12 72 Q50 81 88 72 L86 78 Q50 87 14 78 Z" fill="#0B5E3E" opacity="0.75"/>
    <!-- Outer cover -->
    <path d="M14 31 Q33 25 50 34 Q67 25 86 31 L86 69 Q67 63 50 73 Q33 63 14 69 Z" fill="#0E5A3E" stroke="#43DF9D" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- Left page -->
    <path d="M19 34 Q34 29.5 48.5 37.5 L48.5 68.5 Q34 61 19 65.5 Z" fill="url(#glow)" opacity="0.95"/>
    <!-- Right page -->
    <path d="M81 34 Q66 29.5 51.5 37.5 L51.5 68.5 Q66 61 81 65.5 Z" fill="#E9FBF3" opacity="0.96"/>
    <!-- Spine -->
    <line x1="50" y1="36" x2="50" y2="71" stroke="#062A1E" stroke-width="2.6" stroke-linecap="round"/>
    <!-- Stylized lines on left page -->
    <path d="M25 43 Q34 40.5 43 44.5" stroke="#062A1E" stroke-width="2" stroke-linecap="round" opacity="0.45" fill="none"/>
    <path d="M25 50 Q34 47.5 43 51.5" stroke="#062A1E" stroke-width="2" stroke-linecap="round" opacity="0.45" fill="none"/>
    <path d="M25 57 Q33 55 41 58.2" stroke="#062A1E" stroke-width="2" stroke-linecap="round" opacity="0.45" fill="none"/>
    <!-- Stylized lines on right page -->
    <path d="M57 44.5 Q66 40.5 75 43" stroke="#0F7A4D" stroke-width="2" stroke-linecap="round" opacity="0.55" fill="none"/>
    <path d="M57 51.5 Q66 47.5 75 50" stroke="#0F7A4D" stroke-width="2" stroke-linecap="round" opacity="0.55" fill="none"/>
    <path d="M59 58.2 Q67 55 75 57" stroke="#0F7A4D" stroke-width="2" stroke-linecap="round" opacity="0.55" fill="none"/>
  </g>
</svg>`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const iconSvg = buildIconSvg(512, false);
  await writeFile(path.join(OUT_DIR, 'icon.svg'), iconSvg, 'utf8');

  const targets = [
    { file: 'icon-192.png', size: 192, maskable: false },
    { file: 'icon-512.png', size: 512, maskable: false },
    { file: 'icon-512-maskable.png', size: 512, maskable: true },
    { file: 'apple-touch-icon.png', size: 180, maskable: true },
  ];

  for (const t of targets) {
    const svg = Buffer.from(buildIconSvg(t.size, t.maskable));
    await sharp(svg).png().toFile(path.join(OUT_DIR, t.file));
  }

  // Also generate Android mipmap launcher icons if android/ already exists
  const androidResDir = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
  const { existsSync } = await import('node:fs');
  if (existsSync(androidResDir)) {
    const mipmaps = [
      { dir: 'mipmap-mdpi', size: 48, fgSize: 108 },
      { dir: 'mipmap-hdpi', size: 72, fgSize: 162 },
      { dir: 'mipmap-xhdpi', size: 96, fgSize: 216 },
      { dir: 'mipmap-xxhdpi', size: 144, fgSize: 324 },
      { dir: 'mipmap-xxxhdpi', size: 192, fgSize: 432 },
    ];

    for (const m of mipmaps) {
      const dir = path.join(androidResDir, m.dir);
      await mkdir(dir, { recursive: true });
      const launcherSvg = Buffer.from(buildIconSvg(m.size, false));
      const roundSvg = Buffer.from(buildIconSvg(m.size, true));
      await sharp(launcherSvg).png().toFile(path.join(dir, 'ic_launcher.png'));
      await sharp(launcherSvg).png().toFile(path.join(dir, 'ic_launcher_round.png'));
      await sharp(roundSvg).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
    }
  }

  console.log('Generated PWA & Android icons successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
