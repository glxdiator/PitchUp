/**
 * Uploaded images are served by the API under /uploads/<uuid>.png.
 *
 * The path is used as-is: in production the API and the React app share one origin, and
 * in development the Vite dev server proxies /uploads through to the API (see
 * vite.config.mjs). Remote URLs (Unsplash, any http(s) address) and data URLs are already
 * absolute and pass through untouched.
 *
 * Lives in utils rather than apiService so presentational components can use it without
 * importing the network layer.
 */
export function resolveImageUrl(url) {
  return url || ''
}
