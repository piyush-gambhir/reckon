import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/jetbrains-mono';
import type { CSSProperties } from 'react';
import { Provider } from '@/components/provider';
import { homeSocialImage } from '@/lib/metadata';
import {
  site,
  siteMetadataDescription,
} from '@/lib/site';
import { siteUrl } from '@/lib/shared';
import './global.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: site.name,
  title: {
    default: `${site.name}: ${site.tagline}`,
    template: `%s · ${site.name}`,
  },
  description: siteMetadataDescription,
  authors: [{ name: 'Piyush Gambhir', url: 'https://github.com/piyush-gambhir' }],
  creator: 'Piyush Gambhir',
  publisher: 'Piyush Gambhir',
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [{ url: '/reckon/favicon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/reckon/apple-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: site.name,
    title: `${site.name}: ${site.tagline}`,
    description: siteMetadataDescription,
    images: [homeSocialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name}: ${site.tagline}`,
    description: siteMetadataDescription,
    images: [homeSocialImage],
  },
};

export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#0e0f10' };

export default function Layout({ children }: LayoutProps<'/'>) {
  const rootStyle = { '--site-accent': site.accent } as CSSProperties;

  return (
    <html
      lang="en"
      className="dark"
      style={rootStyle}
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
