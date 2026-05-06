'use client';
import { useEffect, useState, memo, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import { useAppStore } from '@/store/useAppStore';
import { translations } from '@/lib/i18n';
import { Button } from './ui/button';
import { Search, X, Eraser, Undo2, Sparkles } from 'lucide-react';
import * as turf from '@turf/turf';

// Fix for Leaflet default icon issue in Next.js
const fixLeafletIcon = () => {
  // @ts-ignore
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
};

// ==================== Custom Markers ====================
const createPinIcon = (color: string) => {
  return L.divIcon({
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="white" strokeWidth="2" style="width: 28px; height: 28px; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.3))"><path d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>`,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
};

const dotIcon = L.divIcon({
  html: `<div style="width: 10px; height: 10px; background: #059669; border: 2px solid white; border-radius: 50%; box-shadow: 0 1px 3px rgba(0,0,0,0.3);"></div>`,
  className: '',
  iconSize: [10, 10],
  iconAnchor: [5, 5],
});

// ==================== Map Events Handler ====================
function MapEvents({ onClick }: { onClick: (latlng: L.LatLng) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng);
    },
  });
  return null;
}

// ==================== Search Overlay ====================
const SearchOverlay = memo(({ language, onSearchComplete, onClear }: {
  language: string;
  onSearchComplete: (pos: [number, number], name: string) => void;
  onClear: () => void;
}) => {
  const t = translations[(language as keyof typeof translations) || 'en'];
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length < 3) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(searchQuery)}&limit=5`);
        const data = await res.json();
        setSuggestions(data.features || []);
        setShowSuggestions(true);
      } catch (e) {
        console.error('Search autocomplete error:', e);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchAction = async (forcedQuery?: string) => {
    const q = forcedQuery || searchQuery;
    if (!q.trim()) return;
    setShowSuggestions(false);
    setIsSearching(true);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}&limit=1`);
      const data = await res.json();
      if (data.features && data.features.length > 0) {
        const f = data.features[0];
        onSearchComplete([f.center[1], f.center[0]], f.place_name);
        setSearchQuery(f.place_name);
      }
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-4 z-[1000] flex gap-2 pointer-events-auto items-start">
      <div className="relative w-[300px] lg:w-[450px]">
        <div className="bg-white rounded-md shadow-sm border border-gray-300 flex items-center h-10 px-3">
          <input
            className="flex-1 bg-transparent text-sm outline-none w-full text-slate-900"
            placeholder={t.searchLocation}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
            onKeyDown={e => e.key === 'Enter' && handleSearchAction()}
          />
          {searchQuery && (
            <button className="text-gray-400 hover:text-gray-600 outline-none" onClick={() => { setSearchQuery(''); setSuggestions([]); }}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden z-[1001] max-h-60 overflow-y-auto">
            {suggestions.map((p, i) => (
              <div
                key={i}
                className="px-3 py-2 text-sm hover:bg-emerald-50 cursor-pointer text-left border-b last:border-b-0 border-gray-100"
                onClick={() => {
                  setSearchQuery(p.place_name);
                  onSearchComplete([p.center[1], p.center[0]], p.place_name);
                  setShowSuggestions(false);
                }}
              >
                <div className="font-semibold text-slate-800 truncate">{p.text}</div>
                <div className="text-xs text-slate-500 truncate mt-0.5">{p.place_name}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Button className="h-10 w-10 p-0 bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 shadow-sm" onClick={() => handleSearchAction()} disabled={isSearching}>
        {isSearching ? <span className="animate-spin w-4 h-4 border-2 border-white/50 border-t-white rounded-full" /> : <Search className="w-4 h-4" />}
      </Button>
      <Button className="h-10 w-10 p-0 bg-rose-500 hover:bg-rose-600 text-white shrink-0 shadow-sm" onClick={() => { onClear(); setSearchQuery(''); }}>
        <Eraser className="w-5 h-5" />
      </Button>
    </div>
  );
});
SearchOverlay.displayName = 'SearchOverlay';

// ==================== Main Map Component ====================
export default function MapArea() {
  const pointsCount = useAppStore(s => s.route.points.length);
  const polyline = useAppStore(s => s.route.polyline);
  const language = useAppStore(s => s.language);
  const activity = useAppStore(s => s.activity);
  const setPolylineAndDistance = useAppStore(s => s.setPolylineAndDistance);
  const clearRoute = useAppStore(s => s.clearRoute);
  const points = useAppStore(s => s.route.points);
  const addPoint = useAppStore(s => s.addPoint);
  const removeLastPoint = useAppStore(s => s.removeLastPoint);

  const [mounted, setMounted] = useState(false);
  const [isAligning, setIsAligning] = useState(false);
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => { 
    setMounted(true);
    fixLeafletIcon();
  }, []);

  // Keyboard undo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); removeLastPoint(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [removeLastPoint]);

  // Handle map click
  const handleMapClick = useCallback((latlng: L.LatLng) => {
    addPoint([latlng.lat, latlng.lng]);
  }, [addPoint]);

  // Fly to searched location
  const handleSearchComplete = useCallback((pos: [number, number]) => {
    if (map) {
      map.flyTo([pos[0], pos[1]], 15);
    }
  }, [map]);

  // Align Path to Road via OSRM
  const handleAlignToRoad = useCallback(async () => {
    if (points.length < 2) return;

    setIsAligning(true);
    try {
      const finalPolyline: [number, number][] = [];
      let totalDistanceMeters = 0;

      // OSRM handles large batches well
      const BATCH_SIZE = 50; 

      for (let i = 0; i < points.length - 1; i += BATCH_SIZE - 1) {
        const chunk = points.slice(i, i + BATCH_SIZE);
        if (chunk.length < 2) continue;

        try {
          const res = await fetch('/api/map-match', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              coordinates: chunk.map(p => [p[1], p[0]]), // [lng, lat]
              profile: activity
            })
          });
          const data = await res.json();

          if (data.matchings && data.matchings.length > 0) {
            const bestMatch = data.matchings[0];
            const coords = bestMatch.geometry.coordinates.map((c: any) => [c[1], c[0]] as [number, number]);

            if (finalPolyline.length > 0) {
              coords.shift();
            }
            finalPolyline.push(...coords);
            totalDistanceMeters += bestMatch.distance;
          } else {
            throw new Error(data.error || 'NoMatch');
          }
        } catch (err) {
          console.error("Routing segment error, falling back to direct line:", err);
          for (let j = 0; j < chunk.length - 1; j++) {
            const p1 = chunk[j];
            const p2 = chunk[j + 1];
            const dist = turf.distance([p1[1], p1[0]], [p2[1], p2[0]], { units: 'meters' });
            if (finalPolyline.length === 0 && j === 0) finalPolyline.push(p1);
            finalPolyline.push(p2);
            totalDistanceMeters += dist;
          }
        }
      }

      if (finalPolyline.length > 0) {
        setPolylineAndDistance(finalPolyline, totalDistanceMeters / 1000);
      }
    } catch (err) {
      console.error("OSRM Error:", err);
    } finally { setIsAligning(false); }
  }, [points, setPolylineAndDistance, activity]);

  const t = translations[language];

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-emerald-50/30 text-emerald-600 rounded-lg">
        <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-emerald-600/30 border-t-emerald-600 rounded-full animate-spin"></div>
            <span className="font-bold">Đang tải bản đồ...</span>
        </div>
      </div>
    );
  }

  const startIcon = createPinIcon('#22c55e');
  const endIcon = createPinIcon('#059669');

  return (
    <div className="w-full h-full relative border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-inner">
      <MapContainer
        center={[21.0285, 105.8542]}
        zoom={13}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
        ref={setMap}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />
        <MapEvents onClick={handleMapClick} />

        {/* Route Polyline */}
        {polyline.length > 1 && (
          <Polyline 
            positions={polyline} 
            pathOptions={{ color: '#059669', weight: 5, opacity: 0.7, lineJoin: 'round' }} 
          />
        )}

        {/* Markers */}
        {points.length > 0 && (
          <Marker position={points[0]} icon={startIcon} />
        )}
        
        {points.length > 1 && (
          <Marker position={points[points.length - 1]} icon={endIcon} />
        )}

        {/* Intermediate Dots */}
        {points.length > 2 && points.length < 100 && points.slice(1, -1).map((pt, idx) => (
          <Marker key={`dot-${idx}`} position={pt} icon={dotIcon} />
        ))}
      </MapContainer>

      {/* Search Overlay */}
      <SearchOverlay
        language={language}
        onSearchComplete={handleSearchComplete}
        onClear={clearRoute}
      />

      {/* Action Buttons */}
      <div className="absolute bottom-6 left-6 z-[1000] flex flex-col gap-3 pointer-events-auto">
        <Button onClick={removeLastPoint} disabled={pointsCount === 0} variant="outline" className="bg-white/90 backdrop-blur-sm shadow-xl flex items-center gap-2 border-slate-200 hover:bg-emerald-50 text-slate-700 font-bold h-12 px-6 rounded-xl transition-all hover:-translate-y-0.5">
          <Undo2 className="w-4 h-4" /> {language === 'vi' ? 'Hoàn tác' : 'Undo'}
        </Button>
        <Button onClick={handleAlignToRoad} disabled={pointsCount < 2 || isAligning} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_10px_30px_rgba(5,150,105,0.3)] flex items-center gap-2 font-black h-12 px-6 rounded-xl transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50">
          {isAligning ? (
            <span className="animate-spin w-4 h-4 border-2 border-white/50 border-t-white rounded-full" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isAligning ? t.aligning : t.alignPath}
        </Button>
      </div>
    </div>
  );
}
