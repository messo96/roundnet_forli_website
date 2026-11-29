import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { MediaPlayer } from '@/components/ResolvedMedia';
import { GalleryDisplayItem, MediaItem } from '@/types';

type LightboxEntry = MediaItem & {
  eventId?: string;
  eventTitle?: string;
  resolvedCategory?: GalleryDisplayItem['resolvedCategory'];
};

interface LightboxModalProps {
  items: LightboxEntry[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null || !current) return null;

  const goPrev = () => onChangeIndex((activeIndex - 1 + items.length) % items.length);
  const goNext = () => onChangeIndex((activeIndex + 1) % items.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visualizzatore media a schermo intero"
      className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md animate-pop-in"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-4 py-3 sm:px-6 border-b border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center rounded-full bg-[#ffe600] px-2.5 py-0.5 font-mono text-xs font-bold text-zinc-950">
            {activeIndex + 1} / {items.length}
          </span>
          {current.eventTitle && (
            <span className="truncate text-sm font-medium text-zinc-200">
              {current.eventTitle}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi visualizzatore"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-zinc-100 border border-white/15 hover:bg-[#ffe600] hover:text-zinc-950 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Media Viewport */}
      <div
        className="relative flex-1 flex items-center justify-center p-3 sm:p-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Media precedente"
            className="absolute left-2 sm:left-6 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900/90 text-white border border-white/15 hover:bg-[#ffe600] hover:text-zinc-950 transition-all cursor-pointer shadow-lg"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <div className="w-full max-w-5xl max-h-[75vh] flex items-center justify-center">
          {current.type === 'image' ? (
            <MediaPlayer
              item={current}
              className="max-h-[73vh] max-w-full w-auto rounded-2xl object-contain shadow-2xl border border-white/10"
            />
          ) : (
            <div className="w-full max-w-4xl rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-black">
              <MediaPlayer
                key={current.id}
                item={current}
                autoPlay={false}
                className="max-h-[72vh] rounded-2xl"
              />
            </div>
          )}
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Media successivo"
            className="absolute right-2 sm:right-6 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900/90 text-white border border-white/15 hover:bg-[#ffe600] hover:text-zinc-950 transition-all cursor-pointer shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Caption Footer */}
      <div
        className="px-4 py-4 sm:px-6 border-t border-white/10 bg-zinc-950/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto max-w-4xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-medium text-white">
              {current.caption || 'Momento Roundnet Forlì'}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="uppercase font-mono tracking-wider text-[#ffe600]">
                {current.type === 'video' ? 'Video' : 'Foto'}
              </span>
              {current.resolvedCategory && (
                <>
                  <span>•</span>
                  <span className="capitalize">{current.resolvedCategory}</span>
                </>
              )}
            </div>
          </div>

          {current.eventId && (
            <Link
              to={`/eventi/${current.eventId}`}
              onClick={onClose}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-[#ffe600] border border-[#ffe600]/30 hover:bg-[#ffe600] hover:text-zinc-950 transition-colors"
            >
              <Calendar className="h-3.5 w-3.5" />
              Vai all&apos;evento
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
