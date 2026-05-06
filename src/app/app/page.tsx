'use client';
import dynamic from 'next/dynamic';
import { useAppStore } from '@/store/useAppStore';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button, buttonVariants } from '@/components/ui/button';
import { generateGPX } from '@/lib/gpxGenerator';
import { useEffect, useState, memo, useCallback, useMemo } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Clock, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { translations } from '@/lib/i18n';
import Navbar from '@/components/Navbar';

import DataVisualization from '@/components/DataVisualization';
import Statistics from '@/components/Statistics';

const MapArea = dynamic(() => import('@/components/MapArea'), { 
  ssr: false,
  loading: () => <div className="w-full h-[600px] flex items-center justify-center bg-gray-100 text-gray-500 rounded-lg">Loading Map...</div>
});

const formatPace = (sec: number) => `${Math.floor(sec/60)}:${String(sec%60).padStart(2, '0')}`;
const formatDuration = (totalSec: number) => {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = Math.floor(totalSec % 60);
  return `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`;
};

// Memoized Sub-components to prevent global re-renders
const StatsGrid = memo(({ distance, duration, pace, activity, t }: any) => {
  const elevation = Math.round(distance * 15);
  const isBike = activity === 'bike';
  
  return (
    <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-600">{t.runStats}</h3>
        <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100 text-center">
            <div className="flex flex-col items-center">
            <div className="text-2xl font-bold text-gray-900">{distance.toFixed(2)} km</div>
            <div className="text-xs font-medium text-gray-500">{t.distance}</div>
            </div>
            <div className="flex flex-col items-center">
            <div className="text-2xl font-bold text-gray-900">{formatDuration(duration)}</div>
            <div className="text-xs font-medium text-gray-500">{t.duration}</div>
            </div>
            <div className="flex flex-col items-center mt-2">
            <div className="text-xl font-bold text-gray-900">{elevation}m</div>
            <div className="text-xs font-medium text-gray-500">{t.elevationGain}</div>
            </div>
            <div className="flex flex-col items-center mt-2">
            <div className="text-xl font-bold text-gray-900">
               {isBike ? (3600 / pace).toFixed(1) : formatPace(pace)}
            </div>
            <div className="text-xs font-medium text-gray-500">{isBike ? 'km/h' : 'min/km'}</div>
            </div>
        </div>
    </div>
  );
});
StatsGrid.displayName = 'StatsGrid';

