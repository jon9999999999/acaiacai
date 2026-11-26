import { NextRequest, NextResponse } from 'next/server';
import { AGENT_LINK_HEADER } from '@/lib/markdown';

const NON_MARKDOWN_PREFIXES = ['/api/', '/_next/', '/.well-known/', '/mcp'];
const NON_MARKDOWN_EXACT = new Set(['/llms.txt', '/robots.txt', '/sitemap.xml', '/index.md']);

function parseAcceptQuality(acceptHeader: string, targetType: string): number {
  const parts = acceptHeader.split(',');
  let best = -1;
  for (const rawPart of parts) {
    const [mediaRaw, ...params] = rawPart.trim().toLowerCase().split(';');
    const media = mediaRaw.trim();
    if (media !== targetType) continue;
    let q = 1;
    for (const param of params) {
      const [k, v] = param.trim().split('=');
      if (k === 'q' && v !== undefined) {
        const parsed = Number.parseFloat(v);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    if (q > best) best = q;
  }
  return best;
}

function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const mdQ = parseAcceptQuality(acceptHeader, 'text/markdown');
  if (mdQ <= 0) return false;
  const htmlQ = parseAcceptQuality(acceptHeader, 'text/html');
  return htmlQ < 0 || mdQ >= htmlQ;
}

function isPageRoute(pathname: string): boolean {
  if (NON_MARKDOWN_EXACT.has(pathname)) return false;
  if (NON_MARKDOWN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return false;
  if (/\.[a-z0-9]+$/i.test(pathname)) return false;
  return true;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    isPageRoute(pathname) &&
    prefersMarkdown(request.headers.get('accept'))
  ) {
    const markdownUrl = request.nextUrl.clone();
    markdownUrl.pathname = '/api/markdown';
    markdownUrl.search = '';
    markdownUrl.searchParams.set('path', pathname);
    const mdRequestHeaders = new Headers(request.headers);
    mdRequestHeaders.set('x-markdown-path', pathname);
    const rewriteResponse = NextResponse.rewrite(markdownUrl, {
      request: { headers: mdRequestHeaders },
    });
    rewriteResponse.headers.set('Vary', 'Accept');
    rewriteResponse.headers.set('Link', AGENT_LINK_HEADER);
    return rewriteResponse;
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
  const isDev = process.env.NODE_ENV !== 'production';

  // Dev needs 'unsafe-eval' for HMR/fast refresh; production uses a strict nonce-based policy.
  const scriptSrc = isDev
    ? `'self' 'unsafe-eval' 'nonce-${nonce}'`
    : `'self' 'nonce-${nonce}' 'strict-dynamic'`;

  const cspHeader = `
    default-src 'self';
    script-src ${scriptSrc};
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com;
    img-src 'self' data: https:;
    media-src 'self';
    worker-src 'self' blob:;
    connect-src 'self' https://formsubmit.co https://api.mapbox.com https://events.mapbox.com;
    object-src 'none';
    base-uri 'self';
    form-action 'self' https://formsubmit.co;
    frame-ancestors 'self';
    upgrade-insecure-requests;
  `.replace(/\s{2,}/g, ' ').trim();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', cspHeader);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set('Content-Security-Policy', cspHeader);

  if (isPageRoute(pathname)) {
    response.headers.set('Vary', 'Accept');
    response.headers.append('Link', AGENT_LINK_HEADER);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|mp4|webm)$).*)',
  ],
};
