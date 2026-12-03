const ALLOWED_YOUTUBE_EMBED_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
]);

/**
 * Validates and normalizes an external HTTPS URL.
 * Rejects non-HTTPS schemes such as javascript:, data:, vbscript:, or http:.
 * @param {string | null | undefined} value
 * @returns {string | null}
 */
export function sanitizeExternalUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates a YouTube embed URL for safe iframe rendering.
 * Only allows https://(www.)youtube.com/embed/... or https://www.youtube-nocookie.com/embed/...
 * @param {string | null | undefined} value
 * @returns {string | null}
 */
export function sanitizeYouTubeEmbedUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_YOUTUBE_EMBED_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    if (!parsed.pathname.startsWith('/embed/') || parsed.pathname.length <= '/embed/'.length) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates an external image URL (HTTPS only).
 * @param {string | null | undefined} value
 * @returns {string | null}
 */
export function sanitizeImageUrl(value) {
  return sanitizeExternalUrl(value);
}
