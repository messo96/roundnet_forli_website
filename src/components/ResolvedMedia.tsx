import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { MediaItem } from '@/types';
import { parseVideoSource } from '@/utils/formatters';
import { isIdbMediaUrl, resolveMediaUrl } from '@/utils/mediaStorage';
import { isFirestoreMediaUrl, resolveFirestoreMediaUrl } from '@/utils/newsletterApi';

export function useResolvedMediaUrl(url?: string): string {
  const [resolved, setResolved] = useState<string>(() =>
    url && !isIdbMediaUrl(url) && !isFirestoreMediaUrl(url) ? url : '',
  );

  useEffect(() => {
    let active = true;
    if (!url) {
      setResolved('');
      return;
    }
    if (isFirestoreMediaUrl(url)) {
      resolveFirestoreMediaUrl(url).then((res) => {
        if (active) setResolved(res);
      });
      return () => {
        active = false;
      };
    }
    if (!isIdbMediaUrl(url)) {
      setResolved(url);
      return;
    }
    resolveMediaUrl(url).then((res) => {
      if (active) setResolved(res);
    });
    return () => {
      active = false;
    };
  }, [url]);

  return resolved;
}

interface ResolvedImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function ResolvedImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
}: ResolvedImageProps) {
  const resolved = useResolvedMediaUrl(src);
  if (!resolved) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-100 text-xs text-slate-500 ${className}`}
      >
        Caricamento...
      </div>
    );
  }
  return <img src={resolved} alt={alt} loading={loading} className={className} />;
}

interface MediaPlayerProps {
  item: MediaItem;
  className?: string;
  autoPlay?: boolean;
}

export function MediaPlayer({ item, className = '', autoPlay = false }: MediaPlayerProps) {
  const resolvedUrl = useResolvedMediaUrl(item.url);
  const resolvedPoster = useResolvedMediaUrl(item.posterUrl);

  if (item.type === 'image') {
    return (
      <ResolvedImage
        src={item.url}
        alt={item.caption ?? 'Media Roundnet Forlì'}
        className={className}
        loading="eager"
      />
    );
  }

  const parsed = parseVideoSource(resolvedUrl || item.url);

  if (parsed.kind === 'iframe') {
    return (
      <div className={`relative w-full aspect-video bg-black overflow-hidden ${className}`}>
        <iframe
          src={`${parsed.src}${autoPlay ? '&autoplay=1' : ''}`}
          title={item.caption ?? 'Video Roundnet Forlì'}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  if (!resolvedUrl) {
    return (
      <div
        className={`flex items-center justify-center w-full aspect-video bg-zinc-900 text-sm text-zinc-400 ${className}`}
      >
        Caricamento player video...
      </div>
    );
  }

  return (
    <video
      src={resolvedUrl}
      poster={resolvedPoster || undefined}
      controls
      playsInline
      autoPlay={autoPlay}
      preload="metadata"
      aria-label={item.caption ?? 'Video Roundnet Forlì'}
      className={`w-full bg-black ${className}`}
    >
      <track
        kind="captions"
        src="/videos/captions-it.vtt"
        srcLang="it"
        label="Italiano"
        default
      />
      Il tuo browser non supporta la riproduzione video HTML5.
    </video>
  );
}

interface MediaThumbnailProps {
  item: MediaItem;
  className?: string;
  imgClassName?: string;
}

export function MediaThumbnail({
  item,
  className = '',
  imgClassName = 'w-full h-full object-cover',
}: MediaThumbnailProps) {
  // Evita di scaricare l'intero video chunked se è già disponibile il fotogramma posterUrl
  const resolvedUrl = useResolvedMediaUrl(
    item.type === 'image' || !item.posterUrl ? item.url : undefined,
  );
  const resolvedPoster = useResolvedMediaUrl(item.posterUrl);
  const parsed = item.type === 'video' ? parseVideoSource(item.url) : null;

  if (item.type === 'image') {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <ResolvedImage
          src={item.url}
          alt={item.caption ?? 'Foto Roundnet Forlì'}
          className={imgClassName}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
      {resolvedPoster ? (
        <img
          src={resolvedPoster}
          alt={item.caption ?? 'Anteprima video'}
          loading="lazy"
          className={imgClassName}
        />
      ) : parsed?.kind === 'native' && resolvedUrl ? (
        <video
          src={resolvedUrl}
          muted
          playsInline
          preload="metadata"
          className={imgClassName}
        />
      ) : (
        <div className="flex flex-col items-center justify-center w-full h-full min-h-[180px] bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-zinc-300 p-4 text-center">
          <span className="font-mono text-[11px] uppercase tracking-widest text-[#ffe600] mb-1">
            {parsed?.platform ?? 'VIDEO CLIP'}
          </span>
          <span className="text-xs text-zinc-400 line-clamp-2">
            {item.caption || 'Riproduci contenuto video'}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ffe600] text-zinc-950 shadow-lg shadow-black/50 transition-transform duration-300 group-hover:scale-110">
          <Play className="h-5 w-5 fill-current ml-0.5" />
        </span>
      </div>
      <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ffe600] border border-[#ffe600]/30 backdrop-blur-sm">
        Video
      </span>
    </div>
  );
}
