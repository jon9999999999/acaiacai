import { siteConfig } from '@/lib/seo';
import { acaiCups, smoothies } from '@/lib/menu-data';
import { faqGroups } from '@/lib/faq-data';

export default function HomeJsonLd() {
  const orgId = `${siteConfig.url}/#organization`;
  const businessId = `${siteConfig.url}/#business`;
  const websiteId = `${siteConfig.url}/#website`;

  const productListItems = [
    ...acaiCups.map((cup, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: `${cup.title} Açaí Bowl`,
        description: cup.description,
        image: `${siteConfig.url}${encodeURI(cup.image)}`,
        brand: { '@type': 'Brand', name: siteConfig.name },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'ALL',
          lowPrice: cup.priceMedium,
          highPrice: cup.priceLarge,
          offerCount: 2,
          availability: 'https://schema.org/InStock',
          url: `${siteConfig.url}/menu`,
          offers: [
            {
              '@type': 'Offer',
              name: `${cup.title} (Medium)`,
              price: cup.priceMedium,
              priceCurrency: 'ALL',
              availability: 'https://schema.org/InStock',
              url: `${siteConfig.url}/menu`,
            },
            {
              '@type': 'Offer',
              name: `${cup.title} (Large)`,
              price: cup.priceLarge,
              priceCurrency: 'ALL',
              availability: 'https://schema.org/InStock',
              url: `${siteConfig.url}/menu`,
            },
          ],
        },
      },
    })),
    ...smoothies.map((smoothie, index) => ({
      '@type': 'ListItem',
      position: acaiCups.length + index + 1,
      item: {
        '@type': 'Product',
        name: `${smoothie.title} Açaí Smoothie`,
        description: smoothie.description,
        image: `${siteConfig.url}${encodeURI(smoothie.image)}`,
        brand: { '@type': 'Brand', name: siteConfig.name },
        offers: {
          '@type': 'Offer',
          name: smoothie.title,
          price: smoothie.priceValue,
          priceCurrency: 'ALL',
          availability: 'https://schema.org/InStock',
          url: `${siteConfig.url}/menu`,
        },
      },
    })),
  ];

  const featuredFaqs = [
    faqGroups[0]?.items[2],
    faqGroups[2]?.items[0],
    faqGroups[3]?.items[0],
    faqGroups[4]?.items[2],
  ].filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${siteConfig.url}/#webpage`,
        url: siteConfig.url,
        name: `${siteConfig.name} | Albania's Biggest Açaí Store, Tirana`,
        description: siteConfig.description,
        isPartOf: { '@id': websiteId },
        about: { '@id': businessId },
        mainEntity: { '@id': `${siteConfig.url}/#catalog` },
      },
      {
        '@type': 'ItemList',
        '@id': `${siteConfig.url}/#catalog`,
        name: 'The Açaí Club Signature Bowls & Smoothies',
        url: `${siteConfig.url}/menu`,
        numberOfItems: productListItems.length,
        itemListElement: productListItems,
      },
      {
        '@type': 'Menu',
        name: 'The Açaí Club Menu',
        url: `${siteConfig.url}/menu`,
        hasMenuSection: [
          {
            '@type': 'MenuSection',
            name: 'Açaí Cups',
            hasMenuItem: acaiCups.map((cup) => ({
              '@type': 'MenuItem',
              name: cup.title,
              description: cup.description,
              offers: [
                {
                  '@type': 'Offer',
                  name: 'Medium',
                  price: cup.priceMedium,
                  priceCurrency: 'ALL',
                  url: `${siteConfig.url}/menu`,
                },
                {
                  '@type': 'Offer',
                  name: 'Large',
                  price: cup.priceLarge,
                  priceCurrency: 'ALL',
                  url: `${siteConfig.url}/menu`,
                },
              ],
            })),
          },
          {
            '@type': 'MenuSection',
            name: 'Smoothies',
            hasMenuItem: smoothies.map((s) => ({
              '@type': 'MenuItem',
              name: s.title,
              description: s.description,
              offers: {
                '@type': 'Offer',
                price: s.priceValue,
                priceCurrency: 'ALL',
                url: `${siteConfig.url}/menu`,
              },
            })),
          },
        ],
      },
      {
        '@type': 'Service',
        name: 'Wholesale Brazilian Açaí Pulp Distribution',
        serviceType: 'Food & Beverage Wholesale Distribution',
        description:
          'Direct cold-chain distribution of authentic flash-frozen Brazilian Amazonian açaí pulp to cafés, gyms, juice bars, and hospitality partners across Albania.',
        provider: { '@id': orgId },
        areaServed: {
          '@type': 'Country',
          name: 'Albania',
        },
        url: `${siteConfig.url}/wholesale`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: featuredFaqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
