import { acaiCups, smoothies, toppings } from '@/lib/menu-data';
import { LOCATIONS } from '@/lib/locations-data';
import { faqGroups } from '@/lib/faq-data';
import { blogPosts, getBlogPost } from '@/lib/blog-posts';
import { siteConfig } from '@/lib/seo';

export type McpToolInputSchema = {
  type: 'object';
  properties: Record<string, { type: string; description: string; enum?: string[] }>;
  required?: string[];
  additionalProperties?: boolean;
};

export type McpToolDefinition = {
  name: string;
  description: string;
  inputSchema: McpToolInputSchema;
  execute: (args?: Record<string, unknown>) => Promise<{
    content: Array<{ type: 'text'; text: string }>;
    structuredContent?: Record<string, unknown>;
    isError?: boolean;
  }>;
};

export const MCP_SERVER_CARD = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  serverInfo: {
    name: 'theacaiclub-al',
    title: 'The Açaí Club',
    version: '1.0.0',
  },
  name: 'al.theacaiclub/mcp',
  title: 'The Açaí Club',
  description:
    'Read-only MCP server for The Açaí Club in Albania: menu items and prices in Albanian Lek (ALL), store locations and hours, FAQs, sourcing, and journal articles.',
  version: '1.0.0',
  websiteUrl: `${siteConfig.url}/`,
  transport: {
    type: 'streamable-http',
    endpoint: `${siteConfig.url}/mcp`,
  },
  remotes: [
    {
      type: 'streamable-http',
      url: `${siteConfig.url}/mcp`,
      supportedProtocolVersions: ['2025-11-25', '2025-06-18', '2025-03-26'],
    },
  ],
  capabilities: {
    tools: {
      listChanged: false,
    },
    resources: {
      subscribe: false,
      listChanged: false,
    },
    prompts: {
      listChanged: false,
    },
  },
  tools: [
    {
      name: 'get_menu',
      description:
        'Retrieve The Açaí Club menu items (açaí cups, smoothies, create-your-own bases, and toppings) with prices in Albanian Lek (ALL).',
    },
    {
      name: 'get_locations',
      description:
        'Retrieve all The Açaí Club store locations across Albania (Tirana, Durrës, Palasë, Ksamil) with addresses, hours, phone numbers, and map links.',
    },
    {
      name: 'search_faq',
      description:
        'Search frequently asked questions about authentic Brazilian açaí sourcing, nutrition, allergens, pricing, and ordering.',
    },
    {
      name: 'get_articles',
      description:
        'List or retrieve articles from The Açaí Journal blog on sourcing, nutrition, and pricing.',
    },
  ],
} as const;

export const mcpTools: McpToolDefinition[] = [
  {
    name: 'get_menu',
    description:
      'Retrieve The Açaí Club menu items (açaí cups, smoothies, create-your-own bases, and toppings) with prices in Albanian Lek (ALL).',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Filter by category: all, cups, smoothies, or toppings.',
          enum: ['all', 'cups', 'smoothies', 'toppings'],
        },
      },
      additionalProperties: false,
    },
    async execute(args = {}) {
      const category = typeof args.category === 'string' ? args.category.toLowerCase() : 'all';
      const data: Record<string, unknown> = {
        currency: 'ALL (Albanian Lek)',
        menuUrl: `${siteConfig.url}/menu`,
      };

      if (category === 'all' || category === 'cups') {
        data.acaiCups = acaiCups.map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          priceMedium: c.priceMedium,
          priceLarge: c.priceLarge,
          currency: 'ALL',
        }));
        data.createYourOwnCup = {
          description: 'Pure açaí base + granola (+ extra toppings)',
          priceMedium: 490,
          priceLarge: 590,
          currency: 'ALL',
        };
      }

      if (category === 'all' || category === 'smoothies') {
        data.smoothies = smoothies.map((s) => ({
          id: s.id,
          title: s.title,
          description: s.description,
          price: s.priceValue,
          currency: 'ALL',
        }));
        data.createYourOwnSmoothie = {
          description: 'Pure açaí base + milk (+ extra toppings)',
          price: 400,
          currency: 'ALL',
        };
      }

      if (category === 'all' || category === 'toppings') {
        data.toppings = toppings.map((t) => ({
          name: t.name,
          price: t.priceValue,
          currency: 'ALL',
        }));
      }

      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      };
    },
  },
  {
    name: 'get_locations',
    description:
      'Retrieve The Açaí Club store locations in Albania with addresses, opening hours, phone numbers, coordinates, and map links.',
    inputSchema: {
      type: 'object',
      properties: {
        city: {
          type: 'string',
          description: 'Optional city or region filter (e.g., Tirana, Durrës, Palasë, Ksamil).',
        },
      },
      additionalProperties: false,
    },
    async execute(args = {}) {
      const city = typeof args.city === 'string' ? args.city.trim().toLowerCase() : '';
      const filtered = city
        ? LOCATIONS.filter(
            (loc) =>
              loc.name.toLowerCase().includes(city) ||
              loc.address.toLowerCase().includes(city) ||
              loc.tag.toLowerCase().includes(city)
          )
        : LOCATIONS;

      const data = {
        locationsUrl: `${siteConfig.url}/locations`,
        count: filtered.length,
        locations: filtered,
      };

      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      };
    },
  },
  {
    name: 'search_faq',
    description:
      'Search frequently asked questions about Brazilian açaí sourcing, nutrition, allergens, pricing, and ordering.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional keyword to filter questions and answers (omit to return all FAQs).',
        },
      },
      additionalProperties: false,
    },
    async execute(args = {}) {
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
      const matches = faqGroups.flatMap((group) =>
        group.items
          .filter(
            (item) =>
              !query ||
              item.q.toLowerCase().includes(query) ||
              item.a.toLowerCase().includes(query) ||
              group.title.toLowerCase().includes(query)
          )
          .map((item) => ({
            topic: group.title,
            question: item.q,
            answer: item.a,
          }))
      );

      const data = {
        faqUrl: `${siteConfig.url}/faq`,
        count: matches.length,
        items: matches,
      };

      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      };
    },
  },
  {
    name: 'get_articles',
    description:
      'List all articles or retrieve a specific article by slug from The Açaí Journal blog.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description: 'Optional article slug (e.g., what-is-acai, why-your-bowl-costs-more).',
        },
      },
      additionalProperties: false,
    },
    async execute(args = {}) {
      const slug = typeof args.slug === 'string' ? args.slug.trim() : '';
      if (slug) {
        const post = getBlogPost(slug);
        if (!post) {
          return {
            content: [{ type: 'text', text: `No article found for slug "${slug}".` }],
            isError: true,
          };
        }
        const data = { url: `${siteConfig.url}/blog/${post.slug}`, ...post };
        return {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
        };
      }

      const data = {
        blogUrl: `${siteConfig.url}/blog`,
        articles: blogPosts.map((p) => ({
          slug: p.slug,
          title: p.title,
          category: p.category,
          date: p.date,
          readTime: p.readTime,
          excerpt: p.excerpt,
          url: `${siteConfig.url}/blog/${p.slug}`,
        })),
      };

      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
      };
    },
  },
];
