'use client';
import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

export type View = { center: [number, number]; zoom: number; pitch: number; bearing: number };

/* Real satellite imagery on real terrain (Esri World Imagery + AWS Terrarium elevation),
   with glowing markers for the 14 cities. The parent drives the camera through `view`. */
export default function ArizonaMap({ cities, view, active, onPick }: {
  cities: Record<string, [number, number]>; view: View; active: string; onPick: (c: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null); const map = useRef<maplibregl.Map | null>(null);
  const marks = useRef<Record<string, HTMLDivElement>>({});
  useEffect(() => {
    if (!box.current || map.current) return;
    const m = new maplibregl.Map({
      container: box.current,
      style: {
        version: 8,
        sources: {
          sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 18, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' },
          dem: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], tileSize: 256, encoding: 'terrarium', maxzoom: 13 },
        },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': '#0b0a09' } },
          { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': -.15, 'raster-contrast': .12, 'raster-brightness-max': .82 } },
          { id: 'hill', type: 'hillshade', source: 'dem', paint: { 'hillshade-shadow-color': '#1a0d05', 'hillshade-highlight-color': '#ffd9b8', 'hillshade-accent-color': '#3a1d0c', 'hillshade-exaggeration': .35 } },
        ],
      },
      center: view.center, zoom: view.zoom, pitch: view.pitch, bearing: view.bearing,
      maxPitch: 75, interactive: true, scrollZoom: false, attributionControl: { compact: true },
    });
    /* MapLibre's ResizeObserver can ask for a redraw while a frame is still
       being drawn. That nested draw throws "Attempting to run(), but is
       already running", the error escapes the outer frame and leaves the
       render queue stuck, so the map freezes. Never draw inside a draw:
       push the nested one to the next frame, and unstick the queue if needed. */
    const mm = m as unknown as { redraw: () => unknown; _render: (t?: number) => unknown; _renderTaskQueue?: { _currentlyRunning: unknown } };
    let depth = 0;
    const render = mm._render.bind(m);
    mm._render = (t?: number) => {
      if (depth > 0) { m.triggerRepaint(); return m; }            // never draw inside a draw
      depth++;
      try { return render(t); }
      catch (e) {
        if (!String((e as Error)?.message).includes('already running')) throw e;
        if (mm._renderTaskQueue) mm._renderTaskQueue._currentlyRunning = false; // unstick the queue
        m.triggerRepaint(); return m;
      } finally { depth--; }
    };
    const redraw = mm.redraw.bind(m);
    mm.redraw = () => { if (depth > 0) { m.triggerRepaint(); return m; } return redraw(); };
    m.on('load', () => { try { m.setTerrain({ source: 'dem', exaggeration: 1.6 }); } catch { } });
    Object.entries(cities).forEach(([n, [la, lo]]) => {
      const el = document.createElement('div'); el.className = 'amk'; el.innerHTML = `<i></i><span>${n}</span>`;
      el.addEventListener('click', () => onPick(n));
      new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([lo, la]).addTo(m);
      marks.current[n] = el;
    });
    map.current = m;
    if (process.env.NODE_ENV !== 'production') ((window as unknown as { __maps?: maplibregl.Map[] }).__maps ??= []).push(m);
    return () => { m.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { map.current?.flyTo({ ...view, duration: 2600, curve: 1.6, essential: true }); }, [view]);
  useEffect(() => { Object.entries(marks.current).forEach(([n, el]) => el.classList.toggle('on', n === active)); }, [active]);
  return <div ref={box} className="amap" aria-label="Satellite map of Arizona with the 14 cities Code Related serves" />;
}
