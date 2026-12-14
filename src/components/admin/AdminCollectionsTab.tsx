import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  Film,
  Home,
  Images,
  Link as LinkIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { LightboxModal } from '@/components/LightboxModal';
import { PhotoCollectionStackCard } from '@/components/PhotoCollectionStackCard';
import { MediaThumbnail } from '@/components/ResolvedMedia';
import { useAppStore } from '@/store/AppContext';
import { MediaItem, MediaType, PhotoCollection } from '@/types';
import { createId, extractYouTubePoster } from '@/utils/formatters';
import { processCollectionPhoto, processCollectionVideo } from '@/utils/mediaStorage';

interface CollectionFormState {
  title: string;
  showOnHome: boolean;
  photos: MediaItem[];
}

function createEmptyForm(): CollectionFormState {
  return {
    title: '',
    showOnHome: false,
    photos: [],
  };
}

export function AdminCollectionsTab() {
  const { collections, createCollection, updateCollection, deleteCollection } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CollectionFormState>(createEmptyForm);
  const [urlInput, setUrlInput] = useState('');
  const [urlType, setUrlType] = useState<MediaType>('image');
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState<{ uploaded: number; total: number } | null>(null);
  const [togglingHomeId, setTogglingHomeId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PhotoCollection | null>(null);
  const [previewLightbox, setPreviewLightbox] = useState<{
    items: MediaItem[];
    index: number;
  } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setUrlInput('');
    setUrlType('image');
    setFormError(null);
  };

  const startEdit = (col: PhotoCollection) => {
    setEditingId(col.id);
    setForm({
      title: col.title,
      showOnHome: col.showOnHome,
      photos: col.photos,
    });
    setUrlInput('');
    setFormError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMultiMediaUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setIsUploading(true);
    setFormError(null);
    try {
      const processed: MediaItem[] = [];
      for (const file of files) {
        const isImage = file.type.startsWith('image/');
        const isVideo = file.type.startsWith('video/');
        if (!isImage && !isVideo) continue;

        const defaultCaption = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');

        if (isVideo) {
          const { videoDataUrl, posterDataUrl } = await processCollectionVideo(file);
          processed.push({
            id: createId('cvd'),
            type: 'video',
            url: videoDataUrl,
            ...(posterDataUrl ? { posterUrl: posterDataUrl } : {}),
            caption: defaultCaption,
            createdAt: new Date().toISOString(),
          });
        } else {
          const dataUrl = await processCollectionPhoto(file, 1100, 0.78);
          processed.push({
            id: createId('cph'),
            type: 'image',
            url: dataUrl,
            caption: defaultCaption,
            createdAt: new Date().toISOString(),
          });
        }
      }
      if (processed.length === 0) {
        setFormError('Seleziona almeno un file immagine o video valido (JPG, PNG, WEBP, MP4, MOV).');
      } else {
        setForm((prev) => ({
          ...prev,
          photos: [...prev.photos, ...processed],
        }));
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Errore durante l’elaborazione dei file selezionati.',
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddMediaUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    const detectedVideo =
      urlType === 'video' ||
      /youtube\.com|youtu\.be|vimeo\.com|\.(mp4|webm|mov)(\?|$)/i.test(trimmed);

    const ytPoster = detectedVideo ? extractYouTubePoster(trimmed) : undefined;

    const newItem: MediaItem = {
      id: createId(detectedVideo ? 'cvd' : 'cph'),
      type: detectedVideo ? 'video' : 'image',
      url: trimmed,
      ...(ytPoster ? { posterUrl: ytPoster } : {}),
      caption: '',
      createdAt: new Date().toISOString(),
    };
    setForm((prev) => ({
      ...prev,
      photos: [...prev.photos, newItem],
    }));
    setUrlInput('');
    setFormError(null);
  };

  const handleMoveToTop = (index: number) => {
    if (index <= 0) return;
    setForm((prev) => {
      const next = [...prev.photos];
      const [picked] = next.splice(index, 1);
      next.unshift(picked);
      return { ...prev, photos: next };
    });
  };

  const handleCaptionChange = (id: string, caption: string) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === id ? { ...p, caption } : p)),
    }));
  };

  const handleRemoveMedia = (id: string) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== id),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError('Inserisci un nome per la copertina della collezione.');
      return;
    }
    if (form.photos.length === 0) {
      setFormError('Carica almeno una foto o un video nella collezione.');
      return;
    }

    setIsSaving(true);
    setSaveProgress(null);
    const handleProgress = (uploaded: number, total: number) => {
      setSaveProgress({ uploaded, total });
    };
    try {
      if (editingId) {
        await updateCollection(
          editingId,
          {
            title: form.title.trim(),
            showOnHome: form.showOnHome,
            photos: form.photos,
          },
          handleProgress,
        );
        showToast('Collezione aggiornata con successo!');
      } else {
        await createCollection(
          {
            title: form.title.trim(),
            showOnHome: form.showOnHome,
            photos: form.photos,
          },
          handleProgress,
        );
        showToast('Nuova collezione creata!');
      }
      resetForm();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Errore durante il salvataggio della collezione.',
      );
    } finally {
      setIsSaving(false);
      setSaveProgress(null);
    }
  };

  const handleQuickRename = async (col: PhotoCollection, newTitle: string) => {
    try {
      await updateCollection(col.id, { title: newTitle });
      if (editingId === col.id) {
        setForm((prev) => ({ ...prev, title: newTitle }));
      }
      showToast(`Copertina rinominata in "${newTitle}"`);
    } catch {
      setFormError('Impossibile rinominare la collezione.');
    }
  };

  const handleToggleHome = async (col: PhotoCollection) => {
    setTogglingHomeId(col.id);
    try {
      const next = !col.showOnHome;
      await updateCollection(col.id, { showOnHome: next });
      if (editingId === col.id) {
        setForm((prev) => ({ ...prev, showOnHome: next }));
      }
      showToast(
        next
          ? `"${col.title}" ora è visibile nella Home!`
          : `"${col.title}" rimossa dalla Home.`,
      );
    } catch {
      setFormError('Impossibile aggiornare la visibilità in Home.');
    } finally {
      setTogglingHomeId(null);
    }
  };

  const livePreviewCollection: PhotoCollection = {
    id: editingId ?? 'preview',
    title: form.title.trim() || 'Nome Collezione',
    photos: form.photos,
    showOnHome: form.showOnHome,
    createdAt: '',
    updatedAt: '',
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 shadow-xs"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-800" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* COLONNA SINISTRA: CREA / MODIFICA COLLEZIONE */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ffe135] text-slate-950">
                <Images className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
                  {editingId ? 'Modifica Collezione' : 'Nuova Collezione Foto & Video'}
                </h2>
                <p className="text-xs text-slate-600">
                  Copertina rinominabile con foto e video impilati in stile macOS.
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Annulla
              </button>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800"
            >
              {formError}
            </div>
          )}

          {/* Nome Copertina Collezione */}
          <div>
            <label
              htmlFor="collection-cover-title"
              className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5"
            >
              Nome copertina collezione *
            </label>
            <input
              id="collection-cover-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Es. Nationals 2026, Summer Spike, Allenamenti..."
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-950 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          {/* Toggle Visibile nella Home */}
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 cursor-pointer hover:border-emerald-300 transition-colors">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-900">
                <Home className="h-4 w-4" />
              </span>
              <div>
                <span className="block font-display text-sm font-extrabold text-slate-950">
                  Mostra collezione nella Home
                </span>
                <span className="block text-xs text-slate-600">
                  Se attivo, la collezione appare anche nella pagina iniziale del sito.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.showOnHome}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, showOnHome: e.target.checked }))
              }
              className="h-5 w-5 accent-emerald-800 rounded cursor-pointer shrink-0"
            />
          </label>

          {/* Anteprima Live Pila Stile macOS */}
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100/60 p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-700 text-center mb-1">
              Anteprima copertina stile macOS
            </p>
            <PhotoCollectionStackCard
              collection={livePreviewCollection}
              onOpen={
                form.photos.length > 0
                  ? () => setPreviewLightbox({ items: form.photos, index: 0 })
                  : undefined
              }
            />
          </div>

          {/* Caricamento Multiplo Foto & Video + URL */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Foto e Video ({form.photos.length}) *
              </span>
              <span className="text-[11px] text-slate-600">
                Il 1° elemento è in cima alla pila
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleMultiMediaUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full flex flex-col sm:flex-row items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-4 text-sm font-bold text-emerald-900 hover:bg-emerald-50 hover:border-emerald-500 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Elaborazione foto e video in corso...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 shrink-0" />
                  <span>Carica foto o video dal dispositivo</span>
                  <span className="font-mono text-[10px] font-semibold text-emerald-800/80">
                    (video max 25 MB)
                  </span>
                </>
              )}
            </button>

            {/* Aggiungi tramite URL (Foto, MP4, YouTube, Vimeo) */}
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={urlType}
                onChange={(e) => setUrlType(e.target.value as MediaType)}
                aria-label="Tipo media URL"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 focus:border-emerald-700 focus:outline-none"
              >
                <option value="image">Foto (URL)</option>
                <option value="video">Video / YouTube</option>
              </select>

              <div className="relative flex-1">
                <LinkIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Incolla URL foto, MP4 o YouTube/Vimeo..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleAddMediaUrl}
                disabled={!urlInput.trim()}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Aggiungi
              </button>
            </div>

            {/* Griglia media caricati con riordino "In cima" */}
            {form.photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {form.photos.map((media, idx) => (
                  <div
                    key={media.id}
                    className={`group relative overflow-hidden rounded-2xl border bg-slate-50 p-2 transition-all ${
                      idx === 0
                        ? 'border-emerald-600 ring-2 ring-emerald-600/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-200">
                      <MediaThumbnail
                        item={media}
                        className="h-full w-full"
                        imgClassName="h-full w-full object-cover"
                      />

                      {idx === 0 ? (
                        <span className="absolute top-1.5 left-1.5 z-10 rounded-md bg-[#ffe135] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase text-slate-950 shadow-xs">
                          In cima
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMoveToTop(idx)}
                          title="Imposta come primo elemento in cima alla pila"
                          className="absolute top-1.5 left-1.5 z-10 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold text-slate-900 shadow-sm hover:bg-[#ffe135] cursor-pointer"
                        >
                          <ArrowUp className="h-3 w-3" />
                          In cima
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(media.id)}
                        title="Rimuovi elemento"
                        aria-label="Rimuovi elemento"
                        className="absolute top-1.5 right-1.5 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm hover:bg-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex items-center gap-1">
                      {media.type === 'video' && (
                        <Film className="h-3.5 w-3.5 shrink-0 text-emerald-800" />
                      )}
                      <input
                        type="text"
                        value={media.caption ?? ''}
                        onChange={(e) => handleCaptionChange(media.id, e.target.value)}
                        placeholder="Didascalia (opz.)"
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-800 focus:border-emerald-700 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving || isUploading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ffe135] px-6 py-3.5 font-display text-sm font-extrabold text-slate-950 shadow-sm hover:bg-[#facc15] transition-all cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {saveProgress && saveProgress.total > 0
                  ? `Salvataggio media su cloud (${saveProgress.uploaded}/${saveProgress.total})...`
                  : 'Salvataggio in corso...'}
              </>
            ) : editingId ? (
              'Salva Modifiche Collezione'
            ) : (
              'Crea Collezione'
            )}
          </button>
        </form>

        {/* COLONNA DESTRA: ELENCO COLLEZIONI (CON RINOMINA COPERTINA E TOGGLE HOME) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                Collezioni Pubblicate ({collections.length})
              </h3>
              <p className="text-xs text-slate-600">
                Clicca sul nome sotto la pila per rinominare la copertina al volo.
              </p>
            </div>
          </div>

          {collections.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
              <Images className="mx-auto h-9 w-9 text-slate-400 mb-2" />
              <p className="font-display text-sm font-bold text-slate-800">
                Nessuna collezione presente
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Usa il modulo a sinistra per creare la prima collezione di foto e video.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {collections.map((col) => {
                const isToggling = togglingHomeId === col.id;
                return (
                  <div
                    key={col.id}
                    className={`flex flex-col justify-between rounded-3xl border bg-white p-4 shadow-xs transition-all ${
                      editingId === col.id
                        ? 'border-emerald-600 ring-2 ring-emerald-600/15'
                        : 'border-slate-200'
                    }`}
                  >
                    {/* Copertina a pila macOS con rinomina inline diretta */}
                    <PhotoCollectionStackCard
                      collection={col}
                      editableTitle
                      onRename={(newTitle) => handleQuickRename(col, newTitle)}
                      onOpen={(c) =>
                        c.photos.length > 0 &&
                        setPreviewLightbox({ items: c.photos, index: 0 })
                      }
                    />

                    {/* Controlli rapidi: Visibilità Home + Modifica + Elimina */}
                    <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleHome(col)}
                        disabled={isToggling}
                        className={`w-full inline-flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                          col.showOnHome
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-300'
                            : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Home className="h-3.5 w-3.5" />
                          {col.showOnHome ? 'Visibile nella Home' : 'Mostra nella Home'}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${
                            col.showOnHome
                              ? 'bg-emerald-800 text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {isToggling ? '...' : col.showOnHome ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(col)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-slate-400 hover:bg-slate-50 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Modifica
                        </button>
                        {col.photos.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewLightbox({ items: col.photos, index: 0 })
                            }
                            title="Sfoglia collezione"
                            aria-label={`Sfoglia ${col.title}`}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(col)}
                          title="Elimina collezione"
                          aria-label={`Elimina ${col.title}`}
                          className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Eliminare questa collezione?"
        description={
          deleteTarget
            ? `La collezione "${deleteTarget.title}" (${deleteTarget.photos.length} elementi) verrà rimossa definitivamente dalla Galleria e dalla Home.`
            : ''
        }
        confirmLabel="Elimina collezione"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const target = deleteTarget;
          setDeleteTarget(null);
          void deleteCollection(target.id).then(() => {
            if (editingId === target.id) resetForm();
            showToast(`Collezione "${target.title}" eliminata.`);
          });
        }}
      />

      <LightboxModal
        items={previewLightbox?.items ?? []}
        activeIndex={previewLightbox?.index ?? null}
        onClose={() => setPreviewLightbox(null)}
        onChangeIndex={(index) =>
          setPreviewLightbox((prev) => (prev ? { ...prev, index } : null))
        }
      />
    </div>
  );
}
