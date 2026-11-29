import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

export interface ClubLocation {
  id: string;
  city: string;
  region: string;
  name: string;
  handle: string;
  instagramUrl: string;
  /** Posizione percentuale sull'SVG Italy_map_with_provinces (1200x1500) */
  leftPct: number;
  topPct: number;
  /** Posizione dell'etichetta rispetto al pin per evitare sovrapposizioni */
  labelPosition?: 'left' | 'right' | 'top';
  /** Logo reale (opzionale); se assente viene renderizzato un logo SVG fittizio */
  logoUrl?: string;
  logoDarkBg?: boolean;
  accent: string;
  initials: string;
}

const CLUBS: ClubLocation[] = [
  {
    id: 'forli',
    city: 'Forlì',
    region: 'Emilia-Romagna',
    name: 'Roundnet Forlì',
    handle: '@roundnet_forli',
    instagramUrl: 'https://www.instagram.com/roundnet_forli/',
    leftPct: 41.4,
    topPct: 28.8,
    labelPosition: 'top',
    logoUrl: './logo-roundnet-forli.jpg',
    logoDarkBg: true,
    accent: '#ffe135',
    initials: 'RF',
  },
  {
    id: 'milano',
    city: 'Milano',
    region: 'Lombardia',
    name: 'Roundnet Milano',
    handle: '@roundnet.milano',
    instagramUrl: 'https://www.instagram.com/roundnet.milano/',
    leftPct: 25.5,
    topPct: 18.5,
    labelPosition: 'left',
    logoUrl: './images/clubs/milano.jpg',
    accent: '#0284c7',
    initials: 'RM',
  },
  {
    id: 'padova',
    city: 'Padova',
    region: 'Veneto',
    name: 'Revolution Roundnet Padova',
    handle: '@revolution_roundnet_padova',
    instagramUrl: 'https://www.instagram.com/revolution_roundnet_padova/',
    leftPct: 41.0,
    topPct: 18.0,
    labelPosition: 'right',
    logoUrl: './images/clubs/padova.png',
    accent: '#059669',
    initials: 'RP',
  },
  {
    id: 'bologna',
    city: 'Bologna',
    region: 'Emilia-Romagna',
    name: 'Roundnet Club Bologna',
    handle: '@roundnet_bologna',
    instagramUrl: 'https://www.instagram.com/roundnet_bologna/',
    leftPct: 35.8,
    topPct: 26.8,
    labelPosition: 'left',
    logoUrl: './images/clubs/bologna.png',
    accent: '#e11d48',
    initials: 'RB',
  },
  {
    id: 'rimini',
    city: 'Rimini',
    region: 'Emilia-Romagna',
    name: 'Romagna Roundnet',
    handle: '@romagna_roundnet',
    instagramUrl: 'https://www.instagram.com/romagna_roundnet/',
    leftPct: 45.8,
    topPct: 31.6,
    labelPosition: 'right',
    logoUrl: './images/clubs/rimini.jpg',
    accent: '#facc15',
    initials: 'RR',
  },
  {
    id: 'roma',
    city: 'Roma',
    region: 'Lazio',
    name: 'Roma Roundnet',
    handle: '@roma.roundnet.1927',
    instagramUrl: 'https://www.instagram.com/roma.roundnet.1927/',
    leftPct: 45.5,
    topPct: 51.5,
    labelPosition: 'right',
    logoUrl: './images/clubs/roma.jpg',
    accent: '#7c3aed',
    initials: 'RR',
  },
  {
    id: 'vicenza',
    city: 'Vicenza',
    region: 'Veneto',
    name: 'BSC Roundnet Vicenza',
    handle: '@buma.smash',
    instagramUrl: 'https://www.instagram.com/buma.smash/',
    leftPct: 37.2,
    topPct: 16.5,
    labelPosition: 'left',
    logoUrl: './images/clubs/vicenza.png',
    accent: '#ef4444',
    initials: 'BSC',
  },
  {
    id: 'torino',
    city: 'Torino',
    region: 'Piemonte',
    name: 'Roundnet Torino',
    handle: '@roundnettorino',
    instagramUrl: 'https://www.instagram.com/roundnettorino/',
    leftPct: 14.5,
    topPct: 21.0,
    labelPosition: 'left',
    logoUrl: './images/clubs/torino.png',
    accent: '#991b1b',
    initials: 'RT',
  },
  {
    id: 'bolzano',
    city: 'Bolzano',
    region: 'Trentino-Alto Adige',
    name: 'Roundnet BZ',
    handle: '@roundnet_bz',
    instagramUrl: 'https://www.instagram.com/roundnet_bz/',
    leftPct: 37.5,
    topPct: 7.5,
    labelPosition: 'right',
    logoUrl: './images/clubs/bolzano.jpg',
    accent: '#dc2626',
    initials: 'BZ',
  },
  {
    id: 'roseto',
    city: 'Roseto',
    region: 'Abruzzo',
    name: 'Roseto Roundnet',
    handle: '@roseto.roundnet',
    instagramUrl: 'https://www.instagram.com/roseto.roundnet/',
    leftPct: 55.2,
    topPct: 45.8,
    labelPosition: 'right',
    logoUrl: './images/clubs/roseto.jpg',
    accent: '#eab308',
    initials: 'RS',
  },
];

