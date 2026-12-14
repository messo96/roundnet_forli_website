import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
  ParkingSquare,
  Satellite,
  Tent,
  Trophy,
  Waves,
} from 'lucide-react';
import { Lang, useLanguage } from '@/i18n/LanguageContext';

export type VenueZoneKind = 'field' | 'parking' | 'night' | 'pool';

interface LocalizedZoneCopy {
  subtitle: string;
  category: string;
  description: string;
}

export interface VenueZone {
  id: string;
  title: string;
  kind: VenueZoneKind;
  color: string;
  center: [number, number];
  polygon: [number, number][];
  copy: Record<Lang, LocalizedZoneCopy>;
}

interface MapUiCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  openGoogleMaps: string;
  mapAriaLabel: string;
  layerSatellite: string;
  layerStreet: string;
  recenter: string;
  recenterTitle: string;
  directionsCta: string;
  selectZoneLabel: string;
  activeBadge: string;
  viewBadge: string;
  stadiumName: string;
  openStadiumAria: string;
}

const MAP_COPY: Record<Lang, MapUiCopy> = {
  it: {
    eyebrow: 'Mappa interattiva della location',
    title: 'Villaggio Torneo · Meldola',
    subtitle:
      'Esplora i campi di gioco, le aree tende, il parcheggio e i servizi presso lo Stadio Comunale “Tonino Pantieri”.',
    openGoogleMaps: 'Apri su Google Maps',
    mapAriaLabel:
      'Mappa interattiva dello Stadio Tonino Pantieri di Meldola con le zone del torneo ETS',
    layerSatellite: 'Satellite',
    layerStreet: 'Mappa',
    recenter: 'Ricentra',
    recenterTitle: "Torna alla panoramica di tutta l'area",
    directionsCta: 'Indicazioni Google Maps',
    selectZoneLabel: "Seleziona un'area sulla mappa",
    activeBadge: 'Attiva',
    viewBadge: 'Vedi',
    stadiumName: 'Stadio Comunale “Tonino Pantieri”',
    openStadiumAria: 'Apri Stadio Comunale Tonino Pantieri su Google Maps',
  },
  en: {
    eyebrow: 'Interactive venue map',
    title: 'Tournament Village · Meldola',
    subtitle:
      'Explore playing fields, tent areas, parking, and facilities at the Tonino Pantieri Municipal Stadium.',
    openGoogleMaps: 'Open in Google Maps',
    mapAriaLabel:
      'Interactive map of Tonino Pantieri Municipal Stadium in Meldola showing ETS tournament zones',
    layerSatellite: 'Satellite',
    layerStreet: 'Map',
    recenter: 'Reset view',
    recenterTitle: 'Reset map view to show the full venue',
    directionsCta: 'Google Maps directions',
    selectZoneLabel: 'Select an area on the map',
    activeBadge: 'Active',
    viewBadge: 'View',
    stadiumName: 'Tonino Pantieri Municipal Stadium',
    openStadiumAria: 'Open Tonino Pantieri Municipal Stadium in Google Maps',
  },
  fr: {
    eyebrow: 'Carte interactive du site',
    title: 'Village du Tournoi · Meldola',
    subtitle:
      'Explore les terrains de jeu, les zones de tentes, le parking et les services au Stade Municipal « Tonino Pantieri ».',
    openGoogleMaps: 'Ouvrir dans Google Maps',
    mapAriaLabel:
      'Carte interactive du Stade Municipal Tonino Pantieri à Meldola avec les zones du tournoi ETS',
    layerSatellite: 'Satellite',
    layerStreet: 'Carte',
    recenter: 'Recentrer',
    recenterTitle: "Revenir à la vue d'ensemble du site",
    directionsCta: 'Itinéraire Google Maps',
    selectZoneLabel: 'Sélectionne une zone sur la carte',
    activeBadge: 'Active',
    viewBadge: 'Voir',
    stadiumName: 'Stade Municipal « Tonino Pantieri »',
    openStadiumAria: 'Ouvrir le Stade Municipal Tonino Pantieri dans Google Maps',
  },
  de: {
    eyebrow: 'Interaktive Standortkarte',
    title: 'Turnierdorf · Meldola',
    subtitle:
      'Entdecke Spielfelder, Zeltbereiche, Parkplätze und Services am Städtischen Stadion „Tonino Pantieri“.',
    openGoogleMaps: 'In Google Maps öffnen',
    mapAriaLabel:
      'Interaktive Karte des Städtischen Stadions Tonino Pantieri in Meldola mit den ETS-Turnierbereichen',
    layerSatellite: 'Satellit',
    layerStreet: 'Karte',
    recenter: 'Zentrieren',
    recenterTitle: 'Zur Gesamtübersicht des Geländes zurückkehren',
    directionsCta: 'Google Maps Route',
    selectZoneLabel: 'Bereich auf der Karte wählen',
    activeBadge: 'Aktiv',
    viewBadge: 'Ansehen',
    stadiumName: 'Städtisches Stadion „Tonino Pantieri“',
    openStadiumAria: 'Städtisches Stadion Tonino Pantieri in Google Maps öffnen',
  },
};

