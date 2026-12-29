import { isSafeMediaUrl } from './portalLogic';

const CLOUDINARY_TRANSFORM_KEYS = new Set([
  'w', 'h', 'c', 'f', 'q', 'g', 'dpr', 'fl', 'e', 'ar', 'b', 'bo', 'r',
  'x', 'y', 'z', 't', 'l', 'u', 'o', 'a', 'dn', 'br', 'so', 'eo', 'du',
  'ac', 'vc', 'fps', 'sp', 'pg', 'cs', 'co', 'if', 'ki', 'dl', 'vs',
]);

function isCloudinaryTransformSegment(segment: string): boolean {
  if (!segment || /^v\d+$/.test(segment)) return false;
  return segment.split(',').every((token) => {
    const idx = token.indexOf('_');
    return idx > 0 && CLOUDINARY_TRANSFORM_KEYS.has(token.slice(0, idx));
  });
}

/**
 * Attempts to resolve the highest available quality version of a media URL.
 * For Cloudinary delivery URLs, strips resize/crop/quality transforms so downloads are full HD.
 */
export function getHdMediaUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.includes('res.cloudinary.com') && trimmed.includes('/upload/')) {
    try {
      const parsed = new URL(trimmed);
      const parts = parsed.pathname.split('/');
      const uploadIdx = parts.indexOf('upload');
      if (uploadIdx !== -1) {
        let cursor = uploadIdx + 1;
        while (cursor < parts.length && isCloudinaryTransformSegment(parts[cursor])) {
          cursor += 1;
        }
        parsed.pathname = [...parts.slice(0, uploadIdx + 1), ...parts.slice(cursor)].join('/');
        return parsed.toString();
      }
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export function sanitizeDownloadFilename(label: string, fallbackExt: string): string {
  const base = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  const ext = fallbackExt.replace(/^\./, '').toLowerCase() || 'jpg';
  return `${base || 'ghs_media'}.${ext}`;
}

function guessExtensionFromUrl(url: string, kind: 'image' | 'video'): string {
  const clean = url.split('?')[0].split('#')[0];
  const lastDot = clean.lastIndexOf('.');
  if (lastDot !== -1) {
    const ext = clean.slice(lastDot + 1).toLowerCase();
    if (/^[a-z0-9]{2,5}$/.test(ext)) return ext;
  }
  return kind === 'video' ? 'mp4' : 'jpg';
}

const NON_CLOUDINARY_IMAGE_TIMEOUT_MS = 15_000;

/**
 * Builds a full-HD Cloudinary attachment download URL that instructs Cloudinary's CDN
 * to stream the original asset directly with a Content-Disposition download header.
 * Avoids buffering large videos or photos inside browser JS memory.
 */
export function buildCloudinaryAttachmentUrl(rawUrl: string, filename: string): string {
  const hdUrl = getHdMediaUrl(rawUrl);
  if (!hdUrl || !hdUrl.includes('res.cloudinary.com') || !hdUrl.includes('/upload/')) {
    return hdUrl;
  }
  try {
    const parsed = new URL(hdUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return hdUrl;
    const parts = parsed.pathname.split('/');
    const uploadIdx = parts.indexOf('upload');
    if (uploadIdx === -1) return hdUrl;

    const baseWithoutExt = filename.replace(/\.[a-z0-9]{1,8}$/i, '');
    const safeAttachmentName =
      baseWithoutExt
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 64) || 'ghs_media';

    parsed.pathname = [
      ...parts.slice(0, uploadIdx + 1),
      `fl_attachment:${safeAttachmentName}`,
      ...parts.slice(uploadIdx + 1),
    ].join('/');
    return parsed.toString();
  } catch {
    return hdUrl;
  }
}

function triggerDirectDownload(url: string, filename: string, openInNewTab: boolean): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  if (openInNewTab) {
    link.target = '_blank';
  }
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function downloadMediaFile(
  rawUrl: string,
  title: string,
  kind: 'image' | 'video' = 'image'
): Promise<'downloaded' | 'opened' | 'invalid'> {
  if (!isSafeMediaUrl(rawUrl)) return 'invalid';
  const hdUrl = getHdMediaUrl(rawUrl);
  const ext = guessExtensionFromUrl(hdUrl, kind);
  const filename = sanitizeDownloadFilename(title, ext);

  const isCloudinaryAsset =
    hdUrl.includes('res.cloudinary.com') && hdUrl.includes('/upload/');

  // Stream Cloudinary assets (image & video) directly from CDN with Content-Disposition attachment.
  // Zero browser RAM buffering prevents crashes on mobile phones and scales to 20,000+ visitors.
  if (isCloudinaryAsset) {
    const attachmentUrl = buildCloudinaryAttachmentUrl(hdUrl, filename);
    triggerDirectDownload(attachmentUrl, filename, false);
    return 'downloaded';
  }

  // Never buffer arbitrary external videos into JS memory via fetch().blob().
  if (kind === 'video') {
    triggerDirectDownload(hdUrl, filename, true);
    return 'opened';
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), NON_CLOUDINARY_IMAGE_TIMEOUT_MS);
  try {
    const response = await fetch(hdUrl, { mode: 'cors', signal: controller.signal });
    if (!response.ok) throw new Error('Network response not ok');
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    triggerDirectDownload(objectUrl, filename, false);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return 'downloaded';
  } catch {
    // Fallback for cross-origin hosts that disallow fetch CORS or time out
    triggerDirectDownload(hdUrl, filename, true);
    return 'opened';
  } finally {
    window.clearTimeout(timeoutId);
  }
}
