import type { Metadata, Viewport } from 'next';
import { Cinzel, Cormorant_Garamond, Montserrat, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { UNIVERSE_NAME, SITE_CONFIG } from '@/config/site';
import { CookieConsentBanner } from '@/components/legal/CookieConsentBanner';
import { ScrollProgressBeacon } from '@/components/cinematic/ScrollProgressBeacon';
import { CinematicAtmosphere } from '@/components/cinematic/CinematicAtmosphere';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-cinzel',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${UNIVERSE_NAME} — A Maritime Fantasy Universe | ${SITE_CONFIG.taglines.secondary}`,
  description: `Your journey begins here. Explore the Kingdom of ${UNIVERSE_NAME}, meet ${SITE_CONFIG.protagonistName} aboard ${SITE_CONFIG.vesselName}, arrive at ${SITE_CONFIG.harbourName}, and preview your fictional Explorer Visa.`,
  keywords: [
    UNIVERSE_NAME,
    'Visa to Lorvia',
    'Dawnreach Harbour',
    'Maritime Fantasy',
    'The Darkening of the Stormlight Beacon',
    'L. R. Roy',
    'Lorvia Explorers Guild',
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${cinzel.variable} ${cormorant.variable} ${montserrat.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-lorvia-navy text-lorvia-parchment antialiased selection:bg-lorvia-gold selection:text-lorvia-navy font-sans">
        <CinematicAtmosphere />
        <ScrollProgressBeacon />
        <div className="relative z-10">
          {children}
        </div>
        <CookieConsentBanner />
      </body>
    </html>
  );
}