/**
 * Coordinate GPS reali e poligoni verificati su OpenStreetMap per lo Stadio Comunale
 * "Tonino Pantieri" (Via IV Novembre 6, 47014 Meldola FC).
 */
const VENUE_ZONES: VenueZone[] = [
  {
    id: 'pro-field',
    title: 'PRO FIELD',
    kind: 'field',
    color: '#be123c',
    center: [44.128619, 12.073717],
    polygon: [
      [44.129109, 12.073373],
      [44.12862, 12.072953],
      [44.128129, 12.074061],
      [44.128617, 12.074481],
    ],
    copy: {
      it: {
        subtitle: 'Campo di gioco',
        category: 'Campi di gioco',
        description:
          'Campo principale dello Stadio Comunale “Tonino Pantieri”, dedicato alle divisioni Pro e alle fasi finali del torneo ETS.',
      },
      en: {
        subtitle: 'Playing field',
        category: 'Playing fields',
        description:
          'Main pitch at the Tonino Pantieri Municipal Stadium, dedicated to Pro divisions and ETS finals.',
      },
      fr: {
        subtitle: 'Terrain de jeu',
        category: 'Terrains de jeu',
        description:
          'Terrain principal du Stade Municipal « Tonino Pantieri », dédié aux divisions Pro et aux phases finales de l’ETS.',
      },
      de: {
        subtitle: 'Spielfeld',
        category: 'Spielfelder',
        description:
          'Hauptfeld im Städtischen Stadion „Tonino Pantieri“ für die Pro-Divisionen und ETS-Finalspiele.',
      },
    },
  },
  {
    id: 'contender-field',
    title: 'CONTENDER FIELD',
    kind: 'field',
    color: '#be123c',
    center: [44.128283, 12.07482],
    polygon: [
      [44.128853, 12.074803],
      [44.128034, 12.074104],
      [44.127712, 12.074837],
      [44.128531, 12.075535],
    ],
    copy: {
      it: {
        subtitle: 'Campo di gioco',
        category: 'Campi di gioco',
        description:
          'Campo secondario lungo il percorso fluviale del Bidente, dedicato ai gironi e ai tabelloni Contender.',
      },
      en: {
        subtitle: 'Playing field',
        category: 'Playing fields',
        description:
          'Secondary pitch along the Bidente river trail, dedicated to group stages and Contender brackets.',
      },
      fr: {
        subtitle: 'Terrain de jeu',
        category: 'Terrains de jeu',
        description:
          'Terrain secondaire le long du sentier de la rivière Bidente, dédié aux poules et tableaux Contender.',
      },
      de: {
        subtitle: 'Spielfeld',
        category: 'Spielfelder',
        description:
          'Zweites Feld am Bidente-Flussufer für Gruppenphasen und Contender-Brackets.',
      },
    },
  },
  {
    id: 'parking-area',
    title: 'PARKING AREA',
    kind: 'parking',
    color: '#1d4ed8',
    center: [44.12832, 12.0729],
    polygon: [
      [44.12852, 12.07268],
      [44.12836, 12.07254],
      [44.12813, 12.07298],
      [44.12829, 12.07314],
    ],
    copy: {
      it: {
        subtitle: 'Parcheggio',
        category: 'Logistica',
        description:
          "Parcheggio gratuito con accesso da Via IV Novembre davanti all'ingresso dello Stadio Tonino Pantieri.",
      },
      en: {
        subtitle: 'Parking',
        category: 'Logistics',
        description:
          'Free parking with direct access from Via IV Novembre right in front of the Tonino Pantieri Stadium entrance.',
      },
      fr: {
        subtitle: 'Parking',
        category: 'Logistique',
        description:
          'Parking gratuit avec accès depuis Via IV Novembre juste devant l’entrée du Stade Tonino Pantieri.',
      },
      de: {
        subtitle: 'Parkplatz',
        category: 'Logistik',
        description:
          'Kostenloser Parkplatz mit Zufahrt über die Via IV Novembre direkt vor dem Eingang des Stadions Tonino Pantieri.',
      },
    },
  },
  {
    id: 'night-zone-north',
    title: 'NIGHT ZONE',
    kind: 'night',
    color: '#b45309',
    center: [44.1278, 12.073294],
    polygon: [
      [44.12766, 12.073007],
      [44.127554, 12.073243],
      [44.127941, 12.073581],
      [44.128047, 12.073344],
    ],
    copy: {
      it: {
        subtitle: 'Area tende · Nord',
        category: 'Pernottamento',
        description:
          'Area tende principale su prato a pochi metri dai campi di gioco e dagli spogliatoi.',
      },
      en: {
        subtitle: 'Tent area · North',
        category: 'Camping',
        description:
          'Main grass tent area just steps away from the playing fields and locker rooms.',
      },
      fr: {
        subtitle: 'Zone tentes · Nord',
        category: 'Hébergement',
        description:
          'Zone de tentes principale sur pelouse à quelques mètres des terrains et des vestiaires.',
      },
      de: {
        subtitle: 'Zeltbereich · Nord',
        category: 'Übernachtung',
        description:
          'Haupt-Zeltwiese nur wenige Schritte von den Spielfeldern und Umkleiden entfernt.',
      },
    },
  },
  {
    id: 'night-zone-south',
    title: 'NIGHT ZONE',
    kind: 'night',
    color: '#b45309',
    center: [44.127514, 12.073005],
    polygon: [
      [44.127668, 12.072862],
      [44.127497, 12.073263],
      [44.127359, 12.073149],
      [44.127531, 12.072748],
    ],
    copy: {
      it: {
        subtitle: 'Area tende · Sud',
        category: 'Pernottamento',
        description:
          'Seconda area tende su erba adiacente alla piscina comunale e ai servizi del villaggio torneo.',
      },
      en: {
        subtitle: 'Tent area · South',
        category: 'Camping',
        description:
          'Second grass tent area right next to the municipal swimming pool and tournament village facilities.',
      },
      fr: {
        subtitle: 'Zone tentes · Sud',
        category: 'Hébergement',
        description:
          'Deuxième zone de tentes sur pelouse juste à côté de la piscine municipale et des services du village.',
      },
      de: {
        subtitle: 'Zeltbereich · Süd',
        category: 'Übernachtung',
        description:
          'Zweite Zeltwiese direkt neben dem städtischen Schwimmbad und der Turnierinfrastruktur.',
      },
    },
  },
  {
    id: 'swimming-pool',
    title: 'SWIMMING POOL',
    kind: 'pool',
    color: '#0369a1',
    center: [44.127245, 12.07246],
    polygon: [
      [44.127397, 12.072152],
      [44.127267, 12.072257],
      [44.127101, 12.072672],
      [44.127215, 12.072765],
      [44.127365, 12.07246],
    ],
    copy: {
      it: {
        subtitle: 'Piscina comunale',
        category: 'Servizi & Relax',
        description:
          'Complesso Piscina Comunale di Meldola direttamente accanto al villaggio ETS per rinfrescarsi tra le partite.',
      },
      en: {
        subtitle: 'Swimming pool complex',
        category: 'Facilities & Relax',
        description:
          'Meldola municipal swimming pool complex directly beside the ETS village to cool down between matches.',
      },
      fr: {
        subtitle: 'Complexe aquatique',
        category: 'Services & Détente',
        description:
          'Piscine municipale de Meldola juste à côté du village ETS pour se rafraîchir entre les matchs.',
      },
      de: {
        subtitle: 'Schwimmbad',
        category: 'Service & Erholung',
        description:
          'Städtisches Schwimmbad von Meldola direkt neben dem ETS-Dorf zum Abkühlen zwischen den Spielen.',
      },
    },
  },
];

