import { siteConfig } from '@/lib/seo';
import { acaiCups, smoothies, toppings } from '@/lib/menu-data';
import { LOCATIONS } from '@/lib/locations-data';
import { faqGroups } from '@/lib/faq-data';
import { blogPosts, getBlogPost } from '@/lib/blog-posts';

export const AGENT_LINK_HEADER = [
  '</llms.txt>; rel="alternate"; type="text/plain"; title="LLM-friendly site summary"',
  '</index.md>; rel="alternate"; type="text/markdown"; title="Markdown representation"',
  '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"; title="MCP Server Card"',
].join(', ');

function renderMenuSection(): string[] {
  const lines: string[] = [];
  lines.push('## Açaí Cups (Prices in Albanian Lek, ALL)');
  lines.push('');
  for (const item of acaiCups) {
    lines.push(`- **${item.title}** — ${item.description} (${item.priceMedium} ALL Medium / ${item.priceLarge} ALL Large)`);
  }
  lines.push('');
  lines.push('## Smoothies (Prices in Albanian Lek, ALL)');
  lines.push('');
  for (const item of smoothies) {
    lines.push(`- **${item.title}** — ${item.description} (${item.priceValue} ALL)`);
  }
  lines.push('');
  lines.push('## Create Your Own & Toppings');
  lines.push('');
  lines.push('- **Create Your Own Açaí Cup**: Base + granola — 490 ALL (Medium) / 590 ALL (Large), plus toppings');
  lines.push('- **Create Your Own Smoothie**: Base + milk — 400 ALL, plus toppings');
  lines.push('');
  lines.push('### Toppings');
  lines.push('');
  for (const t of toppings) {
    lines.push(`- ${t.name}: ${t.priceValue} ALL`);
  }
  return lines;
}

function renderLocationsSection(): string[] {
  const lines: string[] = [];
  lines.push('## Store Locations');
  lines.push('');
  for (const loc of LOCATIONS) {
    const phonePart = loc.phone ? ` | Phone: ${loc.phone}` : '';
    lines.push(`- **${loc.name}** (${loc.tag}) — ${loc.address}, Albania | Hours: ${loc.hours}${phonePart} | [Map](${loc.mapLink})`);
  }
  return lines;
}

