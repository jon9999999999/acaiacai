import { siteConfig } from '@/lib/seo';

const AI_CRAWLERS = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'Claude-Web',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'GoogleOther',
  'Applebot-Extended',
  'Bingbot',
  'CCBot',
  'Amazonbot',
  'Meta-ExternalAgent',
];

export async function GET() {
  const lines: string[] = [
    '# robots.txt for The Açaí Club (https://theacaiclub.al)',
    '# Content Signals policy: https://contentsignals.org/',
    '',
    'User-agent: *',
    'Allow: /',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    '',
  ];

  // Explicit allow rules for AI crawlers / answer engines (GEO)
  for (const agent of AI_CRAWLERS) {
    lines.push(`User-agent: ${agent}`);
    lines.push('Allow: /');
    lines.push('Content-Signal: search=yes, ai-input=yes, ai-train=no');
    lines.push('');
  }

  lines.push(`Sitemap: ${siteConfig.url}/sitemap.xml`);
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
