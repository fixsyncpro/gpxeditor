'use client';
import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { translations } from '@/lib/i18n';
import { Timer, MapPin, Zap, TrendingUp } from 'lucide-react';

export default function Statistics() {
  const language = useAppStore(s => s.language);
  const { distanceKm } = useAppStore(s => s.route);
  const basePace = useAppStore(s => s.basePace);
  const inconsistency = useAppStore(s => s.inconsistency);
  const activity = useAppStore(s => s.activity);

  const t = translations[language];

  // Meaningful calculation: Splits (Pace/Speed per KM)
  // This helps users see exactly how the "inconsistency" will look in the generated GPX
  const splits = useMemo(() => {
    if (distanceKm < 0.1) return [];
    
    const result = [];
    const incBase = inconsistency / 100;
    const baseVelocityMs = 1000 / basePace;
    
    let currentNoise = 0;

    // Simulate for each KM
    for (let km = 1; km <= Math.ceil(distanceKm); km++) {
        // Simple but realistic noise simulation matching the generator spirit
        currentNoise += (Math.random() - 0.5) * 0.2; 
        if (currentNoise > incBase) currentNoise = incBase;
        if (currentNoise < -incBase) currentNoise = -incBase;

        const v = baseVelocityMs * (1 + currentNoise);
        const paceSec = 1000 / v;
        const speedKmh = v * 3.6;

        result.push({
            km,
            pace: paceSec,
            speed: speedKmh
        });
    }
    return result;
  }, [distanceKm, basePace, inconsistency]);

  if (distanceKm === 0) return null;

  const formatPace = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="mt-8 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 border-b pb-2">{t.detailedStats}</h2>
      
      {/* Primary Metrics (Actual inputs reflected back as a summary) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all hover:border-orange-200">
          <div className="bg-orange-100 p-3 rounded-full"><MapPin className="text-orange-600 w-6 h-6" /></div>
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">{t.distance}</div>
            <div className="text-xl font-extrabold">{distanceKm.toFixed(2)} km</div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all hover:border-blue-200">
          <div className="bg-blue-100 p-3 rounded-full"><Timer className="text-blue-600 w-6 h-6" /></div>
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">{t.duration}</div>
            <div className="text-xl font-extrabold">
              {Math.floor((distanceKm * basePace) / 3600)}h {Math.floor(((distanceKm * basePace) % 3600) / 60)}m
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 transition-all hover:border-green-200">
          <div className="bg-green-100 p-3 rounded-full"><Zap className="text-green-600 w-6 h-6" /></div>
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">{activity === 'bike' ? t.averageSpeed : t.averagePace}</div>
            <div className="text-xl font-extrabold">
              {activity === 'bike' ? `${(3600 / basePace).toFixed(1)} km/h` : `${formatPace(basePace)} /km`}
            </div>
          </div>
        </div>
      </div>

      {/* Splits Table - This is the "Meaningful" part for athletes */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden border-t-4 border-t-orange-500">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-600" />
            {language === 'vi' ? 'Bảng chia chặng (Km Splits)' : 'KM Splits Breakdown'}
          </h3>
          <span className="text-[10px] bg-white border px-2 py-0.5 rounded text-gray-400 font-medium">REAL-TIME SIMULATION</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] uppercase text-gray-400 font-bold border-b bg-gray-50/50">
                <th className="px-6 py-3 w-20">Km</th>
                <th className="px-6 py-3">{activity === 'bike' ? 'Avg. Speed' : 'Avg. Pace'}</th>
                <th className="px-6 py-3 text-right">{language === 'vi' ? 'Chênh lệch' : 'Variance'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {splits.map((s) => (
                <tr key={s.km} className="hover:bg-orange-50/30 transition-colors">
                  <td className="px-6 py-3 font-extrabold text-gray-700">{s.km}</td>
                  <td className="px-6 py-3 text-sm text-gray-600 font-medium">
                    {activity === 'bike' ? `${s.speed.toFixed(1)} km/h` : `${formatPace(s.pace)} /km`}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                      Math.abs(s.pace - basePace) < 1 
                        ? 'bg-gray-50 text-gray-400 border-gray-100' 
                        : (s.pace < basePace ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100')
                    }`}>
                      {s.pace < basePace ? '-' : '+'}{Math.abs(s.pace - basePace).toFixed(0)}s
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
