import { AGENT_LINK_HEADER, renderPageMarkdown } from '@/lib/markdown';

export async function GET() {
  const markdown = renderPageMarkdown('/') ?? '';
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
