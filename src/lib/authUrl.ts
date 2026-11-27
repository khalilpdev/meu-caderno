/**
 * Parses Supabase auth redirects. With the implicit flow the tokens arrive in the
 * URL fragment (`#access_token=...`); some providers put them in the query string.
 */
export function parseAuthUrl(url: string): Record<string, string> {
  const hashIndex = url.indexOf('#');
  const queryIndex = url.indexOf('?');
  let raw = '';
  if (hashIndex >= 0) {
    raw = url.slice(hashIndex + 1);
  } else if (queryIndex >= 0) {
    raw = url.slice(queryIndex + 1);
  }
  const params = new URLSearchParams(raw);
  const result: Record<string, string> = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

export function isAuthCallbackUrl(url: string): boolean {
  return url.includes('access_token=') || url.includes('error=') || url.includes('code=');
}
