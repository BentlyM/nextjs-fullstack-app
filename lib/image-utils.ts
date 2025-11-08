/**
 * Validates if a URL is valid for Next.js Image component
 * Next.js Image requires either:
 * - Relative paths starting with "/"
 * - Absolute URLs (http:// or https://)
 */
export function isValidImageUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return false;
  }
  
  const trimmed = url.trim();
  
  // Check if it's a relative path starting with /
  if (trimmed.startsWith('/')) {
    return true;
  }
  
  // Check if it's an absolute URL
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return true;
  }
  
  return false;
}

/**
 * Gets a safe image URL, returning null if invalid
 */
export function getSafeImageUrl(url: string | null | undefined): string | null {
  if (isValidImageUrl(url)) {
    return url!.trim();
  }
  return null;
}

