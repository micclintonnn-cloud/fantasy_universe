'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { InteractiveAtlasMap } from '@/components/atlas/InteractiveAtlasMap';
import { ExpeditionWaypointPlayer } from '@/components/atlas/ExpeditionWaypointPlayer';
import { SAMPLE_LOCATIONS, SAMPLE_MARITIME_ROUTES, EXPEDITION_WAYPOINTS } from '@/data/atlas';
import { AtlasLocation, ExpeditionWaypoint } from '@/data/types';
import { analytics } from '@/lib/analytics';
import { UNIVERSE_NAME, PROTAGONIST_NAME, VESSEL_NAME } from '@/config/site';
import { Compass, Anchor, MapPin, ArrowRight } from 'lucide-react';

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'port', label: 'Ports' },
  { id: 'kingdom', label: 'Capitals' },
  { id: 'trench', label: 'Trenches' },
  { id: 'beacon', label: 'Beacons' },
  { id: 'island', label: 'Isles' },
];

export default function AtlasPage() {
  const [selectedLocation, setSelectedLocation] = useState<AtlasLocation | null>(
    SAMPLE_LOCATIONS[0]
  );
  const [activeWaypoint, setActiveWaypoint] = useState<ExpeditionWaypoint | null>(
    EXPEDITION_WAYPOINTS[0]
  );

  const [filterType, setFilterType] = useState<string>('all');
  const [showRoutes, setShowRoutes] = useState<boolean>(true);
  const [showBathymetry, setShowBathymetry] = useState<boolean>(true);
  const [showExpedition, setShowExpedition] = useState<boolean>(true);

  const filteredLocations = useMemo(() => {
    return SAMPLE_LOCATIONS.filter((loc) => {
      if (filterType === 'all') return true;
      if (filterType === 'port') return loc.type === 'fortified_port';
      if (filterType === 'kingdom') return loc.type === 'kingdom_capital';
      if (filterType === 'trench') return loc.type === 'oceanic_trench';
      if (filterType === 'beacon') return loc.type === 'ancient_beacon';
      if (filterType === 'island') return loc.type === 'wild_island';
      return true;
    });
  }, [filterType]);

  const handleSelectLocation = (loc: AtlasLocation) => {
    setSelectedLocation(loc);
    const matchingWp = EXPEDITION_WAYPOINTS.find((wp) => wp.locationId === loc.id);
    if (matchingWp) setActiveWaypoint(matchingWp);

    analytics.track('atlas_marker_inspected', {
      locationId: loc.id,
      name: loc.name,
      danger_rating: loc.danger_rating,
    });
  };

  const handleSelectWaypoint = (wp: ExpeditionWaypoint) => {
    setActiveWaypoint(wp);
    const matchingLoc = SAMPLE_LOCATIONS.find((loc) => loc.id === wp.locationId);
    if (matchingLoc) setSelectedLocation(matchingLoc);

    analytics.track('atlas_waypoint_scrubbed', {
      waypointId: wp.id,
      order: wp.order,
      name: wp.name,
    });
  };

  return (
    <main className="min-h-screen flex flex-col bg-lorvia-navy text-lorvia-parchment">
      <Navbar />

      {/* Compact Header & Controls */}
      <section className="pt-24 pb-5 bg-lorvia-navyDeep/70 border-b border-lorvia-gold/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-xs font-mono text-lorvia-gold uppercase tracking-widest mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>World Map &bull; {UNIVERSE_NAME}</span>
              </p>
              <h1 className="font-cinzel text-3xl sm:text-4xl font-bold text-lorvia-parchment">
                The {UNIVERSE_NAME} Atlas
              </h1>
              <p className="text-xs sm:text-sm text-lorvia-parchment/75 mt-1">
                Explore harbours, trenches, and {PROTAGONIST_NAME}&rsquo;s route aboard{' '}
                <span className="text-lorvia-goldLight">{VESSEL_NAME}</span>.
              </p>
            </div>

            {/* Layer Toggles */}
            <div className="flex flex-wrap items-center gap-4 text-xs bg-lorvia-navy/90 px-3.5 py-2 rounded-xl border border-lorvia-gold/25">
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showBathymetry}
                  onChange={(e) => setShowBathymetry(e.target.checked)}
                  className="rounded border-lorvia-gold/40 bg-lorvia-navyDeep text-lorvia-gold w-3.5 h-3.5"
                />
                <span>Depths</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showRoutes}
                  onChange={(e) => setShowRoutes(e.target.checked)}
                  className="rounded border-lorvia-gold/40 bg-lorvia-navyDeep text-lorvia-gold w-3.5 h-3.5"
                />
                <span>Sea Lanes</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showExpedition}
                  onChange={(e) => setShowExpedition(e.target.checked)}
                  className="rounded border-lorvia-gold/40 bg-lorvia-navyDeep text-lorvia-gold w-3.5 h-3.5"
                />
                <span className="text-lorvia-goldLight font-medium">{VESSEL_NAME}</span>
              </label>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_FILTERS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilterType(id)}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors ${
                  filterType === id
                    ? 'bg-lorvia-gold text-lorvia-navy font-bold'
                    : 'bg-lorvia-navy border border-lorvia-gold/25 text-lorvia-parchment/85 hover:border-lorvia-gold'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Map + Sidebar */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Map & Voyage Scrubber (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            <InteractiveAtlasMap
              locations={filteredLocations}
              selectedLocation={selectedLocation}
              onSelectLocation={handleSelectLocation}
              routes={SAMPLE_MARITIME_ROUTES}
              showRoutes={showRoutes}
              showBathymetry={showBathymetry}
              showExpedition={showExpedition}
              activeWaypoint={activeWaypoint}
              onSelectWaypoint={handleSelectWaypoint}
            />

            <ExpeditionWaypointPlayer
              waypoints={EXPEDITION_WAYPOINTS}
              activeWaypoint={activeWaypoint}
              onSelectWaypoint={handleSelectWaypoint}
            />
          </div>

          {/* Crisp Location Summary + Directory (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            {selectedLocation && (
              <div className="lorvia-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-mono text-lorvia-gold uppercase flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span>{selectedLocation.region}</span>
                    </p>
                    <h2 className="font-cinzel text-xl font-bold text-white mt-0.5">
                      {selectedLocation.name}
                    </h2>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-lorvia-navyDeep border border-lorvia-gold/30 text-lorvia-stormlight flex-shrink-0">
                    {selectedLocation.danger_rating}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-lorvia-parchment/85 leading-relaxed">
                  {selectedLocation.summary}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-mono text-lorvia-parchment/70">
                  <span>Depth: {selectedLocation.depth_fathoms ?? 0} fathoms</span>
                  <Link
                    href="/#visa-to-lorvia"
                    className="text-lorvia-goldLight hover:underline inline-flex items-center gap-1"
                  >
                    <span>Get Visa</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            <div className="lorvia-card rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-mono text-lorvia-gold uppercase flex items-center gap-1.5 pb-2 border-b border-white/10">
                <Anchor className="w-3.5 h-3.5" />
                <span>Locations ({filteredLocations.length})</span>
              </p>

              <div className="max-h-[340px] overflow-y-auto space-y-1.5 pr-1">
                {filteredLocations.map((loc) => {
                  const isSelected = selectedLocation?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handleSelectLocation(loc)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'bg-lorvia-navyDeep border-lorvia-gold text-white'
                          : 'bg-lorvia-navyDeep/50 border-white/10 hover:border-lorvia-gold/40 text-lorvia-parchment/80'
                      }`}
                    >
                      <span className="text-xs font-semibold truncate">{loc.name}</span>
                      <span className="text-[10px] font-mono text-lorvia-stormlight flex-shrink-0">
                        {loc.depth_fathoms ?? 0} fth
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
