import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Code Related | Arizona SEO & Web Design | Local SEO in 14 Arizona Cities',
  description: 'Code Related gets Arizona businesses found on Google and Google Maps. Local SEO, fast websites and call tracking for 35 trades across Phoenix, Scottsdale, Tempe, Mesa and 10 more cities. From $875 a month, no contracts.',
  alternates: { canonical: 'https://coderelated.com/' },
  openGraph: { title: 'Code Related | Arizona SEO & Web Design', description: 'Get found on Google by customers in your Arizona city. Local SEO from $875 a month, no contracts.', url: 'https://coderelated.com/', siteName: 'Code Related', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#0B0B0D', width: 'device-width', initialScale: 1 };

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'ProfessionalService', '@id': 'https://coderelated.com/#org', name: 'Code Related', url: 'https://coderelated.com/', telephone: '+1-623-703-6353', email: 'sales@coderelated.com', priceRange: '$$',
      address: { '@type': 'PostalAddress', addressRegion: 'AZ', addressCountry: 'US' },
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '16:30' }],
      areaServed: ['Phoenix','Scottsdale','Tempe','Glendale','Mesa','Chandler','Gilbert','Fountain Hills','Cave Creek','Carefree','Flagstaff','Sedona','Prescott','Tucson'].map(c => ({ '@type': 'City', name: `${c}, AZ` })),
      makesOffer: [{ '@type': 'Offer', name: 'Local SEO', price: '875', priceCurrency: 'USD' }] },
    { '@type': 'WebSite', url: 'https://coderelated.com/', name: 'Code Related' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