const TimePicker = memo(({ value, onChange, t }: any) => {
  const [hh, mm] = value ? value.split(':') : ['00', '00'];
  return (
    <Popover>
      <PopoverTrigger className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start font-normal bg-gray-50")}>
        <Clock className="mr-2 h-4 w-4" /> {value || "00:00"}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4">
        <div className="flex gap-6">
          <div className="flex flex-col h-48 overflow-y-auto px-1 custom-scrollbar">
            {Array.from({length: 24}).map((_, i) => {
              const h = i.toString().padStart(2, '0');
              return <Button key={h} variant={hh === h ? 'default' : 'ghost'} size="sm" onClick={() => onChange(`${h}:${mm}`)}>{h}</Button>
            })}
          </div>
          <div className="flex flex-col h-48 overflow-y-auto px-1 custom-scrollbar">
            {['00','05','10','15','20','25','30','35','40','45','50','55'].map(m => (
              <Button key={m} variant={mm === m ? 'default' : 'ghost'} size="sm" onClick={() => onChange(`${hh}:${m}`)}>{m}</Button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
});
TimePicker.displayName = 'TimePicker';

export default function AppPage() {
  // Use Specific Selectors
  const language = useAppStore(s => s.language);
  const setLanguage = useAppStore(s => s.setLanguage);
  const activity = useAppStore(s => s.activity);
  const setActivity = useAppStore(s => s.setActivity);
  const distance = useAppStore(s => s.route.distanceKm);
  const basePace = useAppStore(s => s.basePace);
  const setBasePace = useAppStore(s => s.setBasePace);
  const inconsistency = useAppStore(s => s.inconsistency);
  const setInconsistency = useAppStore(s => s.setInconsistency);
  const includeHR = useAppStore(s => s.includeHR);
  const setIncludeHR = useAppStore(s => s.setIncludeHR);
  const avgHr = useAppStore(s => s.avgHr);
  const setAvgHr = useAppStore(s => s.setAvgHr);
  const hrVariability = useAppStore(s => s.hrVariability);
  const setHrVariability = useAppStore(s => s.setHrVariability);
  const runName = useAppStore(s => s.runName);
  const startDate = useAppStore(s => s.startDate);
  const startTime = useAppStore(s => s.startTime);
  const setMetadata = useAppStore(s => s.setMetadata);
  const clearRoute = useAppStore(s => s.clearRoute);
  
  // Store the whole state for download (as it's a one-off action)
  const fullStore = useAppStore();

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  const t = translations[language];
  const estimatedDuration = distance * basePace;

  const handleDownload = () => {
    const xmlStr = generateGPX(fullStore);
    if (!xmlStr) return;
    const blob = new Blob([xmlStr], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${runName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.gpx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 text-gray-900 font-sans p-4 md:p-8">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">{t.title}</h1>
            <Button variant="outline" size="sm" onClick={() => setLanguage(language === 'en' ? 'vi' : 'en')} className="flex items-center gap-2 bg-white">
              <Globe className="w-4 h-4" /> {language === 'en' ? 'Tiếng Việt' : 'English'}
            </Button>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-start gap-6">
            <div className="flex-1">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                  <h2 className="text-xl font-bold mb-1">{t.drawYourRoute}</h2>
                  <p className="text-sm text-gray-500 mb-4">{t.drawDesc}</p>
                  <div className="w-full h-[600px] rounded-lg overflow-hidden border border-gray-200">
                      <MapArea />
                  </div>
              </div>
              <Statistics />
              <DataVisualization />
            </div>

            <div className="w-full lg:w-[400px] bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col gap-6 shrink-0">
                <div className="flex items-center justify-between border-b pb-4">
                    <h2 className="text-xl font-bold">{t.runDetails}</h2>
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${activity === 'run' ? 'text-primary' : 'text-gray-400'}`}>{t.run}</span>
                        <Switch 
                           checked={activity === 'bike'} 
                           onCheckedChange={(checked) => {
                              setActivity(checked ? 'bike' : 'run');
                              if (checked) setBasePace(180); // Default 20 km/h for bike
                              else setBasePace(330); // Default 5:30 min/km for run
                           }} 
                        />
                        <span className={`text-sm font-medium ${activity === 'bike' ? 'text-primary' : 'text-gray-400'}`}>{t.bike}</span>
                    </div>
                </div>

                <StatsGrid distance={distance} duration={estimatedDuration} pace={basePace} activity={activity} t={t} />

                <div className="flex flex-col gap-6">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Label className="font-semibold">{activity === 'bike' ? t.averageSpeed || 'Average Speed' : t.averagePace} ({activity === 'bike' ? 'km/h' : 'min/km'})</Label>
                            <span className="text-sm font-medium text-primary">
                               {activity === 'bike' ? (3600 / basePace).toFixed(1) : formatPace(basePace)}
                            </span>
                        </div>
                        {activity === 'bike' ? (
                            <Slider value={[Math.round(3600 / basePace)]} min={10} max={50} step={1} onValueChange={v => setBasePace(Math.round(3600 / v[0]))} />
                        ) : (
                            <Slider value={[basePace]} min={180} max={600} step={5} onValueChange={v => setBasePace(v[0])} />
                        )}
                        
                        <div className="flex justify-between items-center mt-6">
                            <Label className="font-semibold">{t.paceInconsistency}</Label>
                            <span className="text-sm font-medium text-primary">{inconsistency}%</span>
                        </div>
                        <Slider value={[inconsistency]} min={0} max={50} step={1} onValueChange={v => setInconsistency(v[0])} />
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <div className="flex items-center justify-between">
                            <Label className="font-semibold">{t.includeHR}</Label>
                            <Switch checked={includeHR} onCheckedChange={setIncludeHR} />
                        </div>
                        {includeHR && (
                            <>
                                <div className="flex justify-between items-center"><Label>{t.avgHR}</Label><span className="text-sm font-medium">{avgHr} bpm</span></div>
                                <Slider value={[avgHr]} min={100} max={200} step={1} onValueChange={v => setAvgHr(v[0])} />
                                <div className="flex justify-between items-center"><Label>{t.hrVariability}</Label><span className="text-sm font-medium">{hrVariability}%</span></div>
                                <Slider value={[hrVariability]} min={0} max={30} step={1} onValueChange={v => setHrVariability(v[0])} />
                            </>
                        )}
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <div className="space-y-2">
                            <Label className="text-gray-600">{t.runName}</Label>
                            <Input value={runName} onChange={e => setMetadata('runName', e.target.value)} className="bg-gray-50" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-gray-600">{t.startDate}</Label>
                                <Popover>
                                    <PopoverTrigger className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start font-normal bg-gray-50")}>
                                        <CalendarIcon className="mr-2 h-4 w-4" /> {startDate ? format(new Date(startDate), "PPP") : t.pickDate}
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar mode="single" selected={startDate ? new Date(startDate) : undefined} onSelect={d => d && setMetadata('startDate', format(d, 'yyyy-MM-dd'))} />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-gray-600">{t.startTime}</Label>
                                <TimePicker value={startTime} onChange={(v: string) => setMetadata('startTime', v)} t={t} />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                        <Button variant="outline" className="flex-1" onClick={clearRoute}>{t.clear}</Button>
                        <Button className="flex-1 bg-primary text-white font-bold" disabled={distance === 0} onClick={handleDownload}>
                            {t.download}
                        </Button>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
