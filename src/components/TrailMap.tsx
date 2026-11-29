import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { OUTER_PIN, trailText, type Trail } from '../data/trails';
import { operatorOf } from '../data/transport';
import { useLang } from '../i18n/context';
import { TransportBadge } from './TransportBadge';

const pinIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [14, -28],
  shadowSize: [41, 41],
});

/** A pin the same shape and size as the default, in the given colour. */
const colouredPin = (colour: string) =>
  L.divIcon({
    className: 'pin-coloured',
    html: `<svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 0C5.6 0 0 5.6 0 12.5 0 21.9 12.5 41 12.5 41S25 21.9 25 12.5C25 5.6 19.4 0 12.5 0z"
        fill="${colour}" stroke="rgb(0 0 0 / 0.35)" stroke-width="1"/>
      <circle cx="12.5" cy="12.5" r="5" fill="#fff"/>
    </svg>`,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    tooltipAnchor: [14, -28],
  });

/** Trails keep Leaflet's blue pin; outer trails get a green one. */
const outerPinIcon = colouredPin(OUTER_PIN);

type Props = {
  trails: Trail[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Bump to fly to the selected trail's pin and open its popup again, even if it was already selected. */
  flyRequest?: number;
};

/** Trails that start at the same spot share one pin. */
type Pin = { key: string; position: [number, number]; trails: Trail[] };

function groupByStart(trails: Trail[]): Pin[] {
  const pins = new Map<string, Pin>();
  for (const trail of trails) {
    if (!trail.position) continue; // no location yet: card only, no pin
    const key = trail.position.join(',');
    const pin = pins.get(key) ?? { key, position: trail.position, trails: [] };
    pin.trails.push(trail);
    pins.set(key, pin);
  }
  return [...pins.values()];
}

function FitAllPins({ pins }: { pins: Pin[] }) {
  const map = useMap();
  useEffect(() => {
    if (pins.length) map.fitBounds(L.latLngBounds(pins.map((p) => p.position)), { padding: [40, 40] });
  }, [map, pins]);
  return null;
}

/** Names stay on screen only from this zoom; below it they show on hover, so central Porto doesn't pile up. */
const LABEL_ZOOM = 14;

function WatchZoom({ onZoom }: { onZoom: (zoom: number) => void }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) });
  return null;
}

function FlyToSelected({ trail, request }: { trail: Trail | undefined; request?: number }) {
  const map = useMap();
  useEffect(() => {
    if (trail?.position) map.flyTo(trail.position, Math.max(map.getZoom(), 15), { duration: 0.8 });
  }, [map, trail, request]);
  return null;
}

/** Keeps Leaflet in step with the fullscreen toggle: re-measure the new size, and zoom with the
    mouse wheel only while fullscreen (on the page it would hijack scrolling). */
function SyncFullscreen({ full }: { full: boolean }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (full) map.scrollWheelZoom.enable();
    else map.scrollWheelZoom.disable();
  }, [map, full]);
  return null;
}

const expandIcon = (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const collapseIcon = (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function TrailMap({ trails, selectedId, onSelect: selectTrail, flyRequest }: Props) {
  // Fullscreen is done with CSS (the map covers the window) rather than the Fullscreen API,
  // which iPhones don't support for page elements.
  const [full, setFull] = useState(false);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFull(false);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // keep the page behind from scrolling
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [full]);

  // Picking a trail in a popup scrolls the page to its card, so leave fullscreen first, and wait a
  // frame for the page to be back in place and scrollable before scrolling.
  const onSelect = (id: string) => {
    if (!full) return selectTrail(id);
    setFull(false);
    requestAnimationFrame(() => selectTrail(id));
  };

  const pins = useMemo(() => groupByStart(trails), [trails]);
  const markers = useRef<Record<string, L.Marker | null>>({});
  const selected = trails.find((t) => t.id === selectedId);
  const [zoom, setZoom] = useState(12);
  const showLabels = zoom >= LABEL_ZOOM;
  const { lang, t } = useLang();
  const name = (trail: Trail) => trailText(trail, lang).name;

  useEffect(() => {
    if (selected?.position) markers.current[selected.position.join(',')]?.openPopup();
  }, [selected, flyRequest]);

  return (
    <div className={full ? 'trail-map-wrap full' : 'trail-map-wrap'}>
    <button
      type="button"
      className="map-fullscreen"
      aria-pressed={full}
      aria-label={full ? t.exitFullscreen : t.fullscreen}
      title={full ? t.exitFullscreen : t.fullscreen}
      onClick={() => setFull((f) => !f)}
    >
      {full ? collapseIcon : expandIcon}
    </button>
    <MapContainer center={[41.17, -8.6]} zoom={12} scrollWheelZoom={false} className="trail-map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {pins.map((pin) => (
        <Marker
          key={pin.key}
          position={pin.position}
          icon={pin.trails[0].outer ? outerPinIcon : pinIcon}
          ref={(m) => {
            markers.current[pin.key] = m;
          }}
        >
          <Tooltip
            key={showLabels ? 'shown' : 'hover'}
            direction="right"
            permanent={showLabels}
            className="pin-label"
          >
            {pin.trails.map((trail) => (
              <div key={trail.id}>{name(trail)}</div>
            ))}
          </Tooltip>
          <Popup>
            <div className="pin-popup">
              {pin.trails[0].start && (
                <div className="pin-popup-start">
                  {t.start}: <TransportBadge operator={operatorOf(pin.trails[0].start)} />
                  {trailText(pin.trails[0], lang).start}
                </div>
              )}
              {pin.trails.map((trail) => (
                <button
                  key={trail.id}
                  type="button"
                  className={trail.id === selectedId ? 'pin-popup-trail selected' : 'pin-popup-trail'}
                  onClick={() => onSelect(trail.id)}
                >
                  {name(trail)}
                  {trail.circular && <span className="trail-badge circular-badge">{t.circular}</span>}
                  {trail.outer && <span className="trail-badge outer-badge">{t.outer}</span>}
                  {trail.limited && <span className="trail-badge limited-badge">{t.limited}</span>}
                </button>
              ))}
            </div>
          </Popup>
        </Marker>
      ))}
      <WatchZoom onZoom={setZoom} />
      <FitAllPins pins={pins} />
      <FlyToSelected trail={selected} request={flyRequest} />
      <SyncFullscreen full={full} />
    </MapContainer>
    </div>
  );
}
