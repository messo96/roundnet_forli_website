import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Clock,
  Film,
  Image as ImageIcon,
  MapPin,
  Maximize2,
} from 'lucide-react';
import { LightboxModal } from '@/components/LightboxModal';
import { MediaThumbnail, ResolvedImage } from '@/components/ResolvedMedia';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAppStore } from '@/store/AppContext';
import { formatItalianDate, isUpcomingEvent } from '@/utils/formatters';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { lang, t } = useLanguage();
  const { events } = useAppStore();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const event = events.find((e) => e.id === id);
  const localized = event && lang !== 'it' ? event.translations?.[lang] : undefined;
  const displayTitle = localized?.title || event?.title || '';
  const displayDesc = localized?.description || event?.description || '';

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          <h1 className="font-display text-3xl font-extrabold text-slate-950">
            Evento non trovato
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            Questo evento potrebbe essere stato rimosso o il link non è più valido.
          </p>
          <Link
            to="/eventi"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#ffe135] px-5 py-3 font-display text-sm font-bold text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Torna al calendario eventi
          </Link>
        </div>
      </div>
    );
  }

  const upcoming = isUpcomingEvent(event.date);
  const photoCount = event.media.filter((m) => m.type === 'image').length;
  const videoCount = event.media.filter((m) => m.type === 'video').length;
  const lightboxItems = event.media.map((m) => ({
    ...m,
    eventId: event.id,
    eventTitle: event.title,
    resolvedCategory: event.category,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        to="/eventi"
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 shadow-xs hover:border-emerald-500 hover:text-emerald-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Tutti gli eventi
      </Link>

      {/* Event Hero Summary Card */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-emerald-50/40 to-sky-50/40 p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 md:items-start">
          {/* High-Res Event Logo */}
          <div className="shrink-0">
            <div className="h-32 w-32 sm:h-40 sm:w-40 overflow-hidden rounded-3xl border-4 border-white bg-black p-1 shadow-xl ring-1 ring-slate-200">
              <ResolvedImage
                src={event.logoUrl}
                alt={`Logo ad alta risoluzione di ${event.title}`}
                className="h-full w-full rounded-2xl object-cover"
                loading="eager"
              />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider ${
                  upcoming
                    ? 'bg-[#ffe135] text-slate-950'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    upcoming ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                {upcoming ? t('events.upcomingBadge') : t('events.pastBadge')}
              </span>

              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-slate-700">
                {event.category === 'tornei' ? t('events.tournaments') : t('events.trainings')}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-950">
              {displayTitle}
            </h1>

            <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-slate-600">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-800" />
                {formatItalianDate(event.date)}
              </span>
              {event.time && (
                <span className="inline-flex items-center gap-2 font-mono">
                  <Clock className="h-4 w-4 text-emerald-800" />
                  {event.time}
                </span>
              )}
              {event.location && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-800" />
                  {event.location}
                </span>
              )}
            </div>

            <div className="mt-6 border-t border-slate-200/80 pt-6 space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {displayDesc}
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Event Media Gallery */}
      <section className="mt-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-emerald-900">
              <Camera className="h-3.5 w-3.5" />
              Galleria Media Evento
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Foto &amp; Video ({event.media.length})
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 border border-slate-200">
              <ImageIcon className="h-3.5 w-3.5 text-slate-700" />
              {photoCount} foto
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 border border-emerald-200 text-emerald-800">
              <Film className="h-3.5 w-3.5 text-emerald-800" />
              {videoCount} video
            </span>
          </div>
        </div>

        {event.media.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {event.media.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition-all hover:-translate-y-1 hover:border-emerald-400 hover:shadow-lg cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <MediaThumbnail
                    item={item}
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </div>
                {item.caption && (
                  <div className="p-4">
                    <p className="text-sm font-medium text-slate-700 line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-700">
            Nessun file foto o video caricato per questo evento. Puoi aggiungerli dal pannello Admin!
          </div>
        )}
      </section>

      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
