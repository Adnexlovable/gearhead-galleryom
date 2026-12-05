export const HOME_SHARE_DEFAULT_IMAGE = "https://www.gearheadrc.store/og-image.jpg";

export function homeShareImage(media: Record<string, string>) {
  const value = media['og_image'];
  if (!value) return HOME_SHARE_DEFAULT_IMAGE;
  try {
    const url = new URL(value, 'https://www.gearheadrc.store');
    return url.protocol === 'https:' ? url.href : HOME_SHARE_DEFAULT_IMAGE;
  } catch {
    return HOME_SHARE_DEFAULT_IMAGE;
  }
}

/** Fit the entire photo on a share-sized canvas without cropping it. */
export async function prepareSharePhoto(source: Blob): Promise<File> {
  const bitmap = await createImageBitmap(source);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo preparation is unavailable.');
    const scale = Math.min(1200 / bitmap.width, 630 / bitmap.height);
    const width = bitmap.width * scale;
    const height = bitmap.height * scale;
    context.drawImage(bitmap, (1200 - width) / 2, (630 - height) / 2, width, height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Could not prepare photo.')), 'image/png');
    });
    return new File([blob], 'home-social-preview.png', { type: 'image/png' });
  } finally {
    bitmap.close();
  }
}