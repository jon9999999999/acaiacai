import { NextRequest } from 'next/server';
import { AGENT_LINK_HEADER, renderPageMarkdown } from '@/lib/markdown';

export async function GET(request: NextRequest) {
  const path =
    request.headers.get('x-markdown-path') ||
    request.nextUrl.searchParams.get('path') ||
    '/';
  const markdown = renderPageMarkdown(path);

  if (!markdown) {
    return new Response(
      [
        '# 404 — Page Not Found',
        '',
        `The requested path \`${path}\` does not exist on The Açaí Club website.`,
        '',
        'Try one of these resources instead:',
        '- [Home](https://theacaiclub.al/)',
        '- [Full Menu & Prices](https://theacaiclub.al/menu)',
        '- [Store Locations](https://theacaiclub.al/locations)',
        '- [llms.txt](https://theacaiclub.al/llms.txt)',
        '- [XML Sitemap](https://theacaiclub.al/sitemap.xml)',
        '',
      ].join('\n'),
      {
        status: 404,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept',
          Link: AGENT_LINK_HEADER,
        },
      }
    );
  }

  return new Response(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      Link: AGENT_LINK_HEADER,
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
