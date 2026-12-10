import { ArrowUpRight, Instagram } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/roundnet_forli/';

const INSTAGRAM_PHOTOS = [
  {
    src: '/images/home/dsc05484.webp',
    alt: 'Giocatori Roundnet riuniti in campo',
  },
  {
    src: '/images/home/dsc05592.webp',
    alt: 'Allenamento Roundnet sotto un cielo sereno',
  },
  {
    src: '/images/home/dsc05677.webp',
    alt: 'Giocatori che si preparano a uno scambio',
  },
  {
    src: '/images/home/dsc05730.webp',
    alt: 'Momento di gioco Roundnet durante una partita',
  },
];

export function InstagramFeedGrid() {
  const { t } = useLanguage();

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {INSTAGRAM_PHOTOS.map((photo) => (
          <a
            key={photo.src}
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs"
            aria-label={`${t('home.openProfile')} @roundnet_forli`}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-sm">
              <Instagram className="h-3.5 w-3.5 text-emerald-800" />
              @roundnet_forli
            </span>
          </a>
        ))}
      </div>

      <a
        href={INSTAGRAM_PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-emerald-900/10 bg-[#ffe135] px-5 py-4 text-slate-950 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#facc15] hover:shadow-md"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 text-white">
            <Instagram className="h-5 w-5" />
          </span>
          <span>
            <span className="block font-display text-sm font-extrabold">
              {t('home.followIg')}
            </span>
            <span className="mt-0.5 block text-xs font-medium text-slate-800">
              @roundnet_forli
            </span>
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold">
          {t('home.openProfile')}
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </a>
    </div>
  );
}
