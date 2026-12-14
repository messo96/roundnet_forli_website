import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Film, Images, Maximize2 } from 'lucide-react';
import { LightboxModal } from '@/components/LightboxModal';
import { PhotoCollectionStackCard } from '@/components/PhotoCollectionStackCard';
import { MediaThumbnail } from '@/components/ResolvedMedia';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAppStore } from '@/store/AppContext';
import { GalleryFilter, MediaItem } from '@/types';

const FILTERS: { id: GalleryFilter; label: string }[] = [
  { id: 'tutti', label: 'Tutti' },
  { id: 'tornei', label: 'Tornei' },
  { id: 'allenamenti', label: 'Allenamenti' },
  { id: 'video', label: 'Video' },
];

export function GalleryPage() {
  const { t } = useLanguage();
  const { galleryItems, events, collections } = useAppStore();
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('tutti');
  const [selectedEventId, setSelectedEventId] = useState<string>('all');
  const [lightboxData, setLightboxData] = useState<{
    items: MediaItem[];
    index: number;
  } | null>(null);

  const visibleCollections = useMemo(
    () => collections.filter((c) => c.photos.length > 0),
    [collections],
  );

  const counts = useMemo(() => {
    return {
      tutti: galleryItems.length,
      tornei: galleryItems.filter((item) => item.resolvedCategory === 'tornei').length,
      allenamenti: galleryItems.filter((item) => item.resolvedCategory === 'allenamenti').length,
      video: galleryItems.filter((item) => item.type === 'video').length,
    };
  }, [galleryItems]);

  const filteredItems = useMemo(() => {
    return galleryItems.filter((item) => {
      if (selectedEventId !== 'all' && item.eventId !== selectedEventId) {
        return false;
      }
      if (activeFilter === 'tutti') return true;
      if (activeFilter === 'video') return item.type === 'video';
      return item.resolvedCategory === activeFilter;
    });
  }, [galleryItems, activeFilter, selectedEventId]);

  const eventsWithMedia = useMemo(
    () => events.filter((ev) => ev.media.length > 0),
    [events],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-emerald-900 border border-emerald-200">
          <Camera className="h-3.5 w-3.5" />
          {t('gallery.badge')}
        </span>
        <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
          {t('gallery.title')}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          {t('gallery.subtitle')}
        </p>
      </div>

      {/* Sezione Collezioni Foto (copertine a pila stile macOS) */}
      {visibleCollections.length > 0 && (
        <section
          aria-labelledby="gallery-collections-heading"
          className="mt-10 rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-emerald-900">
                <Images className="h-3.5 w-3.5" />
                <span>{t('gallery.collectionsTitle')}</span>
              </div>
              <h2
                id="gallery-collections-heading"
                className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950"
              >
                {t('gallery.collectionsTitle')}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-700">
                {t('gallery.collectionsSub')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {visibleCollections.map((col) => (
              <PhotoCollectionStackCard
                key={col.id}
                collection={col}
                onOpen={(c) => setLightboxData({ items: c.photos, index: 0 })}
              />
            ))}
          </div>
        </section>
      )}

      {visibleCollections.length > 0 && (
        <h2 className="mt-12 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
          {t('gallery.mediaStreamTitle')}
        </h2>
      )}

      {/* Category & Event Filter Bar */}
      <div className={`${visibleCollections.length > 0 ? 'mt-4' : 'mt-8'} flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 sm:p-4 shadow-xs`}>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => {
            const active = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  setActiveFilter(filter.id);
                  setLightboxData(null);
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#ffe135] text-slate-950 shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                {filter.id === 'video' && <Film className="h-3.5 w-3.5" />}
                <span>{filter.label}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                    active ? 'bg-slate-950/10 text-slate-950' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {counts[filter.id]}
                </span>
              </button>
            );
          })}
        </div>

        {eventsWithMedia.length > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="gallery-event-filter"
              className="text-xs font-semibold text-slate-700 shrink-0"
            >
              Evento:
            </label>
            <select
              id="gallery-event-filter"
              value={selectedEventId}
              onChange={(e) => {
                setSelectedEventId(e.target.value);
                setLightboxData(null);
              }}
              className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Tutti gli eventi &amp; album</option>
              {eventsWithMedia.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Responsive Masonry Grid — solo file multimediali + pulsante vai all'origine */}
      {filteredItems.length > 0 ? (
        <div className="mt-8 columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filteredItems.map((item, idx) => {
            const originPath =
              item.sourceType === 'event' && item.eventId
                ? `/eventi/${item.eventId}`
                : '/newsletter';
            const originLabel =
              item.sourceType === 'event'
                ? item.eventTitle || 'Evento'
                : 'Newsletter';

            return (
              <div
                key={item.id}
                onClick={() => setLightboxData({ items: filteredItems, index: idx })}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxData({ items: filteredItems, index: idx });
                  }
                }}
                className="group relative block w-full break-inside-avoid overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400 hover:shadow-xl cursor-pointer shadow-xs"
              >
                <MediaThumbnail
                  item={item}
                  className="w-full"
                  imgClassName="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Pulsante espandi lightbox */}
                <span className="pointer-events-none absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="h-4 w-4" />
                </span>

                {/* Pulsante reindirizzamento dove è stato caricato */}
                <div className="absolute bottom-3 left-3 right-3 flex justify-start">
                  <Link
                    to={originPath}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-md backdrop-blur-sm hover:bg-[#ffe135] transition-colors"
                  >
                    <span className="truncate">{originLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-700">
          Nessun elemento multimediale trovato con i filtri selezionati.
        </div>
      )}

      <LightboxModal
        items={lightboxData?.items ?? []}
        activeIndex={lightboxData?.index ?? null}
        onClose={() => setLightboxData(null)}
        onChangeIndex={(index) =>
          setLightboxData((prev) => (prev ? { ...prev, index } : null))
        }
      />
    </div>
  );
}
