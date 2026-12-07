import { useState, type CSSProperties, type ReactNode } from 'react';
import { photosFor } from '../data/photos';
import { PhotoViewer } from './PhotoViewer';
import { AREA_COLORS, trailText, type Trail } from '../data/trails';
import { operatorOf } from '../data/transport';
import { useLang } from '../i18n/context';
import { TransportBadge } from './TransportBadge';

const SHOW_LANDMARKS = false;

type Props = {
  trail: Trail;
  selected: boolean;
  onSelect: (id: string) => void;
  /** Scroll to the map and show this trail's pin; clicking a transport badge calls it. */
  onShowOnMap: (id: string) => void;
  /** Whether this trail's full-screen photo viewer is open. */
  viewing: boolean;
  /** Open (true) or close (false) this trail's viewer. */
  onView: (open: boolean) => void;
  /** Switch the open viewer to the previous (-1) or next (1) trail. */
  onTrailStep: (by: number) => void;
  /** Photo to start on (0-based), from a shared link; otherwise a random one. */
  initialPhoto?: number;
};

type SliderProps = {
  trailId: string;
  initialPhoto?: number;
  photos: string[];
  name: string;
  description?: string;
  /** Start and end with their transport badges, for the full-screen viewer's caption. */
  route: ReactNode;
  viewing: boolean;
  onView: (open: boolean) => void;
  onTrailStep: (by: number) => void;
};

function PhotoSlider({ trailId, initialPhoto, photos, name, description, route, viewing, onView, onTrailStep }: SliderProps) {
  // Each page load starts on a random photo (or the shared one); the arrows still go through all of them in order.
  const [index, setIndex] = useState(() =>
    initialPhoto !== undefined && initialPhoto < photos.length
      ? initialPhoto
      : Math.floor(Math.random() * photos.length),
  );
  const { t } = useLang();

  if (!photos.length) {
    return (
      <div className="trail-photo">
        <span className="trail-photo-empty">{t.photoComingSoon}</span>
      </div>
    );
  }

  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  return (
    <div className="trail-photo">
      <button type="button" className="photo-open" aria-label={t.openPhotos(name)} onClick={() => onView(true)}>
        <img src={photos[index]} alt={t.photoAlt(name, index + 1, photos.length)} loading="lazy" />
      </button>
      {viewing && (
        <PhotoViewer
          trailId={trailId}
          photos={photos}
          index={index}
          name={name}
          description={description}
          route={route}
          onStep={step}
          onTrailStep={onTrailStep}
          onClose={() => onView(false)}
        />
      )}
      {photos.length > 1 && (
        <>
          <button type="button" className="photo-nav prev" aria-label={t.previousPhoto} onClick={() => step(-1)}>
            ‹
          </button>
          <button type="button" className="photo-nav next" aria-label={t.nextPhoto} onClick={() => step(1)}>
            ›
          </button>
          <span className="photo-count">
            {index + 1} / {photos.length}
          </span>
        </>
      )}
    </div>
  );
}

export function TrailCard({ trail, selected, onSelect, onShowOnMap, viewing, onView, onTrailStep, initialPhoto }: Props) {
  const { lang, t } = useLang();
  const text = trailText(trail, lang);
  return (
    <article
      id={`trail-${trail.id}`}
      className={selected ? 'trail-card selected' : 'trail-card'}
      style={trail.area ? ({ '--area': AREA_COLORS[trail.area] } as CSSProperties) : undefined}
    >
      <PhotoSlider
        trailId={trail.id}
        initialPhoto={initialPhoto}
        photos={photosFor(trail.id)}
        name={text.name}
        description={text.description}
        route={
          <>
            {(trail.start || trail.circular) && (
              <span className="viewer-stop">
                {trail.circular ? <span className="trail-badge circular-badge">{t.circular}</span> : `${t.start}:`}
                <TransportBadge operator={operatorOf(trail.start)} />
                {text.start}
              </span>
            )}
            {!trail.circular && trail.end && (
              <span className="viewer-stop">
                {`${t.end}:`}
                <TransportBadge operator={operatorOf(trail.end)} />
                {text.end}
              </span>
            )}
          </>
        }
        viewing={viewing}
        onView={onView}
        onTrailStep={onTrailStep}
      />
      {trail.outer && (
        <div className="trail-badges">
          {trail.outer && (
            <span className="trail-badge outer-badge" title={t.outerHint}>
              {t.outer}
            </span>
          )}
        </div>
      )}
      <button
        type="button"
        className="trail-card-button"
        onClick={(e) => {
          // The badges sit inside this button (a button can't hold another), so a click on one is caught here.
          const onBadge = e.target instanceof Element && e.target.closest('.transport-badge');
          if (onBadge) onShowOnMap(trail.id);
          else onSelect(trail.id);
        }}
      >
        <div className="trail-body">
          <h4>{text.name}</h4>
          <dl>
            {(trail.start || trail.circular) && (
              <>
                <dt>{trail.circular ? <span className="trail-badge circular-badge">{t.circular}</span> : t.start}</dt>
                <dd>
                  <TransportBadge operator={operatorOf(trail.start)} />
                  {text.start}
                </dd>
              </>
            )}
            {!trail.circular && trail.end && (
              <>
                <dt>{t.end}</dt>
                <dd>
                  <TransportBadge operator={operatorOf(trail.end)} />
                  {text.end}
                </dd>
              </>
            )}
            {/* Landmarks are hidden for now; set SHOW_LANDMARKS to true to bring them back. */}
            {SHOW_LANDMARKS && (
              <>
                <dt>{t.landmarks}</dt>
                <dd>{trail.landmarks.length ? trail.landmarks.join(', ') : '—'}</dd>
              </>
            )}
          </dl>
        </div>
      </button>
    </article>
  );
}
