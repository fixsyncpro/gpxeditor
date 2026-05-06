import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { coordinates, profile } = body;

    if (!coordinates || !Array.isArray(coordinates) || coordinates.length < 2) {
      return NextResponse.json({ error: 'Need at least 2 coordinates as [[lng,lat],...]' }, { status: 400 });
    }

    // Build the coordinate string: lng,lat;lng,lat
    const coordStr = coordinates.map((c: number[]) => `${c[0]},${c[1]}`).join(';');
    
    // Profiles: car, bike, foot
    const osrmProfile = profile === 'bike' ? 'bicycle' : 'foot';
    
    // Using Public OSRM Demo Server (Note: Rate limited, for production use a private OSRM server)
    const url = `https://router.project-osrm.org/route/v1/${osrmProfile}/${coordStr}?geometries=geojson&overview=full&continue_straight=true`;

    const res = await fetch(url, {
      method: 'GET',
      headers: { 'User-Agent': 'BankerRun/1.0' }
    });
    
    const data = await res.json();
    
    if (data.code !== 'Ok') {
      return NextResponse.json({ error: data.message || 'Routing failed', code: data.code }, { status: 400 });
    }

    // Transform OSRM route to a format that looks like Mapbox matching
    // Mapbox matching returns { matchings: [{ geometry: ..., distance: ... }] }
    // OSRM route returns { routes: [{ geometry: ..., distance: ... }] }
    const matchings = data.routes.map((route: any) => ({
      geometry: route.geometry,
      distance: route.distance,
      confidence: 1.0 // Mock confidence
    }));

    return NextResponse.json({ matchings });
  } catch (err) {
    console.error('Map matching proxy error:', err);
    return NextResponse.json({ error: 'Map matching request failed' }, { status: 502 });
  }
}
