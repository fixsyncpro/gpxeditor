'use client';
import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { translations } from '@/lib/i18n';

export default function DataVisualization() {
  const language = useAppStore(s => s.language);
  const { polyline, distanceKm } = useAppStore(s => s.route);
  const basePace = useAppStore(s => s.basePace);
  const inconsistency = useAppStore(s => s.inconsistency);
  const activity = useAppStore(s => s.activity);

  const t = translations[language];

  const chartData = useMemo(() => {
    if (!polyline || polyline.length < 2 || distanceKm === 0) return [];

    const data = [];
    const pointsCount = 100; // Number of points to plot
    const step = distanceKm / pointsCount;
    
    const baseVelocityMs = 1000 / basePace;
    const incBase = inconsistency / 100;
    
    let currentNoise = 0;

    for (let i = 0; i <= pointsCount; i++) {
        const dist = i * step;
        
        // Speed simulation logic matching gpxGenerator (simplified but deterministic for visual)
        // We use sin waves to make it look "natural" instead of pure random for the chart
        const noise = Math.sin(i * 0.5) * incBase * 0.5 + (Math.sin(i * 0.05) * incBase * 0.5);
        const velocityMs = baseVelocityMs * (1 + noise);
        
        const speedKmh = velocityMs * 3.6;
        const paceMinKm = 60 / (velocityMs * 60 / 1000); // min/km

        // Elevation simulation matching gpxGenerator
        const eleBase = 10;
        const eleAmp = 15;
        const ele = eleBase + eleAmp * Math.sin(dist * 1000 / 500) + Math.cos(dist * 1000 / 200) * 2;

        data.push({
            distance: parseFloat(dist.toFixed(2)),
            speed: parseFloat(speedKmh.toFixed(2)),
            pace: paceMinKm,
            elevation: Math.max(0, parseFloat(ele.toFixed(1)))
        });
    }
    return data;
  }, [polyline, distanceKm, basePace, inconsistency]);

  if (chartData.length === 0) return null;

  const avgSpeedKmh = (1000 / basePace) * 3.6;
  const formatPace = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const avgValue = activity === 'bike' 
    ? `${avgSpeedKmh.toFixed(2)} km/h` 
    : `${formatPace(basePace)} min/km`;

  const totalGain = Math.round(distanceKm * 15);

  return (
    <div className="mt-8 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 border-b pb-2">
        {t.dataVisualization}
      </h2>

      {/* Speed/Pace Profile */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm transition-all hover:shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-[#059669]">
            {activity === 'bike' ? t.speedProfile : (language === 'vi' ? 'Biểu đồ Pace' : 'Pace Profile')}
          </h3>
          <span className="text-sm font-medium text-gray-500">
            {t.average}: {avgValue}
          </span>
        </div>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="distance" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#9ca3af', fontSize: 12}}
                label={{ value: 'Distance (km)', position: 'insideBottomRight', offset: -5, fill: '#6b7280', fontSize: 11 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#9ca3af', fontSize: 12}}
                reversed={activity === 'run'} // Pace charts are usually reversed (lower is faster/higher)
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                labelFormatter={(val) => `${val} km`}
                formatter={(val: any) => [
                  activity === 'bike' ? `${val} km/h` : `${formatPace(val as number)} min/km`,
                  activity === 'bike' ? 'Speed' : 'Pace'
                ]}
              />
              <Area 
                type="monotone" 
                dataKey={activity === 'bike' ? "speed" : "pace"} 
                stroke="#059669" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorSpeed)" 
                dot={false}
                activeDot={{ r: 4, stroke: '#059669', strokeWidth: 2, fill: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Elevation Profile */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm transition-all hover:shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-[#059669]">
            {t.elevationProfile}
          </h3>
          <span className="text-sm font-medium text-gray-500">
            {t.totalGain}: {totalGain}m
          </span>
        </div>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEle" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="distance" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#9ca3af', fontSize: 12}}
                label={{ value: 'Distance (km)', position: 'insideBottomRight', offset: -5, fill: '#6b7280', fontSize: 11 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#9ca3af', fontSize: 12}}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                labelFormatter={(val) => `${val} km`}
                formatter={(val) => [`${val} m`, 'Elevation']}
              />
              <Area 
                type="monotone" 
                dataKey="elevation" 
                stroke="#059669" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorEle)" 
                dot={false}
                activeDot={{ r: 4, stroke: '#059669', strokeWidth: 2, fill: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
