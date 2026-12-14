import { KeyboardEvent, useEffect, useState } from 'react';
import { Check, Film, Images, Pencil, Play, X } from 'lucide-react';
import { ResolvedImage } from '@/components/ResolvedMedia';
import { useLanguage } from '@/i18n/LanguageContext';
import { PhotoCollection } from '@/types';

interface PhotoCollectionStackCardProps {
  collection: PhotoCollection;
  onOpen?: (collection: PhotoCollection) => void;
  editableTitle?: boolean;
  onRename?: (newTitle: string) => Promise<void> | void;
}

/**
 * Trasformazioni per i livelli sottostanti della pila in stile macOS
 * (quando selezioni più foto/video nel Finder / Desktop Stacks).
 * Indice 0 = elemento in cima; indici 1..4 = elementi impilati sotto che si aprono a ventaglio all'hover.
 */
const STACK_LAYER_CLASSES: string[] = [
  // Layer 0 (in cima)
  'z-30 rotate-0 translate-x-0 translate-y-0 shadow-xl shadow-slate-900/18 group-hover/stack:scale-[1.02] group-hover/stack:-translate-y-1',
  // Layer 1 (subito sotto, inclinata a destra)
  'z-20 rotate-[4.5deg] translate-x-2 -translate-y-1 shadow-lg shadow-slate-900/14 group-hover/stack:rotate-[8.5deg] group-hover/stack:translate-x-4 group-hover/stack:-translate-y-2',
  // Layer 2 (inclinata a sinistra)
  'z-10 -rotate-[5.5deg] -translate-x-2.5 translate-y-1 shadow-md shadow-slate-900/12 group-hover/stack:-rotate-[10deg] group-hover/stack:-translate-x-4.5 group-hover/stack:translate-y-1.5',
  // Layer 3 (angolo opposto in basso a destra)
  'z-[5] rotate-[8deg] translate-x-3 translate-y-2 shadow-md shadow-slate-900/10 group-hover/stack:rotate-[13deg] group-hover/stack:translate-x-5.5 group-hover/stack:translate-y-3',
  // Layer 4 (fondo pila in alto a sinistra)
  'z-[1] -rotate-[8.5deg] -translate-x-3 -translate-y-2 shadow-sm shadow-slate-900/10 group-hover/stack:-rotate-[14deg] group-hover/stack:-translate-x-5.5 group-hover/stack:-translate-y-3',
];

