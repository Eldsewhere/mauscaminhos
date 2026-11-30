import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLang } from '../i18n/context';
import { clearSharedPhoto, setSharedPhoto, sharedPhotoUrl } from '../share';

type Props = {
  /** The trail's id: kept in the page URL with the photo number, so the link can be shared. */
  trailId: string;
  photos: string[];
  index: number;
  name: string;
  /** Trail description, shown under the caption. */
  description?: string;
  /** Start and end of the trail with their transport badges, shown under the name. */
  route?: ReactNode;
  onStep: (by: number) => void;
  /** Move to the previous (-1) or next (1) trail; scrolling, swiping up/down and ↑/↓ call it. */
  onTrailStep?: (by: number) => void;
  onClose: () => void;
};

// One trail per scroll gesture: a step needs a short pause in wheel events (trackpads keep firing
// them while the scroll coasts) and a gap since the last step. Kept outside the component because
// each step unmounts this viewer and mounts the next trail's.
const WHEEL_QUIET_MS = 250;
const STEP_GAP_MS = 450;
const SWIPE_MIN_PX = 60;
let lastWheelAt = 0;
let lastStepAt = 0;

/** True when the event is over the description and the description can still scroll that way. */
function scrollsInside(target: EventTarget | null, dy: number) {
  const box = target instanceof Element ? target.closest('.viewer-description') : null;
  if (!box) return false;
  return dy > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 0;
}

/** Full-screen view of one trail photo, sized to fill the space above the caption. */
export function PhotoViewer({ trailId, photos, index, name, description, route, onStep, onTrailStep, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const { t } = useLang();

  // Keep the address bar on this trail and photo while the viewer is open; clear it on close.
  // (Stepping to another trail unmounts this viewer first, then the next one sets its own.)
  useEffect(() => setSharedPhoto(trailId, index), [trailId, index]);
  useEffect(() => clearSharedPhoto, []);

  // Phones get the system share sheet; elsewhere the link is copied.
  const share = async () => {
    const url = sharedPhotoUrl(trailId, index);
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
      } catch {
        // cancelled
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked: the URL is still in the address bar
    }
  };

  // A native <dialog> gives us the dark backdrop, focus trapping and Esc to close.
  // No close() on cleanup: its async "close" event would shut the viewer right after it opens
  // when React re-runs effects in dev; unmounting removes the dialog anyway.
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Wheel and touch listeners are added by hand: React's are passive, so they can't stop the page
  // behind the viewer from scrolling.
  useEffect(() => {
    const d = dialog.current;
    if (!d || !onTrailStep) return;

    const step = (by: number) => {
      const now = Date.now();
      if (now - lastStepAt < STEP_GAP_MS) return;
      lastStepAt = now;
      onTrailStep(by);
    };

    const onWheel = (e: WheelEvent) => {
      if (scrollsInside(e.target, e.deltaY)) return;
      e.preventDefault();
      const now = Date.now();
      const quiet = now - lastWheelAt > WHEEL_QUIET_MS;
      lastWheelAt = now;
      if (!quiet || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (e.deltaY !== 0) step(e.deltaY > 0 ? 1 : -1);
    };

    let startX = 0;
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!scrollsInside(e.target, startY - e.touches[0].clientY)) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dx = startX - e.changedTouches[0].clientX;
      const dy = startY - e.changedTouches[0].clientY;
      if (scrollsInside(e.target, dy)) return;
      if (Math.abs(dy) >= SWIPE_MIN_PX && Math.abs(dy) > 1.5 * Math.abs(dx)) step(dy > 0 ? 1 : -1); // swipe up: next
    };

    d.addEventListener('wheel', onWheel, { passive: false });
    d.addEventListener('touchstart', onTouchStart, { passive: true });
    d.addEventListener('touchmove', onTouchMove, { passive: false });
    d.addEventListener('touchend', onTouchEnd);
    return () => {
      d.removeEventListener('wheel', onWheel);
      d.removeEventListener('touchstart', onTouchStart);
      d.removeEventListener('touchmove', onTouchMove);
      d.removeEventListener('touchend', onTouchEnd);
    };
  }, [onTrailStep]);

  const many = photos.length > 1;

  return (
    <dialog
      ref={dialog}
      className="photo-viewer"
      aria-label={t.photosOf(name)}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // click on the backdrop
      }}
      onCancel={(e) => {
        e.preventDefault(); // Esc: close through React state, below
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
          return;
        }
        if (onTrailStep && (e.key === 'ArrowDown' || e.key === 'PageDown')) {
          e.preventDefault();
          onTrailStep(1);
          return;
        }
        if (onTrailStep && (e.key === 'ArrowUp' || e.key === 'PageUp')) {
          e.preventDefault();
          onTrailStep(-1);
          return;
        }
        if (!many) return;
        if (e.key === 'ArrowLeft') onStep(-1);
        if (e.key === 'ArrowRight') onStep(1);
      }}
    >
      <img src={photos[index]} alt={t.photoAlt(name, index + 1, photos.length)} />
      <button type="button" className="viewer-close" aria-label={t.close} onClick={onClose}>
        ×
      </button>
      <button
        type="button"
        className={copied ? 'viewer-share copied' : 'viewer-share'}
        aria-label={t.share}
        title={copied ? t.linkCopied : t.share}
        onClick={share}
      >
        {copied ? (
          t.linkCopied
        ) : (
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="18" cy="5" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="6" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="18" cy="19" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" stroke="currentColor" strokeWidth="2" />
          </svg>
        )}
      </button>
      {many && (
        <>
          <button type="button" className="viewer-nav prev" aria-label={t.previousPhoto} onClick={() => onStep(-1)}>
            ‹
          </button>
          <button type="button" className="viewer-nav next" aria-label={t.nextPhoto} onClick={() => onStep(1)}>
            ›
          </button>
        </>
      )}
      <div className="viewer-caption">
        <span className="viewer-title">{name}</span>
        {many && <span className="viewer-count">{` · ${index + 1} / ${photos.length}`}</span>}
        {route && <div className="viewer-route">{route}</div>}
        {description && <p className="viewer-description">{description}</p>}
        {onTrailStep && <p className="viewer-hint">{t.trailStepHint}</p>}
      </div>
    </dialog>
  );
}
