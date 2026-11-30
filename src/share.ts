// While a trail's photo viewer is open, the address bar holds ?trail=<id>&photo=<n> (n from 1),
// so the URL can be copied or shared and opens straight on that photo.

export type SharedPhoto = { trailId: string; photo: number };

/** The trail and photo (0-based) named in the page URL, if any. */
export function readSharedPhoto(): SharedPhoto | null {
  const params = new URLSearchParams(window.location.search);
  const trailId = params.get('trail');
  if (!trailId) return null;
  const n = Number(params.get('photo'));
  return { trailId, photo: Number.isInteger(n) && n >= 1 ? n - 1 : 0 };
}

/** The page URL for a trail's photo (0-based index). */
export function sharedPhotoUrl(trailId: string, photo: number): string {
  const url = new URL(window.location.href);
  url.searchParams.set('trail', trailId);
  url.searchParams.set('photo', String(photo + 1));
  return url.toString();
}

/** Puts the trail and photo in the address bar, without adding a history entry. */
export function setSharedPhoto(trailId: string, photo: number) {
  history.replaceState(history.state, '', sharedPhotoUrl(trailId, photo));
}

/** Takes the trail and photo back out of the address bar. */
export function clearSharedPhoto() {
  const url = new URL(window.location.href);
  url.searchParams.delete('trail');
  url.searchParams.delete('photo');
  history.replaceState(history.state, '', url.toString());
}
