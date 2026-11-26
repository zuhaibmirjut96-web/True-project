import React, { useState } from 'react';
import { Search, MapPin, ExternalLink, Loader2, Compass, Globe, ShieldCheck, ChevronRight } from 'lucide-react';
import { hudAudio } from '../utils/audioHud';

interface ReconGroundingPanelProps {
  locationType: string;
  scenarioDescription: string;
}

export const ReconGroundingPanel: React.FC<ReconGroundingPanelProps> = ({
  locationType,
  scenarioDescription,
}) => {
  const [activeTab, setActiveTab] = useState<'search' | 'maps'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<string | null>(null);
  const [searchSources, setSearchSources] = useState<Array<{ title: string; uri: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [targetType, setTargetType] = useState('Immediate 24/7 Safe Havens & Emergency Infrastructure');
  const [mapsResult, setMapsResult] = useState<string | null>(null);
  const [mapPlaces, setMapPlaces] = useState<Array<{ title: string; uri: string }>>([]);
  const [isMapping, setIsMapping] = useState(false);

  // Execute search grounding
  const handleSearchRecon = async (queryToRun?: string) => {
    const q = queryToRun || searchQuery || `Transit delays and active incidents near ${locationType}`;
    setIsSearching(true);
    hudAudio.playBlip(780, 0.05);

    try {
      const res = await fetch('/api/search-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          scenarioContext: scenarioDescription,
          location: locationType,
        }),
      });

      const data = await res.json();
      if (data.error) {
        setSearchResult(`Grounding notice: ${data.error}`);
        setSearchSources([]);
      } else {
        setSearchResult(data.text || 'No live intelligence received.');
        setSearchSources(data.sources || []);
      }
      hudAudio.playScanComplete();
    } catch (err) {
      console.error('Search grounding error:', err);
      setSearchResult('Search grounding service temporarily unavailable.');
    } finally {
      setIsSearching(false);
    }
  };

  // Execute maps grounding
  const handleMapsRecon = async () => {
    setIsMapping(true);
    hudAudio.playBlip(650, 0.05);

    let userCoords: { latitude: number; longitude: number } | undefined = undefined;
    if (navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
        });
        userCoords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
      } catch (e) {
        console.warn('Geolocation not permitted or timed out:', e);
      }
    }

    try {
      const res = await fetch('/api/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: locationType,
          targetType,
          userCoords,
        }),
      });

      const data = await res.json();
      if (data.error) {
        setMapsResult(`Geospatial recon notice: ${data.error}`);
        setMapPlaces([]);
      } else {
        setMapsResult(data.text || 'No geospatial perimeter points identified.');
        setMapPlaces(data.places || []);
      }
      hudAudio.playScanComplete();
    } catch (err) {
      console.error('Maps grounding error:', err);
      setMapsResult('Geospatial grounding service temporarily unavailable.');
    } finally {
      setIsMapping(false);
    }
  };

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg font-mono text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            [TACTICAL RECON & GROUNDING]
          </h2>
          <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
            gemini-3.5-flash
          </span>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('search')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded transition ${
              activeTab === 'search'
                ? 'bg-cyan-600 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>GOOGLE SEARCH DATA</span>
          </button>
          <button
            onClick={() => setActiveTab('maps')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded transition ${
              activeTab === 'maps'
                ? 'bg-cyan-600 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>GOOGLE MAPS DATA</span>
          </button>
        </div>
      </div>

      {activeTab === 'search' ? (
        /* Google Search Grounding Section */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`e.g., Transit delays, weather, or crowd conditions in ${locationType || 'local area'}...`}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                onKeyDown={(e) => e.key === 'Enter' && handleSearchRecon()}
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>

            <button
              onClick={() => handleSearchRecon()}
              disabled={isSearching}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
              <span>QUERY LIVE WEB</span>
            </button>
          </div>

          {/* Quick Search Suggestions */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <span className="text-slate-500">Quick Intel:</span>
            {[
              `Transit alerts ${locationType}`,
              `Emergency weather advisories`,
              `Road closures & traffic surges`,
            ].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSearchQuery(tag);
                  handleSearchRecon(tag);
                }}
                className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-800 text-cyan-400 border border-slate-800 transition"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Search Results Display */}
          {searchResult && (
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs leading-relaxed space-y-3">
              <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px] border-b border-slate-800/80 pb-2">
                <Compass className="w-3.5 h-3.5" />
                <span>GROUNDED WEB RECON INTELLIGENCE</span>
              </div>
              <p className="text-slate-300 whitespace-pre-wrap">{searchResult}</p>

              {/* Citations & Sources */}
              {searchSources.length > 0 && (
                <div className="pt-2 border-t border-slate-800/60">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    Verified Web Sources & Citations:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {searchSources.map((source, i) => (
                      <a
                        key={i}
                        href={source.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 text-[11px] transition max-w-xs truncate"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0 text-cyan-400" />
                        <span className="truncate">{source.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Google Maps Grounding Section */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={targetType}
                onChange={(e) => setTargetType(e.target.value)}
                placeholder="Target Safe Havens (e.g., 24/7 Clinics, Police Stations, Lighted Hubs)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                onKeyDown={(e) => e.key === 'Enter' && handleMapsRecon()}
              />
              <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>

            <button
              onClick={handleMapsRecon}
              disabled={isMapping}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition disabled:opacity-50"
            >
              {isMapping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5" />}
              <span>LOCATE SAFE HAVENS</span>
            </button>
          </div>

          {/* Maps Results Display */}
          {mapsResult && (
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs leading-relaxed space-y-3">
              <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px] border-b border-slate-800/80 pb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>GEOSPATIAL PERIMETER & SAFE HAVEN RECON</span>
              </div>
              <p className="text-slate-300 whitespace-pre-wrap">{mapsResult}</p>

              {/* Verified Place Links */}
              {mapPlaces.length > 0 && (
                <div className="pt-2 border-t border-slate-800/60">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1.5">
                    Identified Google Maps Coordinates & Destinations:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {mapPlaces.map((place, idx) => (
                      <a
                        key={idx}
                        href={place.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-2 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 text-xs transition group"
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span className="truncate font-medium">{place.title}</span>
                        </div>
                        <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-400 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