export function renderPageMarkdown(rawPath: string): string | null {
  const normalized = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '');

  if (normalized === '/' || normalized === '/index.md') {
    return [
      `# ${siteConfig.name}`,
      '',
      `> ${siteConfig.description}`,
      '',
      `**Tagline:** ${siteConfig.tagline}`,
      `**Website:** ${siteConfig.url}`,
      `**Contact:** ${siteConfig.phone} | ${siteConfig.email}`,
      '',
      '## Taste The Soul of Brazil',
      '',
      'Experience the pure, authentic rhythm of the Amazon. We import flash-frozen Brazilian açaí pulp directly from Amazonian producers and craft bowls and smoothies fresh to order — never powdered mixes or imitation blends.',
      '',
      '## Featured Menu & Prices',
      '',
      'All prices are in Albanian Lek (ALL). Full menu: ' + `${siteConfig.url}/menu`,
      '',
      ...acaiCups.map(
        (c) => `- **${c.title}**: ${c.description} — Medium ${c.priceMedium} ALL / Large ${c.priceLarge} ALL`
      ),
      ...smoothies.map(
        (s) => `- **${s.title} Smoothie**: ${s.description} — ${s.priceValue} ALL`
      ),
      '- **Create Your Own Bowl**: from 490 ALL (M) / 590 ALL (L) | **Create Your Own Smoothie**: from 400 ALL',
      '',
      ...renderLocationsSection(),
      '',
      '## Key Resources',
      '',
      `- [Full Menu & Prices](${siteConfig.url}/menu)`,
      `- [Store Locations & Hours](${siteConfig.url}/locations)`,
      `- [Nutrition & Allergens](${siteConfig.url}/nutrition)`,
      `- [Frequently Asked Questions](${siteConfig.url}/faq)`,
      `- [Wholesale Distribution](${siteConfig.url}/wholesale)`,
      `- [The Açaí Journal (Blog)](${siteConfig.url}/blog)`,
      `- [About Us](${siteConfig.url}/about)`,
      `- [Contact](${siteConfig.url}/contact)`,
      `- [llms.txt](${siteConfig.url}/llms.txt)`,
      `- [MCP Server Card](${siteConfig.url}/.well-known/mcp/server-card.json)`,
      '',
    ].join('\n');
  }

  if (normalized === '/menu') {
    return [
      `# ${siteConfig.name} — Menu & Prices`,
      '',
      `All prices are in Albanian Lek (ALL). Canonical URL: ${siteConfig.url}/menu`,
      '',
      ...renderMenuSection(),
      '',
    ].join('\n');
  }

  if (normalized === '/locations') {
    return [
      `# ${siteConfig.name} — Locations`,
      '',
      `Canonical URL: ${siteConfig.url}/locations`,
      '',
      ...renderLocationsSection(),
      '',
    ].join('\n');
  }

  if (normalized === '/faq') {
    const lines = [`# ${siteConfig.name} — Frequently Asked Questions`, '', `Canonical URL: ${siteConfig.url}/faq`, ''];
    for (const group of faqGroups) {
      lines.push(`## ${group.title}`, '');
      for (const item of group.items) {
        lines.push(`### ${item.q}`, '', item.a, '');
      }
    }
    return lines.join('\n');
  }

  if (normalized === '/nutrition') {
    return [
      `# ${siteConfig.name} — Nutrition & Allergens`,
      '',
      `Canonical URL: ${siteConfig.url}/nutrition`,
      '',
      'Our pure açaí base is dairy-free, gluten-free, and vegan. Toppings such as granola, peanut butter, hazelnut/pistachio creams, and milk contain allergens.',
      '',
      '## Açaí Cups (16 oz standard)',
      '',
      '- **Trancoso**: 480 kcal | Sugar 32g | Fat 18g | Fiber 9g | Allergens: Dairy',
      '- **Búzios**: 540 kcal | Sugar 38g | Fat 20g | Fiber 8g | Allergens: Dairy, Tree Nuts',
      '- **Ipanema**: 510 kcal | Sugar 29g | Fat 22g | Fiber 10g | Allergens: Tree Nuts',
      '- **Recife**: 440 kcal | Sugar 30g | Fat 14g | Fiber 9g | Allergens: None',
      '- **Brasília**: 520 kcal | Sugar 27g | Fat 24g | Fiber 11g | Allergens: Peanuts',
      '- **Make Your Own (base)**: 320 kcal | Sugar 14g | Fat 13g | Fiber 8g | Allergens: Varies by topping',
      '',
      '## Smoothies (12 oz standard)',
      '',
      '- **Tiara**: 310 kcal | Sugar 24g | Fat 9g | Fiber 5g | Allergens: Dairy',
      '- **Fortaleza**: 290 kcal | Sugar 26g | Fat 8g | Fiber 5g | Allergens: Dairy',
      '- **The Açaí Club**: 350 kcal | Sugar 31g | Fat 9g | Fiber 6g | Allergens: Dairy',
      '- **Create Your Own (base)**: 260 kcal | Sugar 18g | Fat 7g | Fiber 5g | Allergens: Varies by topping',
      '',
    ].join('\n');
  }

  if (normalized === '/wholesale') {
    return [
      `# ${siteConfig.name} — Wholesale & Distribution`,
      '',
      `Canonical URL: ${siteConfig.url}/wholesale`,
      '',
      'As direct distributors of authentic Brazilian açaí in Albania, we supply flash-frozen Amazonian açaí pulp to cafés, gyms, juice bars, and hospitality businesses.',
      '',
      '- **Direct Sourcing**: Sourced directly from Amazon region producers in Brazil.',
      '- **Cold-Chain Delivery**: Flash-frozen near harvest and shipped under controlled temperatures.',
      '- **Flexible Volume**: Case-size orders or recurring bulk supply.',
      '',
      `Inquire: ${siteConfig.url}/contact?subject=wholesale | ${siteConfig.email} | ${siteConfig.phone}`,
      '',
    ].join('\n');
  }

  if (normalized === '/about') {
    return [
      `# About ${siteConfig.name}`,
      '',
      `Canonical URL: ${siteConfig.url}/about`,
      '',
      siteConfig.description,
      '',
      'Founded in Tirana, The Açaí Club brings authentic Brazilian Amazonian açaí culture to Albania, controlling cold-chain sourcing directly from Brazil to our stores.',
      '',
    ].join('\n');
  }

  if (normalized === '/blog') {
    return [
      `# ${siteConfig.name} — The Açaí Journal`,
      '',
      `Canonical URL: ${siteConfig.url}/blog`,
      '',
      ...blogPosts.map(
        (p) => `- [${p.title}](${siteConfig.url}/blog/${p.slug}) (${p.date}, ${p.category}, ${p.readTime}) — ${p.excerpt}`
      ),
      '',
    ].join('\n');
  }

  if (normalized.startsWith('/blog/')) {
    const slug = normalized.slice('/blog/'.length);
    const post = getBlogPost(slug);
    if (!post) return null;
    return [
      `# ${post.title}`,
      '',
      `Category: ${post.category} | Published: ${post.date} | ${post.readTime}`,
      `Canonical URL: ${siteConfig.url}/blog/${post.slug}`,
      '',
      `> ${post.excerpt}`,
      '',
      ...post.body.flatMap((para) => [para, '']),
    ].join('\n');
  }

  const staticPages: Record<string, { title: string; summary: string }> = {
    '/contact': {
      title: 'Contact The Açaí Club',
      summary: `Reach out for general inquiries, wholesale, franchise, careers, or feedback. Email: ${siteConfig.email} | Phone: ${siteConfig.phone} | Flagship: ${siteConfig.address.full}`,
    },
    '/franchise': {
      title: 'Franchise Opportunities',
      summary: `Partner with The Açaí Club to bring Albania's premier Brazilian açaí brand to new locations. Direct supply chain and brand support. Inquire at ${siteConfig.url}/contact?subject=franchise.`,
    },
    '/careers': {
      title: 'Careers at The Açaí Club',
      summary: `Join our store and operations team in Tirana and seasonal coastal locations. Apply via ${siteConfig.url}/contact?subject=careers.`,
    },
    '/reviews': {
      title: 'Customer Reviews',
      summary: `Customer reviews and ratings (4.8/5) for The Açaí Club in Tirana, Albania.`,
    },
    '/community': {
      title: 'The Açaí Club Community',
      summary: `Events, collaborations, and lifestyle stories from The Açaí Club across Albania.`,
    },
    '/privacy-policy': {
      title: 'Privacy Policy',
      summary: `Privacy policy for ${siteConfig.name} (${siteConfig.url}). Contact: ${siteConfig.email}.`,
    },
    '/cookie-policy': {
      title: 'Cookie Policy',
      summary: `Cookie policy for ${siteConfig.name} (${siteConfig.url}).`,
    },
    '/terms-of-service': {
      title: 'Terms of Service',
      summary: `Terms of service for ${siteConfig.name} (${siteConfig.url}).`,
    },
  };

  const page = staticPages[normalized];
  if (page) {
    return [
      `# ${page.title}`,
      '',
      `Canonical URL: ${siteConfig.url}${normalized}`,
      '',
      page.summary,
      '',
    ].join('\n');
  }

  return null;
}
