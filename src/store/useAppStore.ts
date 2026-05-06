import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as turf from '@turf/turf'
import { Language } from '@/lib/i18n'

export type Point = [number, number]; // [lng, lat] for turf, but wait, Leaflet uses [lat, lng]. We will store as [lng, lat] to be turf-compatible or just stick to one. Let's store as [lat, lng] for Leaflet and convert for Turf when needed.
export type RouteMode = 'snap' | 'direct';
export type ActivityType = 'run' | 'bike';

export interface RouteState {
  points: [number, number][]; // [lat, lng]
  polyline: [number, number][]; // Detailed polyline for rendering
  distanceKm: number; // calculated distance
}

export interface AppState {
  // Settings
  language: Language;
  activity: ActivityType;
  mode: RouteMode;
  basePace: number; // seconds per km
  inconsistency: number; // 0 to 100
  includeHR: boolean;
  avgHr: number;
  hrVariability: number;

  // Metadata
  runName: string;
  startDate: string;
  startTime: string;
  description: string;

  // Route Data
  route: RouteState;

  // Actions
  setLanguage: (lang: Language) => void;
  setActivity: (activity: ActivityType) => void;
  setMode: (mode: RouteMode) => void;
  setBasePace: (pace: number) => void;
  setInconsistency: (inconsistency: number) => void;
  setIncludeHR: (include: boolean) => void;
  setAvgHr: (avgHr: number) => void;
  setHrVariability: (variability: number) => void;
  setMetadata: (key: keyof AppState, value: string) => void;
  
  // Route Actions
  addPoint: (pt: [number, number]) => void;
  removeLastPoint: () => void;
  clearRoute: () => void;
  setPolylineAndDistance: (polyline: [number, number][], distanceKm: number) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'vi',
      activity: 'run',
      mode: 'snap',
      basePace: 330, // 5:30 min/km
      inconsistency: 23,
      includeHR: true,
      avgHr: 150,
      hrVariability: 10,

      runName: `Morning Run ${new Date().getDate()}_${new Date().getMonth() + 1}_${new Date().getFullYear()}`,
      startDate: new Date().toISOString().split('T')[0],
      startTime: '06:00',
      description: '',

      route: {
        points: [],
        polyline: [],
        distanceKm: 0,
      },

      setLanguage: (language) => set({ language }),
      setActivity: (activity) => set({ activity }),
      setMode: (mode) => set({ mode }),
      setBasePace: (basePace) => set({ basePace }),
      setInconsistency: (inconsistency) => set({ inconsistency }),
      setIncludeHR: (includeHR) => set({ includeHR }),
      setAvgHr: (avgHr) => set({ avgHr }),
      setHrVariability: (hrVariability) => set({ hrVariability }),
      setMetadata: (key, value) => set({ [key]: value }),

      addPoint: (pt) => set((state) => {
        const newPoints = [...state.route.points, pt];
        // If it's the first point, distance is 0. If not, add distance from last point
        let newDistance = state.route.distanceKm;
        if (newPoints.length > 1) {
          const p1 = newPoints[newPoints.length - 2];
          const p2 = newPoints[newPoints.length - 1];
          // Simple harvesine distance to avoid turf overhead on every click if possible, 
          // but turf.distance is already used so we keep it consistent.
          newDistance += turf.distance([p1[1], p1[0]], [p2[1], p2[0]]);
        }
        
        return {
          route: {
            points: newPoints,
            polyline: newPoints, // By default direct
            distanceKm: newDistance
          }
        };
      }),
      
      clearRoute: () => set((state) => ({
        route: {
          points: [],
          polyline: [],
          distanceKm: 0,
        }
      })),

      removeLastPoint: () => set((state) => {
        const newPoints = state.route.points.slice(0, -1);
        if (newPoints.length < 2) {
          return { route: { points: newPoints, polyline: newPoints, distanceKm: 0 } };
        }
        let dist = 0;
        for (let i = 0; i < newPoints.length - 1; i++) {
          const p1 = newPoints[i];
          const p2 = newPoints[i + 1];
          dist += turf.distance([p1[1], p1[0]], [p2[1], p2[0]]);
        }
        return { route: { points: newPoints, polyline: newPoints, distanceKm: dist } };
      }),

      setPolylineAndDistance: (polyline, distanceKm) => set((state) => ({
        route: {
          ...state.route,
          polyline,
          distanceKm
        }
      }))
    }),
    {
      name: 'fake-my-run-storage',
      partialize: (state) => ({
        language: state.language,
        activity: state.activity,
        mode: state.mode,
        basePace: state.basePace,
        inconsistency: state.inconsistency,
        includeHR: state.includeHR,
        avgHr: state.avgHr,
        hrVariability: state.hrVariability,
      }) // only persist settings, not the heavy route
    }
  )
)
