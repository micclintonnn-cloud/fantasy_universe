import React from 'react';
import { CinematicNavbar } from '@/components/cinematic/CinematicNavbar';
import { HeroSection } from '@/components/homepage/HeroSection';
import { MeetCaptainCoolSection } from '@/components/homepage/MeetCaptainCoolSection';
import { DiscoverVesselSection } from '@/components/homepage/DiscoverVesselSection';
import { TheMysterySection } from '@/components/homepage/TheMysterySection';
import { ExplorerVisaSection } from '@/components/homepage/ExplorerVisaSection';
import { ReadTheStorySection } from '@/components/homepage/ReadTheStorySection';
import { CinematicFooter } from '@/components/cinematic/CinematicFooter';
import { UNIVERSE_NAME, PROTAGONIST_NAME, VESSEL_NAME } from '@/config/site';

export const metadata = {
  title: `${UNIVERSE_NAME} — Visa to ${UNIVERSE_NAME} | Leave Better Horizons`,
  description: `Discover the Kingdom of ${UNIVERSE_NAME}, meet ${PROTAGONIST_NAME} aboard ${VESSEL_NAME}, arrive at Dawnreach Harbour, and preview your fictional Explorer Visa.`,
};

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col bg-transparent text-lorvia-parchment">
      <CinematicNavbar />
      <HeroSection />
      <MeetCaptainCoolSection />
      <DiscoverVesselSection />
      <TheMysterySection />
      <ExplorerVisaSection />
      <ReadTheStorySection />
      <CinematicFooter />
    </main>
  );
}