const VENUE_CENTER: [number, number] = [44.12805, 12.07365];

const TILE_LAYERS = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
  },
  street: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
} as const;

function markerBadgeSvg(kind: VenueZoneKind): string {
  switch (kind) {
    case 'field':
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="12" y1="5" x2="12" y2="19"/><circle cx="12" cy="12" r="2.5"/></svg>`;
    case 'parking':
      return `<span style="font-weight:900;font-size:13px;line-height:1;color:#ffffff;font-family:var(--font-display)">P</span>`;
    case 'night':
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20L12 4l8.5 16H3.5z"/><path d="M12 13v7"/></svg>`;
    case 'pool':
      return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 15c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M2 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><circle cx="9" cy="8" r="2"/></svg>`;
  }
}

function buildMarkerHtml(zone: VenueZone, subtitle: string, isActive: boolean): string {
  const activeClass = isActive ? ' is-active' : '';
  return `
    <div style="position:relative;width:0;height:0;">
      <span class="ets-marker-dot${activeClass}" style="background:${zone.color};"></span>
      <div class="ets-marker-pin${activeClass}">
        <span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:8px;background:${zone.color};flex-shrink:0;">
          ${markerBadgeSvg(zone.kind)}
        </span>
        <span style="display:flex;flex-direction:column;line-height:1.15;text-align:left;">
          <span style="font-family:var(--font-display);font-size:11px;font-weight:800;letter-spacing:0.01em;color:#0f172a;">${zone.title}</span>
          <span style="font-size:9px;font-weight:600;color:#475569;">${subtitle}</span>
        </span>
        <span class="ets-marker-pointer" aria-hidden="true"></span>
      </div>
    </div>
  `;
}

function createMarkerIcon(zone: VenueZone, subtitle: string, isActive: boolean): L.DivIcon {
  return L.divIcon({
    className: 'ets-leaflet-div-icon',
    html: buildMarkerHtml(zone, subtitle, isActive),
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function ZoneIcon({ kind, className = 'h-4 w-4' }: { kind: VenueZoneKind; className?: string }) {
  switch (kind) {
    case 'field':
      return <Trophy className={className} />;
    case 'parking':
      return <ParkingSquare className={className} />;
    case 'night':
      return <Tent className={className} />;
    case 'pool':
      return <Waves className={className} />;
  }
}

export function ETSVenueMap() {
  const { lang } = useLanguage();
  const ui = MAP_COPY[lang];

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const polygonsRef = useRef<Map<string, L.Polygon>>(new Map());
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const allBoundsRef = useRef<L.LatLngBounds | null>(null);

  const [activeZoneId, setActiveZoneId] = useState<string>(VENUE_ZONES[0].id);
  const [mapLayer, setMapLayer] = useState<'satellite' | 'street'>('satellite');
  const activeZoneIdRef = useRef(activeZoneId);
  activeZoneIdRef.current = activeZoneId;
  const prevZoneIdRef = useRef<string | null>(null);

  const activeZone = useMemo(
    () => VENUE_ZONES.find((zone) => zone.id === activeZoneId) ?? VENUE_ZONES[0],
    [activeZoneId],
  );
  const activeZoneCopy = activeZone.copy[lang];

  // Inizializzazione mappa Leaflet (una sola volta + cleanup StrictMode-safe)
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: VENUE_CENTER,
      zoom: 17,
      minZoom: 14,
      maxZoom: 19,
      scrollWheelZoom: false,
      zoomControl: true,
    });
    mapRef.current = map;

    const initialTiles = L.tileLayer(TILE_LAYERS.satellite.url, {
      attribution: TILE_LAYERS.satellite.attribution,
      maxZoom: 19,
    }).addTo(map);
    tileLayerRef.current = initialTiles;

    const bounds = L.latLngBounds([]);
    const polygonMap = new Map<string, L.Polygon>();
    const markerMap = new Map<string, L.Marker>();

    for (const zone of VENUE_ZONES) {
      zone.polygon.forEach((point) => bounds.extend(point));

      const isInitialActive = zone.id === VENUE_ZONES[0].id;
      const polygon = L.polygon(zone.polygon, {
        color: isInitialActive ? '#ffe135' : zone.color,
        weight: isInitialActive ? 3 : 2,
        fillColor: zone.color,
        fillOpacity: isInitialActive ? 0.34 : 0.16,
      }).addTo(map);

      polygon.on('click', () => {
        setActiveZoneId(zone.id);
      });
      polygon.on('mouseover', () => {
        polygon.setStyle({ fillOpacity: 0.32, weight: 3 });
      });
      polygon.on('mouseout', () => {
        const currentId = activeZoneIdRef.current;
        polygonMap.forEach((poly, id) => {
          const item = VENUE_ZONES.find((z) => z.id === id);
          if (!item) return;
          poly.setStyle({
            fillOpacity: id === currentId ? 0.34 : 0.16,
            weight: id === currentId ? 3 : 2,
          });
        });
      });

      const zoneSubtitle = zone.copy[lang].subtitle;
      const marker = L.marker(zone.center, {
        icon: createMarkerIcon(zone, zoneSubtitle, isInitialActive),
        zIndexOffset: isInitialActive ? 1000 : 100,
        title: `${zone.title} — ${zoneSubtitle}`,
        alt: `${zone.title} — ${zoneSubtitle}`,
      }).addTo(map);

      marker.on('click', () => {
        setActiveZoneId(zone.id);
      });

      polygonMap.set(zone.id, polygon);
      markerMap.set(zone.id, marker);
    }

    polygonsRef.current = polygonMap;
    markersRef.current = markerMap;
    allBoundsRef.current = bounds;
    prevZoneIdRef.current = VENUE_ZONES[0].id;

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 17 });
    }

    return () => {
      polygonMap.clear();
      markerMap.clear();
      tileLayerRef.current = null;
      allBoundsRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch Satellite / Street map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }
    const cfg = TILE_LAYERS[mapLayer];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    }).addTo(map);
  }, [mapLayer]);

  // Evidenzia poligono + marker attivo e aggiorna testi localizzati;
  // muove la camera solo quando cambia effettivamente activeZoneId (mai al solo cambio lingua).
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    polygonsRef.current.forEach((polygon, id) => {
      const zone = VENUE_ZONES.find((z) => z.id === id);
      if (!zone) return;
      const isActive = id === activeZoneId;
      polygon.setStyle({
        color: isActive ? '#ffe135' : zone.color,
        weight: isActive ? 3 : 2,
        fillOpacity: isActive ? 0.34 : 0.16,
      });
      if (isActive) {
        polygon.bringToFront();
      }
    });

    markersRef.current.forEach((marker, id) => {
      const zone = VENUE_ZONES.find((z) => z.id === id);
      if (!zone) return;
      const isActive = id === activeZoneId;
      const localizedSubtitle = zone.copy[lang].subtitle;
      marker.setIcon(createMarkerIcon(zone, localizedSubtitle, isActive));
      marker.setZIndexOffset(isActive ? 1000 : 100);
      const markerEl = marker.getElement();
      if (markerEl) {
        markerEl.setAttribute('title', `${zone.title} — ${localizedSubtitle}`);
        markerEl.setAttribute('aria-label', `${zone.title} ${localizedSubtitle}`);
      }
    });

    if (prevZoneIdRef.current !== null && prevZoneIdRef.current !== activeZoneId) {
      map.flyTo(activeZone.center, Math.max(map.getZoom(), 18), {
        duration: 0.45,
      });
    }
    prevZoneIdRef.current = activeZoneId;
  }, [activeZoneId, activeZone, lang]);

  const handleRecenter = () => {
    const map = mapRef.current;
    const bounds = allBoundsRef.current;
    if (map && bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 17 });
    }
  };

  return (
    <section id="venue-map" className="mt-14 scroll-mt-24" aria-labelledby="venue-map-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">
            {ui.eyebrow}
          </p>
          <h2
            id="venue-map-title"
            className="mt-2 font-display text-3xl font-extrabold text-slate-950 sm:text-5xl"
          >
            {ui.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-700 sm:text-base">
            {ui.subtitle}
          </p>
        </div>

        <a
          href="https://www.google.com/maps/search/?api=1&query=44.128300,12.073600"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-2xs transition hover:border-emerald-700 hover:text-emerald-900 sm:self-auto"
        >
          <MapPin className="h-4 w-4 text-emerald-800" />
          {ui.openGoogleMaps}
          <ExternalLink className="h-3.5 w-3.5 text-slate-600" />
        </a>
      </div>

      <div className="mt-7 grid items-stretch gap-5 lg:grid-cols-[1.45fr_0.85fr]">
        {/* Mappa Satellitare / Stradale Leaflet isolata per z-index */}
        <div className="relative isolate z-0 h-[420px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-lg sm:h-[500px] lg:h-[560px]">
          <div
            ref={mapContainerRef}
            className="h-full w-full"
            role="region"
            aria-label={ui.mapAriaLabel}
          />

          {/* Controlli flottanti: Switch Satellite/Mappa + Ricentra */}
          <div className="pointer-events-none absolute top-3 right-3 z-[400] flex flex-wrap items-center justify-end gap-2">
            <div className="pointer-events-auto inline-flex rounded-2xl border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setMapLayer('satellite')}
                aria-pressed={mapLayer === 'satellite'}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-xs font-bold transition cursor-pointer ${
                  mapLayer === 'satellite'
                    ? 'bg-slate-950 text-[#ffe135]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Satellite className="h-3.5 w-3.5" />
                {ui.layerSatellite}
              </button>
              <button
                type="button"
                onClick={() => setMapLayer('street')}
                aria-pressed={mapLayer === 'street'}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-xs font-bold transition cursor-pointer ${
                  mapLayer === 'street'
                    ? 'bg-slate-950 text-[#ffe135]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                {ui.layerStreet}
              </button>
            </div>

            <button
              type="button"
              onClick={handleRecenter}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white/95 px-3.5 py-2 font-display text-xs font-bold text-slate-950 shadow-lg backdrop-blur-sm transition hover:bg-[#ffe135] cursor-pointer"
              title={ui.recenterTitle}
            >
              <Crosshair className="h-3.5 w-3.5" />
              {ui.recenter}
            </button>
          </div>
        </div>

        {/* Pannello laterale dettagli zona + selettore interattivo */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
          <div className="space-y-4">
            {/* Card Zona Attiva */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{ backgroundColor: activeZone.color }}
                  >
                    <ZoneIcon kind={activeZone.kind} className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-800">
                      {activeZoneCopy.category}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-black tracking-tight text-slate-950">
                      {activeZone.title}
                    </h3>
                    <p className="text-xs font-semibold text-slate-700">{activeZoneCopy.subtitle}</p>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {activeZoneCopy.description}
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${activeZone.center[0]},${activeZone.center[1]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-emerald-800"
              >
                <MapPin className="h-3.5 w-3.5 text-[#ffe135]" />
                {ui.directionsCta}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Elenco Zone Cliccabili */}
            <div>
              <p className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-700">
                {ui.selectZoneLabel} ({VENUE_ZONES.length})
              </p>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {VENUE_ZONES.map((zone) => {
                  const isActive = zone.id === activeZoneId;
                  const zoneText = zone.copy[lang];
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setActiveZoneId(zone.id)}
                      aria-pressed={isActive}
                      className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                        isActive
                          ? 'border-slate-950 bg-[#ffe135] text-slate-950 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-100/80'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                          style={{ backgroundColor: zone.color }}
                        >
                          <ZoneIcon kind={zone.kind} className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-display text-xs font-extrabold tracking-tight">
                            {zone.title}
                          </span>
                          <span
                            className={`block truncate text-[11px] font-medium ${
                              isActive ? 'text-slate-900' : 'text-slate-600'
                            }`}
                          >
                            {zoneText.subtitle}
                          </span>
                        </span>
                      </span>

                      <span
                        className={`shrink-0 font-mono text-[10px] font-bold uppercase ${
                          isActive ? 'text-slate-950' : 'text-emerald-900'
                        }`}
                      >
                        {isActive ? ui.activeBadge : ui.viewBadge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Barra Indirizzo Venue */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs">
            <div className="min-w-0">
              <p className="font-display font-extrabold text-slate-950 truncate">
                {ui.stadiumName}
              </p>
              <p className="text-slate-700 truncate">Via IV Novembre 6, 47014 Meldola (FC)</p>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Stadio+Comunale+Tonino+Pantieri+Via+IV+Novembre+6+Meldola"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ui.openStadiumAria}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-900 hover:bg-[#ffe135] transition"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
