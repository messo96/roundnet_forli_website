import { useMemo, useState } from 'react';
import { Calendar, Maximize2, Newspaper, User } from 'lucide-react';
import { LightboxModal } from '@/components/LightboxModal';
import { NewsletterSignupBox } from '@/components/NewsletterSignupBox';
import { MediaPlayer, MediaThumbnail } from '@/components/ResolvedMedia';
import { RichTextRenderer } from '@/components/RichTextRenderer';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAppStore } from '@/store/AppContext';
import { MediaItem } from '@/types';
import { formatItalianDate } from '@/utils/formatters';

export function NewsletterPage() {
  const { lang, t } = useLanguage();
  const { posts } = useAppStore();
  const [lightboxData, setLightboxData] = useState<{
    items: MediaItem[];
    index: number;
  } | null>(null);

  const sortedPosts = useMemo(
    () => [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [posts],
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-emerald-700 border border-emerald-200">
          <Newspaper className="h-3.5 w-3.5" />
          {t('newsletter.badge')}
        </span>
        <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
          {t('newsletter.title')}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          {t('newsletter.subtitle')}
        </p>
      </div>

      {/* Top Newsletter Signup Widget */}
      <div className="mt-8">
        <NewsletterSignupBox
          compact
          source="newsletter"
        />
      </div>

      {/* Posts Feed */}
      <div className="mt-12 space-y-8">
        {sortedPosts.length > 0 ? (
          sortedPosts.map((post) => {
            const loc = lang !== 'it' ? post.translations?.[lang] : undefined;
            const postTitle = loc?.title || post.title;
            const postContent = loc?.content || post.content;
            const postTag = loc?.tag || post.tag;
            return (
            <article
              key={post.id}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {postTag && (
                  <span className="rounded-full bg-[#ffe135] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-950">
                    {postTag}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                  {formatItalianDate(post.publishedAt)}
                </span>
                {post.author && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {post.author}
                  </span>
                )}
              </div>

              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 leading-tight">
                {postTitle}
              </h2>

              <div className="mt-5">
                <RichTextRenderer content={postContent} />
              </div>

              {/* Attached Media (Images & Videos) */}
              {post.media.length > 0 && (
                <div className="mt-7 border-t border-slate-100 pt-6">
                  <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-500">
                    Contenuti allegati ({post.media.length})
                  </p>
                  <div
                    className={`grid gap-4 ${
                      post.media.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {post.media.map((media, idx) =>
                      media.type === 'video' ? (
                        <div
                          key={media.id}
                          className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950"
                        >
                          <MediaPlayer item={media} className="max-h-[360px]" />
                          {media.caption && (
                            <div className="flex items-center justify-between gap-2 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700 border-t border-slate-200">
                              <span className="truncate">{media.caption}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setLightboxData({ items: post.media, index: idx })
                                }
                                className="inline-flex shrink-0 items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
                              >
                                <Maximize2 className="h-3.5 w-3.5" />
                                Espandi
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          key={media.id}
                          type="button"
                          onClick={() => setLightboxData({ items: post.media, index: idx })}
                          className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-left cursor-pointer"
                        >
                          <div className="aspect-[16/10] w-full overflow-hidden">
                            <MediaThumbnail
                              item={media}
                              className="h-full w-full"
                              imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <span className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                            <Maximize2 className="h-4 w-4" />
                          </span>
                          {media.caption && (
                            <p className="px-4 py-2.5 text-xs font-medium text-slate-700 border-t border-slate-200 bg-white">
                              {media.caption}
                            </p>
                          )}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              )}
            </article>
            );
          })
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-500">
            Nessun articolo pubblicato al momento. Scrivi il primo comunicato dall&apos;area Admin!
          </div>
        )}
      </div>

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
