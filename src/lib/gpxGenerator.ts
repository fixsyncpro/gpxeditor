import * as turf from '@turf/turf';
import { AppState } from '@/store/useAppStore';

export function generateGPX(state: AppState): string {
  const { polyline, distanceKm } = state.route;
  if (!polyline || polyline.length < 2 || distanceKm === 0) return ''; 

  const turfLine = turf.lineString(polyline.map(pt => [pt[1], pt[0]]));
  const totalMeters = turf.length(turfLine, { units: 'meters' });
  const startTimeObj = new Date(`${state.startDate}T${state.startTime}:00`); 
  let currentTimeMs = startTimeObj.getTime();

  const dsMeters = 5; 
  const baseVelocityMs = 1000 / state.basePace; 
  const incBase = state.inconsistency / 100;

  let trkpts = '';
  let currentNoise = 0;
  
  // Convert HR variability (%)
  const hrVarScale = state.hrVariability / 100;

  for (let dist = 0; dist <= totalMeters; dist += dsMeters) {
    const pt = turf.along(turfLine, dist, { units: 'meters' });
    const [lng, lat] = pt.geometry.coordinates;
    
    currentNoise += (Math.random() - 0.5) * 0.1;
    if (currentNoise > incBase) currentNoise = incBase;
    if (currentNoise < -incBase) currentNoise = -incBase;

    const v = baseVelocityMs * (1 + currentNoise);
    const dtSeconds = dsMeters / v;
    
    const eleBase = 10;
    const eleAmp = 15;
    const eleNoise = (Math.random() - 0.5) * 2;
    const ele = eleBase + eleAmp * Math.sin(dist / 500) + eleNoise;

    let hrExt = '';
    if (state.includeHR) {
      const effort = incBase > 0 ? currentNoise / incBase : 0; 
      // Fluctuates around avgHr based on pace effort + elevation gradient
      const hrVariance = state.avgHr * hrVarScale;
      const hr = Math.round(state.avgHr + (effort * hrVariance) + (ele / 10)); // pseudo HR diff
      hrExt = `
        <extensions>
          <gpxtpx:TrackPointExtension>
            <gpxtpx:hr>${hr}</gpxtpx:hr>
          </gpxtpx:TrackPointExtension>
        </extensions>`;
    }

    const isoTime = new Date(currentTimeMs).toISOString();

    trkpts += `
      <trkpt lat="${lat.toFixed(6)}" lon="${lng.toFixed(6)}">
        <ele>${ele.toFixed(2)}</ele>
        <time>${isoTime}</time>${hrExt}
      </trkpt>`;

    currentTimeMs += dtSeconds * 1000;
  }

  const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx creator="FakeMyRun" version="1.1" xmlns="http://www.topografix.com/GPX/1/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd http://www.garmin.com/xmlschemas/GpxExtensions/v3 http://www.garmin.com/xmlschemas/GpxExtensionsv3.xsd http://www.garmin.com/xmlschemas/TrackPointExtension/v1 http://www.garmin.com/xmlschemas/TrackPointExtensionv1.xsd" xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1" xmlns:gpxx="http://www.garmin.com/xmlschemas/GpxExtensions/v3">
  <metadata>
    <time>${startTimeObj.toISOString()}</time>
  </metadata>
  <trk>
    <name>${state.runName}</name>
    <type>${state.activity === 'run' ? '9' : '1'}</type>
    <trkseg>${trkpts}
    </trkseg>
  </trk>
</gpx>`;

  return gpx;
}
