import './globals.css';

export const metadata = {
  title: 'LeoShift Packers & Movers | Best Packers & Movers in Odisha, Bhubaneswar & Kolkata',
  description:
    'LeoShift Packers & Movers provides professional home shifting, office relocation, packing, transportation and moving services in Odisha, Bhubaneswar, Kolkata and across India.',
  keywords: [
    'LeoShift Packers Movers',
    'packers and movers Odisha',
    'packers and movers Bhubaneswar',
    'packers and movers Kolkata',
    'packers movers Balasore',
    'home shifting services',
    'household shifting',
    'office relocation',
    'local shifting',
    'intercity shifting',
    'packing and moving services',
    'furniture shifting',
    'transportation services',
  ],
  authors: [{ name: 'LeoShift Packers & Movers' }],
  robots: 'index, follow',
  alternates: {
    canonical: 'https://leoshift.in/',
  },
  openGraph: {
    title: 'LeoShift Packers & Movers | Best Packers & Movers in Odisha',
    description:
      'Professional packing, home shifting, office relocation and transportation services across Odisha, Bhubaneswar, Kolkata and India.',
    url: 'https://leoshift.in/',
    siteName: 'LeoShift Packers & Movers',
    images: ['https://leoshift.in/img/logo.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LeoShift Packers & Movers | Odisha, Bhubaneswar & Kolkata',
    description:
      'Reliable packers and movers for home shifting, office relocation, packing and transportation services.',
    images: ['https://leoshift.in/img/logo.png'],
  },
};

const movingCompanyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MovingCompany',
  '@id': 'https://leoshift.in/#movingcompany',
  name: 'LeoShift Packers & Movers',
  url: 'https://leoshift.in/',
  logo: 'https://leoshift.in/img/logo.png',
  image: 'https://leoshift.in/img/logo.png',
  description:
    'LeoShift Packers & Movers provides professional home shifting, household shifting, office relocation, packing, transportation and moving services in Odisha, Bhubaneswar, Kolkata and across India.',
  priceRange: '₹₹',
  areaServed: [
    { '@type': 'State', name: 'Odisha' },
    { '@type': 'City', name: 'Bhubaneswar' },
    { '@type': 'City', name: 'Balasore' },
    { '@type': 'City', name: 'Cuttack' },
    { '@type': 'City', name: 'Puri' },
    { '@type': 'City', name: 'Kolkata' },
    { '@type': 'Country', name: 'India' },
  ],
  serviceType: [
    'Packers and Movers',
    'Home Shifting',
    'Household Shifting',
    'Office Relocation',
    'Local Shifting',
    'Intercity Moving',
    'Packing and Unpacking',
    'Furniture Shifting',
    'Transportation Services',
    'Storage Services',
  ],
  sameAs: ['https://www.facebook.com/', 'https://www.instagram.com/'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(movingCompanyJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
