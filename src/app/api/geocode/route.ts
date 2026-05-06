import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const limit = searchParams.get('limit') || '5';

  if (!q) {
    return NextResponse.json({ error: 'Missing query parameter "q"' }, { status: 400 });
  }

  try {
    // Using OpenStreetMap Nominatim API
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=${limit}&addressdetails=1`,
      { headers: { 'User-Agent': 'BankerRun/1.0' } }
    );
    const data = await res.json();

    // Transform Nominatim format to the Mapbox-like format expected by the frontend
    const features = data.map((item: any) => ({
      place_name: item.display_name,
      text: item.name || item.display_name.split(',')[0],
      center: [parseFloat(item.lon), parseFloat(item.lat)], // Mapbox expects [lng, lat]
    }));

    return NextResponse.json({ features });
  } catch (err) {
    console.error('Geocoding proxy error:', err);
    return NextResponse.json({ error: 'Geocoding request failed' }, { status: 502 });
  }
}
