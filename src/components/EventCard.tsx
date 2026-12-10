import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Film, Image as ImageIcon, MapPin } from 'lucide-react';
import { ResolvedImage } from '@/components/ResolvedMedia';
import { useLanguage } from '@/i18n/LanguageContext';
import { EventItem } from '@/types';
import { formatItalianDate, formatShortItalianDate, isUpcomingEvent } from '@/utils/formatters';

interface EventCardProps {
  event: EventItem;
  coverMediaOverride?: string;
  coverAltOverride?: string;
}

export function EventCard({
  event,
  coverMediaOverride,
  coverAltOverride,
}: EventCardProps) {
  const { lang, t } = useLanguage();
  const localized = lang !== 'it' ? event.translations?.[lang] : undefined;
  const displayTitle = localized?.title || event.title;
  const displayDesc = localized?.description || event.description;

  const upcoming = isUpcomingEvent(event.date);
  const { day, month } = formatShortItalianDate(event.date);
  const coverMedia =
    coverMediaOverride ??
    event.media.find((m) => m.type === 'image')?.url ??
    event.media.find((m) => m.posterUrl)?.posterUrl ??
    event.logoUrl;

  const photoCount = event.media.filter((m) => m.type === 'image').length;
  const videoCount = event.media.filter((m) => m.type === 'video').length;

  return (
    <Link
      to={`/eventi/${event.id}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-950/5"
    >
      {/* Top Visual Cover */}
      <div className="relative h-52 w-full bg-slate-100">
        <div className="absolute inset-0 overflow-hidden">
          <ResolvedImage
            src={coverMedia}
            alt={coverAltOverride ?? event.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-black/25" />
        </div>

        {/* Status & Category Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider shadow-sm ${
              upcoming
                ? 'bg-[#ffe135] text-slate-950'
                : 'bg-white/95 text-slate-700 border border-slate-200 backdrop-blur-md'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                upcoming ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'
              }`}
            />
            {upcoming ? t('events.upcomingBadge') : t('events.pastBadge')}
          </span>

          <span className="rounded-full bg-white/95 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-800 shadow-sm backdrop-blur-md">
            {event.category === 'tornei' ? t('events.tournaments') : t('events.trainings')}
          </span>
        </div>

        {/* Event Logo Emblem + Date Tile */}
        <div className="absolute -bottom-6 left-5 z-10 flex items-end gap-3">
          <div className="h-16 w-16 overflow-hidden rounded-2xl border-4 border-white bg-black shadow-lg ring-1 ring-slate-200">
            <ResolvedImage
              src={event.logoUrl}
              alt={`Logo ${event.title}`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mb-1 flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 border border-slate-200 shadow-md">
            <span className="font-display text-sm font-extrabold text-emerald-800">{day}</span>
            <span className="font-mono text-[11px] font-bold text-slate-700">{month}</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-5 pt-9 pb-5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
          <Calendar className="h-3.5 w-3.5 text-emerald-800" />
          <span>{formatItalianDate(event.date)}</span>
          {event.time && (
            <>
              <span>•</span>
              <span className="font-mono">{event.time}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-display text-xl font-bold leading-snug text-slate-950 group-hover:text-emerald-900 transition-colors">
          {displayTitle}
        </h3>

        {event.location && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-700">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-600" />
            <span className="truncate">{event.location}</span>
          </p>
        )}

        <p className="mt-3 line-clamp-2 text-sm text-slate-600 leading-relaxed flex-1">
          {displayDesc}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <div className="flex items-center gap-3 text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1">
              <ImageIcon className="h-3.5 w-3.5 text-slate-600" />
              {photoCount} foto
            </span>
            {videoCount > 0 && (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-900">
                <Film className="h-3.5 w-3.5" />
                {videoCount} video
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-900 group-hover:text-emerald-900 transition-colors">
            Dettagli
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