function ClubLogo({ club }: { club: ClubLocation }) {
  if (club.logoUrl) {
    return (
      <div
        className={`h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-300 p-0.5 shadow-sm ${
          club.logoDarkBg ? 'bg-black' : 'bg-white'
        }`}
      >
        <img
          src={club.logoUrl}
          alt={club.name}
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  return (
    <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl border border-slate-300 bg-slate-900 shadow-sm relative overflow-hidden">
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full opacity-35">
        <circle cx="20" cy="20" r="14" fill="none" stroke={club.accent} strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="20" cy="20" r="7" fill="none" stroke={club.accent} strokeWidth="1.2" />
      </svg>
      <span
        className="relative font-display text-[11px] font-extrabold tracking-tight"
        style={{ color: club.accent === '#ffe135' ? '#ffe135' : '#ffffff' }}
      >
        {club.initials}
      </span>
    </div>
  );
}

export function ItalyClubsMap() {
  const [activeId, setActiveId] = useState<string>('forli');
  const { t } = useLanguage();
  const activeClub = CLUBS.find((c) => c.id === activeId) ?? CLUBS[0];

  return (
    <div className="relative rounded-3xl border border-white/35 bg-white/75 p-4 sm:p-5 backdrop-blur-md shadow-2xl text-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <img
            src="./images/logo-roundnet-italia.png"
            alt="Roundnet Italia"
            className="h-6 w-6 object-contain"
          />
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-800">
            {t('map.title')}
          </span>
        </div>
        <span className="font-mono text-[9px] text-slate-600">
          {t('map.hint')}
        </span>
      </div>

      {/* Mappa SVG ufficiale con province/regioni + pin interattivi */}
      <div className="relative mx-auto w-full max-w-[355px]">
        <img
          src="./images/italy-map.svg"
          alt="Cartina dell'Italia con regioni e province"
          className="w-full h-auto select-none opacity-85 pointer-events-none"
          draggable={false}
        />

        {/* Pin interattivi sovrapposti */}
        {CLUBS.map((club) => {
          const isActive = activeId === club.id;
          const pos = club.labelPosition ?? 'right';
          const labelPosClasses =
            pos === 'left'
              ? 'right-full mr-1.5 top-1/2 -translate-y-1/2'
              : pos === 'top'
                ? 'bottom-full mb-1.5 left-1/2 -translate-x-1/2'
                : 'left-full ml-1.5 top-1/2 -translate-y-1/2';

          return (
            <a
              key={club.id}
              href={club.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setActiveId(club.id)}
              onFocus={() => setActiveId(club.id)}
              onClick={() => setActiveId(club.id)}
              aria-label={`${club.name} (${club.city}) — Apri Instagram`}
              style={{
                left: `${club.leftPct}%`,
                top: `${club.topPct}%`,
              }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 inline-flex min-h-[24px] min-w-[24px] items-center justify-center cursor-pointer outline-none ${
                isActive ? 'z-20' : 'z-10'
              }`}
            >
              {/* Alone pulsante sul club attivo (pointer-events-none per non bloccare i pin vicini) */}
              {isActive && (
                <span
                  className="pointer-events-none absolute inset-0 -m-1 rounded-full animate-ping opacity-45"
                  style={{ backgroundColor: club.accent }}
                />
              )}

              {/* Punto pin (Forlì resta sempre giallo come sede principale) */}
              <span
                className={`relative block rounded-full border-2 border-slate-900 shadow-md transition-transform duration-200 ${
                  isActive
                    ? 'h-4 w-4 scale-110'
                    : club.id === 'forli'
                      ? 'h-3.5 w-3.5 group-hover:scale-125'
                      : 'h-3 w-3 group-hover:scale-125'
                }`}
                style={{
                  backgroundColor:
                    club.id === 'forli'
                      ? '#ffe135'
                      : isActive
                        ? club.accent
                        : '#ffffff',
                }}
              />

              {/* Etichetta città (cliccabile e hoverabile) */}
              <span
                className={`absolute whitespace-nowrap rounded-md px-1.5 py-0.5 font-sans text-[10px] font-extrabold shadow-xs transition-all cursor-pointer ${labelPosClasses} ${
                  isActive
                    ? 'bg-slate-950 text-white scale-105'
                    : 'bg-white/95 text-slate-800'
                }`}
              >
                {club.city}
              </span>
            </a>
          );
        })}
      </div>

      {/* Card anteprima del club attivo (logo + link IG) */}
      <a
        href={activeClub.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 flex items-center justify-between gap-2.5 rounded-2xl border border-slate-300/80 bg-white/90 p-2.5 shadow-sm hover:bg-white transition-all group"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ClubLogo club={activeClub} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-display text-xs sm:text-sm font-extrabold text-slate-950 truncate">
                {activeClub.name}
              </p>
              {activeClub.id === 'forli' && (
                <span className="rounded-full bg-[#ffe135] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-slate-950">
                  Home
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-600 truncate">
              {activeClub.region} · <span className="font-mono">{activeClub.handle}</span>
            </p>
          </div>
        </div>
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-[#ffe135] group-hover:text-slate-950 transition-colors">
          <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </a>

      {/* Nota community in crescita */}
      <div className="mt-2.5 flex items-center justify-center gap-2 rounded-xl bg-emerald-50/90 border border-emerald-200/80 px-3 py-1.5 text-center">
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-mono text-[10px] font-bold text-emerald-800">
          {t('map.growing')}
        </span>
      </div>
    </div>
  );
}