export function PhotoCollectionStackCard({
  collection,
  onOpen,
  editableTitle = false,
  onRename,
}: PhotoCollectionStackCardProps) {
  const { t } = useLanguage();
  const [isRenaming, setIsRenaming] = useState(false);
  const [draftTitle, setDraftTitle] = useState(collection.title);
  const [isSavingRename, setIsSavingRename] = useState(false);

  useEffect(() => {
    setDraftTitle(collection.title);
  }, [collection.title]);

  const previewLayers = collection.photos.slice(0, 5);
  const totalItems = collection.photos.length;
  const videoCount = collection.photos.filter((m) => m.type === 'video').length;
  const photoCount = totalItems - videoCount;

  const countLabel =
    photoCount > 0 && videoCount > 0
      ? `${photoCount} ${t('gallery.photosCount')} · ${videoCount} ${t('gallery.videosCount')}`
      : videoCount > 0
        ? `${videoCount} ${t('gallery.videosCount')}`
        : `${photoCount} ${t('gallery.photosCount')}`;

  const commitRename = async () => {
    const trimmed = draftTitle.trim();
    if (!trimmed || trimmed === collection.title) {
      setDraftTitle(collection.title);
      setIsRenaming(false);
      return;
    }
    if (!onRename) {
      setIsRenaming(false);
      return;
    }
    setIsSavingRename(true);
    try {
      await onRename(trimmed);
      setIsRenaming(false);
    } finally {
      setIsSavingRename(false);
    }
  };

  const handleRenameKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void commitRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setDraftTitle(collection.title);
      setIsRenaming(false);
    }
  };

  return (
    <div className="group/stack flex flex-col items-center">
      {/* Pila di foto e video stile selezione multipla macOS */}
      <button
        type="button"
        onClick={() => onOpen?.(collection)}
        disabled={totalItems === 0 || !onOpen}
        aria-label={`${collection.title} — ${countLabel}`}
        className="relative w-full max-w-[340px] px-5 pt-5 pb-4 focus:outline-none focus-visible:ring-3 focus-visible:ring-emerald-700 rounded-3xl cursor-pointer disabled:cursor-default"
      >
        <div className="relative aspect-[4/3] w-full">
          {previewLayers.length > 0 ? (
            // Renderizza dal fondo (indice più alto) verso l'elemento in cima (indice 0)
            [...previewLayers].reverse().map((media, reversedIdx) => {
              const stackIndex = previewLayers.length - 1 - reversedIdx;
              const layerTransform =
                STACK_LAYER_CLASSES[stackIndex] ?? STACK_LAYER_CLASSES[STACK_LAYER_CLASSES.length - 1];
              const isTop = stackIndex === 0;
              const isVideo = media.type === 'video';

              return (
                <div
                  key={`${media.id}-${stackIndex}`}
                  className={`absolute inset-0 overflow-hidden rounded-2xl border-[4px] sm:border-[5px] border-white bg-slate-200 ring-1 ring-slate-900/10 transition-all duration-300 ease-out motion-reduce:transition-none motion-reduce:transform-none ${layerTransform}`}
                >
                  {isVideo ? (
                    media.posterUrl ? (
                      <ResolvedImage
                        src={media.posterUrl}
                        alt={isTop ? (media.caption || collection.title) : ''}
                        className="h-full w-full object-cover select-none"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white p-3">
                        <Film className="h-8 w-8 text-[#ffe135] mb-1" />
                        {isTop && (
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/85 truncate max-w-full">
                            {media.caption || 'Video'}
                          </span>
                        )}
                      </div>
                    )
                  ) : (
                    <ResolvedImage
                      src={media.url}
                      alt={isTop ? (media.caption || collection.title) : ''}
                      className="h-full w-full object-cover select-none"
                    />
                  )}

                  {isVideo && isTop && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffe135] text-slate-950 shadow-lg">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </span>
                  )}

                  {!isTop && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-slate-950/8"
                    />
                  )}
                </div>
              );
            })
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-100 text-slate-600">
              <Images className="h-8 w-8 mb-1.5 text-slate-500" />
              <span className="text-xs font-semibold">Nessun media</span>
            </div>
          )}

          {/* Badge contatore foto/video stile pillola macOS */}
          {totalItems > 0 && (
            <span className="pointer-events-none absolute -bottom-2 right-2 z-40 inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-3 py-1 font-mono text-xs font-bold text-white shadow-lg ring-2 ring-white">
              {videoCount > 0 && photoCount === 0 ? (
                <Film className="h-3.5 w-3.5 text-[#ffe135]" />
              ) : (
                <Images className="h-3.5 w-3.5 text-[#ffe135]" />
              )}
              <span>{countLabel}</span>
            </span>
          )}
        </div>
      </button>

      {/* Etichetta copertina collezione stile macOS Finder (rinominabile in Admin) */}
      <div className="mt-1.5 w-full max-w-[320px] px-2 text-center">
        {editableTitle && isRenaming ? (
          <div className="inline-flex w-full items-center gap-1.5 rounded-xl border-2 border-emerald-700 bg-white px-2.5 py-1 shadow-sm">
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onKeyDown={handleRenameKeyDown}
              disabled={isSavingRename}
              autoFocus
              aria-label="Rinomina copertina collezione"
              className="min-w-0 flex-1 bg-transparent text-center font-display text-sm font-extrabold text-slate-950 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void commitRename()}
              disabled={isSavingRename}
              title="Salva nome copertina"
              aria-label="Salva nome copertina"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftTitle(collection.title);
                setIsRenaming(false);
              }}
              disabled={isSavingRename}
              title="Annulla"
              aria-label="Annulla rinomina"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="inline-flex max-w-full items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (editableTitle) {
                  setIsRenaming(true);
                } else {
                  onOpen?.(collection);
                }
              }}
              className="inline-flex max-w-full items-center gap-1.5 rounded-xl px-3 py-1 font-display text-base font-extrabold tracking-tight text-slate-950 transition-colors group-hover/stack:bg-[#ffe135] cursor-pointer"
            >
              <span className="truncate">{collection.title}</span>
              {editableTitle && (
                <Pencil
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-slate-600"
                />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
