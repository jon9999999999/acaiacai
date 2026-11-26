import { siteConfig } from '@/lib/seo';

export default function LocalBusinessJsonLd() {
  const orgId = `${siteConfig.url}/#organization`;
  const businessId = `${siteConfig.url}/#business`;
  const websiteId = `${siteConfig.url}/#website`;

  const postalAddress = {
    '@type': 'PostalAddress',
    streetAddress: siteConfig.address.street,
    addressLocality: siteConfig.address.locality,
    postalCode: siteConfig.address.postalCode,
    addressRegion: siteConfig.address.region,
    addressCountry: siteConfig.address.country,
  };

  const jsonLd = {
    '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': orgId,
            name: siteConfig.name,
            alternateName: 'Açaí Club Tirana',
            description: siteConfig.description,
            url: siteConfig.url,
            logo: {
              '@type': 'ImageObject',
              url: `${siteConfig.url}${siteConfig.ogImage.url}`,
              width: siteConfig.ogImage.width,
              height: siteConfig.ogImage.height,
            },
            image: `${siteConfig.url}${siteConfig.ogImage.url}`,
            email: siteConfig.email,
            telephone: siteConfig.phone,
            slogan: siteConfig.tagline,
            address: postalAddress,
            contactPoint: [
              {
                '@type': 'ContactPoint',
                telephone: siteConfig.phone,
                email: siteConfig.email,
                contactType: 'customer service',
                areaServed: 'AL',
                availableLanguage: ['English', 'Albanian'],
              },
            ],
            sameAs: [
              siteConfig.social.instagram,
              siteConfig.social.tiktok,
              siteConfig.social.linktree,
              'https://maps.app.goo.gl/PtHFhff2EShS7Wuh8',
            ],
          },
        {
            '@type': ['LocalBusiness', 'CafeOrCoffeeShop'],
            '@id': businessId,
            name: siteConfig.name,
            alternateName: 'Açaí Club Tirana',
            description: siteConfig.description,
            url: siteConfig.url,
            telephone: siteConfig.phone,
            email: siteConfig.email,
            image: `${siteConfig.url}${siteConfig.ogImage.url}`,
            logo: `${siteConfig.url}${siteConfig.ogImage.url}`,
            priceRange: '$$',
            currenciesAccepted: 'ALL',
            servesCuisine: ['Açaí', 'Brazilian', 'Smoothies', 'Healthy'],
            slogan: siteConfig.tagline,
            parentOrganization: { '@id': orgId },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.8',
              reviewCount: '6',
              bestRating: '5',
              worstRating: '1',
            },
            hasMenu: `${siteConfig.url}/menu`,
            address: postalAddress,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 41.3217,
              longitude: 19.8142,
            },
            areaServed: {
              '@type': 'City',
              name: 'Tirana',
              containedInPlace: {
                '@type': 'Country',
                name: 'Albania',
              },
            },
            openingHoursSpecification: [
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: [
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                  'Saturday',
                  'Sunday',
                ],
                opens: '10:00',
                closes: '23:00',
              },
            ],
            sameAs: [
              siteConfig.social.instagram,
              siteConfig.social.tiktok,
              siteConfig.social.linktree,
              'https://maps.app.goo.gl/PtHFhff2EShS7Wuh8',
            ],
            hasMap: 'https://maps.app.goo.gl/PtHFhff2EShS7Wuh8',
      },
        {
          '@type': 'WebSite',
          '@id': websiteId,
          name: siteConfig.name,
          url: siteConfig.url,
          description: siteConfig.description,
          inLanguage: 'en',
          publisher: { '@id': orgId },
        },
      ],
    };

    return(
    <script
      type = "application/ld+json"
      dangerouslySetInnerHTML = {{ __html: JSON.stringify(jsonLd)
  }
}
    />
  );
}
