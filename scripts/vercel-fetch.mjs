// Optional: lets the e2e test reach a protected Vercel preview deployment. Set VERCEL_BYPASS to the
// project's "Protection Bypass for Automation" secret; every request then carries the bypass header.
export function install() {
  const real = globalThis.fetch;
  globalThis.fetch = (url, init = {}) => real(url, { ...init, headers: { ...(init.headers || {}), 'x-vercel-protection-bypass': process.env.VERCEL_BYPASS } });
}
