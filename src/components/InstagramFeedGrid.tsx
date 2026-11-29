import { useEffect, useState } from 'react';

/**
 * Inserisci qui il tuo Feed ID di Behold.so (es. 'abc123XYZ')
 * quando avrai collegato @roundnet_forli su https://behold.so.
 * Finché rimane vuoto (''), verranno mostrate le foto locali.
 */
export const BEHOLD_FEED_ID = '';

interface BeholdPostRaw {
  id: string;
  permalink?: string;
  caption?: string;
  mediaType?: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  mediaUrl?: string;
  thumbnailUrl?: string;
  sizes?: {
    medium?: { mediaUrl?: string };
    large?: { mediaUrl?: string };
  };
}

interface FeedTile {
  id: string;
  src: string;
  caption: string;
  href: string;
}

const FALLBACK_POSTS: FeedTile[] = [
  { id: 'fb-1', src: './images/hero-cta-bg.jpg', caption: 'In campo con @roundnet_forli', href: 'https://www.instagram.com/roundnet_forli/' },
  { id: 'fb-2', src: './images/summer-tournament.jpg', caption: 'Torneo estivo · 2v2', href: 'https://www.instagram.com/roundnet_forli/' },
  { id: 'fb-3', src: './images/urban-training.jpg', caption: 'Parco Otello Buscherini', href: 'https://www.instagram.com/roundnet_forli/' },
  { id: 'fb-4', src: './images/winter-indoor.jpg', caption: 'Indoor Palestra ITAER', href: 'https://www.instagram.com/roundnet_forli/' },
  { id: 'fb-5', src: './images/hero-spike.jpg', caption: 'Schiacciata a fil di rete', href: 'https://www.instagram.com/roundnet_forli/' },
  { id: 'fb-6', src: './images/net-impact.jpg', caption: 'Impatto sulla rete', href: 'https://www.instagram.com/roundnet_forli/' },
  { id: 'fb-7', src: './images/team-huddle.jpg', caption: 'Team Roundnet Forlì', href: 'https://www.instagram.com/roundnet_forli/' },
  { id: 'fb-8', src: './logo-roundnet-forli.jpg', caption: '@roundnet_forli', href: 'https://www.instagram.com/roundnet_forli/' },
];

function InstagramGlyph({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function InstagramFeedGrid() {
  const [tiles, setTiles] = useState<FeedTile[]>(FALLBACK_POSTS);

  useEffect(() => {
    const feedId = BEHOLD_FEED_ID.trim();
    if (!feedId) return;

    const controller = new AbortController();

    fetch(`https://feeds.behold.so/${encodeURIComponent(feedId)}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Behold HTTP ${res.status}`);
        return res.json();
      })
      .then((data: { posts?: BeholdPostRaw[] } | BeholdPostRaw[]) => {
        const rawPosts = Array.isArray(data) ? data : data.posts ?? [];
        const mapped: FeedTile[] = rawPosts
          .slice(0, 8)
          .map((p) => {
            const imgSrc =
              p.sizes?.medium?.mediaUrl ??
              p.sizes?.large?.mediaUrl ??
              p.thumbnailUrl ??
              p.mediaUrl ??
              '';
            return {
              id: p.id,
              src: imgSrc,
              caption: p.caption?.trim() || '@roundnet_forli',
              href: p.permalink || 'https://www.instagram.com/roundnet_forli/',
            };
          })
          .filter((t) => Boolean(t.src));

        if (mapped.length > 0) {
          setTiles(mapped);
        }
      })
      .catch(() => {
        // Mantiene le foto locali di fallback se offline o in caso di errore
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {tiles.map((post) => (
        <a
          key={post.id}
          href={post.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative aspect-square overflow-hidden rounded-2xl bg-slate-900 border border-slate-200 shadow-xs"
        >
          <img
            src={post.src}
            alt={post.caption}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-slate-950/0 p-3 text-center opacity-0 group-hover:bg-slate-950/60 group-hover:opacity-100 transition-all">
            <InstagramGlyph className="h-6 w-6 text-white" />
            <span className="text-xs font-bold text-white line-clamp-2">
              {post.caption}
            </span>
          </div>
          <div className="absolute top-2.5 right-2.5 rounded-full bg-black/45 p-1.5 text-white backdrop-blur-xs">
            <InstagramGlyph className="h-3.5 w-3.5" />
          </div>
        </a>
      ))}
    </div>
  );
}
