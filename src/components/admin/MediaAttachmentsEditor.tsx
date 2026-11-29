import { ChangeEvent, useRef, useState } from 'react';
import { Film, ImagePlus, Link2, Loader2, Plus, Trash2 } from 'lucide-react';
import { MediaThumbnail } from '@/components/ResolvedMedia';
import { EventCategory, MediaItem, MediaType } from '@/types';
import { createId } from '@/utils/formatters';
import { processUploadedImage, processUploadedVideo } from '@/utils/mediaStorage';

interface MediaAttachmentsEditorProps {
  items: MediaItem[];
  onChange: (items: MediaItem[]) => void;
  defaultCategory?: EventCategory;
  label?: string;
}

export function MediaAttachmentsEditor({
  items,
  onChange,
  defaultCategory = 'tornei',
  label = 'Foto e Video allegati',
}: MediaAttachmentsEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlType, setUrlType] = useState<MediaType>('image');
  const [urlCaption, setUrlCaption] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMsg(null);
    setIsProcessing(true);

    try {
      const added: MediaItem[] = [];
      for (const file of Array.from(files)) {
        const isVideo = file.type.startsWith('video/');
        const isImage = file.type.startsWith('image/');
        if (!isVideo && !isImage) {
          continue;
        }

        const storedUrl = isVideo
          ? await processUploadedVideo(file)
          : await processUploadedImage(file);

        added.push({
          id: createId('med'),
          type: isVideo ? 'video' : 'image',
          url: storedUrl,
          caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          category: defaultCategory,
          createdAt: new Date().toISOString(),
        });
      }

      if (added.length === 0) {
        setErrorMsg('Seleziona almeno un file immagine o video valido.');
      } else {
        onChange([...items, ...added]);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Errore durante il caricamento dei file.',
      );
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddUrl = () => {
    const cleanUrl = urlInput.trim();
    if (!cleanUrl) {
      setErrorMsg('Inserisci un URL valido per foto, video MP4 o YouTube/Vimeo.');
      return;
    }

    const looksLikeVideo =
      urlType === 'video' ||
      /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)|\.webm(\?|$)/i.test(cleanUrl);

    const newItem: MediaItem = {
      id: createId('med'),
      type: looksLikeVideo ? 'video' : 'image',
      url: cleanUrl,
      caption: urlCaption.trim() || undefined,
      category: defaultCategory,
      createdAt: new Date().toISOString(),
    };

    onChange([...items, newItem]);
    setUrlInput('');
    setUrlCaption('');
    setErrorMsg(null);
  };

  const handleUpdateCaption = (id: string, caption: string) => {
    onChange(items.map((item) => (item.id === id ? { ...item, caption } : item)));
  };

  const handleRemove = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {label} ({items.length})
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          Carica Foto / Video da dispositivo
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {/* Add via URL Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <p className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
          <Link2 className="h-3.5 w-3.5 text-emerald-600" />
          Oppure aggiungi tramite URL (Foto, MP4, YouTube, Vimeo)
        </p>

        <div className="grid gap-2 sm:grid-cols-12">
          <select
            value={urlType}
            onChange={(e) => setUrlType(e.target.value as MediaType)}
            aria-label="Tipo media URL"
            className="sm:col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="image">Foto (URL)</option>
            <option value="video">Video / YouTube</option>
          </select>

          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://... (immagine o YouTube)"
            className="sm:col-span-9 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={urlCaption}
            onChange={(e) => setUrlCaption(e.target.value)}
            placeholder="Didascalia opzionale (es. Semifinale al Parco Otello Buscherini)"
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-[#ffe135] hover:text-slate-950 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Aggiungi URL
          </button>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="text-xs font-semibold text-rose-600">
          {errorMsg}
        </p>
      )}

      {/* Attached Media Previews Grid */}
      {items.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="relative h-36 w-full overflow-hidden">
                <MediaThumbnail
                  item={item}
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label="Rimuovi media"
                  className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-rose-600 text-white shadow-md hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="p-2.5 flex items-center gap-2 border-t border-slate-100 bg-white">
                {item.type === 'video' && (
                  <Film className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                )}
                <input
                  type="text"
                  value={item.caption ?? ''}
                  onChange={(e) => handleUpdateCaption(item.id, e.target.value)}
                  placeholder="Aggiungi didascalia..."
                  aria-label="Didascalia media"
                  className="w-full bg-transparent text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-center text-xs text-slate-500">
          Nessun foto o video allegato. Carica dei file o incolla un link qui sopra.
        </div>
      )}
    </div>
  );
}
