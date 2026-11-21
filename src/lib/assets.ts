const imageModules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/images/**/*.{png,jpg,jpeg,gif,webp,svg}',
  { eager: true },
);

const videoModules = import.meta.glob<string>(
  '../assets/videos/**/*.{mp4,webm,ogg}',
  { eager: true, import: 'default' },
);

function resolveAsset(
  modules: Record<string, { default?: ImageMetadata } | string>,
  filename: string,
): string {
  const normalized = filename.replace(/^\//, '').replace(/^img\//, '');
  const entry = Object.entries(modules).find(([path]) =>
    path.replace(/\\/g, '/').endsWith(`/${normalized}`),
  );
  if (!entry) {
    console.warn(`Asset not found: ${filename}`);
    return '';
  }
  const value = entry[1];
  if (typeof value === 'string') return value;
  return value.default?.src ?? '';
}

export function getImageUrl(filename: string): string {
  if (!filename) return '';
  if (
    filename.startsWith('http://') ||
    filename.startsWith('https://') ||
    filename.startsWith('data:') ||
    filename.startsWith('/_astro/') ||
    filename.startsWith('/@fs/') ||
    filename.startsWith('/src/') ||
    filename.startsWith('/assets/')
  ) {
    return filename;
  }
  return resolveAsset(imageModules, filename);
}

export function getVideoUrl(filename: string): string {
  if (!filename) return '';
  if (
    filename.startsWith('http://') ||
    filename.startsWith('https://') ||
    filename.startsWith('data:') ||
    filename.startsWith('/_astro/') ||
    filename.startsWith('/@fs/') ||
    filename.startsWith('/src/') ||
    filename.startsWith('/assets/')
  ) {
    return filename;
  }
  return resolveAsset(videoModules, filename);
}
