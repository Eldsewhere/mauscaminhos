import { useEffect, useState, type CSSProperties } from "react";
import { TrailCard } from "./components/TrailCard";
import { InfoTip } from "./components/InfoTip";
import { LanguageSwitch } from "./components/LanguageSwitch";
import { TrailMap } from "./components/TrailMap";
import { photosFor } from "./data/photos";
import { AREA_COLORS, areas, trails, type Trail } from "./data/trails";
import { useLang } from "./i18n/context";
import { readSharedPhoto } from "./share";
import "./App.css";

/** The two list sections: walks first, then events. */
const walks = trails.filter((trail) => !trail.event);
const events = trails.filter((trail) => trail.event);

/** A list's trails in the order their cards appear (by area, then those without one). */
const inCardOrder = (list: Trail[]) => [
  ...areas.flatMap((area) => list.filter((trail) => trail.area === area)),
  ...list.filter((trail) => !trail.area),
];

type Tab = "walks" | "events";
const tabLists: Record<Tab, Trail[]> = { walks, events };
const tabOf = (id: string): Tab =>
  events.some((trail) => trail.id === id) ? "events" : "walks";

/** Per tab, the trails with photos in the order their cards appear: the order the photo viewer steps through. */
const viewerOrders: Record<Tab, Trail[]> = {
  walks: inCardOrder(walks).filter((trail) => photosFor(trail.id).length > 0),
  events: inCardOrder(events).filter((trail) => photosFor(trail.id).length > 0),
};

/** A trail photo named in the URL (a shared link), if that trail is on the page and has photos. */
const shared = (() => {
  const s = readSharedPhoto();
  return s && trails.some((trail) => trail.id === s.trailId) && photosFor(s.trailId).length > 0
    ? s
    : null;
})();

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(shared?.trailId ?? null);
  // A shared link opens straight on its photo, in its tab.
  const [viewingId, setViewingId] = useState<string | null>(shared?.trailId ?? null);
  const [mapRequest, setMapRequest] = useState(0);
  const [tab, setTab] = useState<Tab>(shared ? tabOf(shared.trailId) : "walks");
  const { t } = useLang();
  const viewerOrder = viewerOrders[tab];

  // Put the shared trail's card behind the viewer, so closing it leaves you there.
  useEffect(() => {
    if (shared)
      document
        .getElementById(`trail-${shared.trailId}`)
        ?.scrollIntoView({ block: "center" });
  }, []);

  // Scrolling in the photo viewer moves to the next or previous trail (stopping at either end),
  // and brings that trail's card into view behind it, so closing the viewer leaves you there.
  const stepTrail = (by: number) => {
    const i = viewerOrder.findIndex((trail) => trail.id === viewingId);
    const next = viewerOrder[i + by];
    if (i < 0 || !next) return;
    setViewingId(next.id);
    document
      .getElementById(`trail-${next.id}`)
      ?.scrollIntoView({ block: "center" });
  };

  // Picking a trail on the map opens its tab and scrolls its card into view
  // (after the tab has rendered, if it had to switch).
  const selectFromMap = (id: string) => {
    setSelectedId(id);
    setTab(tabOf(id));
    requestAnimationFrame(() =>
      document
        .getElementById(`trail-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  };

  // Clicking a transport badge on a card scrolls up to the map, which flies to that trail's pin
  // and opens its popup (see TrailMap).
  const showOnMap = (id: string) => {
    setSelectedId(id);
    setMapRequest((n) => n + 1); // fly again even if this trail was already selected
    document
      .getElementById("trail-map")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const grid = (list: Trail[]) => (
    <div className="trail-grid">
      {list.map((trail) => (
        <TrailCard
          key={trail.id}
          trail={trail}
          selected={trail.id === selectedId}
          onSelect={setSelectedId}
          onShowOnMap={showOnMap}
          viewing={trail.id === viewingId}
          onView={(open) => setViewingId(open ? trail.id : null)}
          onTrailStep={stepTrail}
          initialPhoto={trail.id === shared?.trailId ? shared.photo : undefined}
        />
      ))}
    </div>
  );

  // Trails are split by location (Porto, Matosinhos, ...); any without an area go last.
  const trailList = (group: string, list: Trail[]) => {
    if (!list.length) return <p className="section-empty">{t.comingSoon}</p>;
    const noArea = list.filter((t) => !t.area);
    return (
      <>
        {areas.map((area) => {
          const inArea = list.filter((t) => t.area === area);
          if (!inArea.length) return null;
          const headingId = `${group}-area-${area.toLowerCase().replace(/\s+/g, "-")}`;
          return (
            <section
              key={area}
              className="area"
              aria-labelledby={headingId}
              style={{ "--area": AREA_COLORS[area] } as CSSProperties}
            >
              <h3 id={headingId} className="area-heading">
                {area}
              </h3>
              {grid(inArea)}
            </section>
          );
        })}
        {noArea.length > 0 && <div className="area">{grid(noArea)}</div>}
      </>
    );
  };

  return (
    <div className="page">
      <header className="site-header">
        <h1>Maus Caminhos</h1>
        <p className="site-tagline">{t.tagline}</p>
        <p className="site-intro">{t.intro}</p>
        <div className="header-row">
        <a
          className="instagram-link"
          href="https://www.instagram.com/mauscaminhos.porto/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle
              cx="12"
              cy="12"
              r="4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
          </svg>
          @mauscaminhos.porto
        </a>
        <InfoTip label={t.aboutLabel} text={t.about} />
        <LanguageSwitch />
        </div>
      </header>

      <main>
        <section id="trail-map" aria-label={t.mapLabel}>
          <TrailMap
            trails={trails}
            selectedId={selectedId}
            flyRequest={mapRequest}
            onSelect={selectFromMap}
          />
        </section>

        <div className="trail-list">
          <div className="list-tabs" role="tablist" aria-label={t.trailsLabel}>
            {(["walks", "events"] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`tab-${key}`}
                aria-selected={tab === key}
                aria-controls="tab-panel"
                className={tab === key ? "list-tab active" : "list-tab"}
                onClick={() => setTab(key)}
              >
                {t[key]} ({tabLists[key].length})
              </button>
            ))}
          </div>
          <section id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
            {trailList(tab, tabLists[tab])}
          </section>
        </div>
      </main>
    </div>
  );
}
