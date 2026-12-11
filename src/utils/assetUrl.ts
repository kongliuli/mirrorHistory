/** Resolve root-relative catalogue assets against the Vite deployment path. */
export function assetUrl(url: string, base = import.meta.env?.BASE_URL ?? '/'): string {
  return url.startsWith('/') && !url.startsWith('//') ? `${base}${url.slice(1)}` : url;
}
