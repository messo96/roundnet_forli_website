import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  Maximize2,
  Newspaper,
} from 'lucide-react';
import { EventCard } from '@/components/EventCard';
import { InstagramFeedGrid } from '@/components/InstagramFeedGrid';
import { ItalyClubsMap } from '@/components/ItalyClubsMap';
import { LightboxModal } from '@/components/LightboxModal';
import { NewsletterSignupBox } from '@/components/NewsletterSignupBox';
import { PhotoCollectionStackCard } from '@/components/PhotoCollectionStackCard';
import { MediaPlayer, MediaThumbnail } from '@/components/ResolvedMedia';
import { RichTextRenderer } from '@/components/RichTextRenderer';
import { WhyPlayInForliSection } from '@/components/WhyPlayInForliSection';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAppStore } from '@/store/AppContext';
import { MediaItem } from '@/types';
import { formatItalianDate } from '@/utils/formatters';

// Icona WhatsApp vettoriale
function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function InstagramIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function HomePage() {
  const { lang, t } = useLanguage();
  const { events, posts, collections } = useAppStore();
  const [lightboxData, setLightboxData] = useState<{
    items: MediaItem[];
    index: number;
  } | null>(null);

  // Collezioni foto selezionate per la Home
  const homeCollections = useMemo(
    () => collections.filter((c) => c.showOnHome && c.photos.length > 0),
    [collections],
  );

  // Tutti gli eventi in ordine decrescente di data
  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => b.date.localeCompare(a.date)),
    [events],
  );

  // Ultimo post newsletter
  const latestPost = useMemo(
    () =>
      [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0] ?? null,
    [posts],
  );

  return (
    <div>
      {/* ===== HERO CON SFONDO ===== */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-slate-950">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/images/home/dsc05484.webp')",
          }}
          role="img"
          aria-label="Giocatori Roundnet Forlì riuniti durante una partita all'aperto"
        />
        {/* Dark overlay per contrasto WCAG */}
        <div className="absolute inset-0 bg-slate-950/75" />
        {/* Subtle vignette bottom */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/70 to-transparent" />

        {/* Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-white">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Sinistra: CTA */}
            <div className="lg:col-span-7 text-center lg:text-left">
              {/* Logo */}
              <div className="mx-auto lg:mx-0 mb-6 h-20 w-20 overflow-hidden rounded-2xl border-2 border-white/30 bg-black/50 p-1 shadow-xl backdrop-blur-sm">
                <img
                  src="/logo-roundnet-forli.jpg"
                  alt="Roundnet Forlì"
                  className="h-full w-full rounded-xl object-cover"
                />
              </div>

              <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight leading-none text-white">
                ROUNDNET{' '}
                <span className="relative inline-block px-2 py-0.5">
                  <span className="relative z-10 text-slate-950">FORLÌ</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -rotate-1 rounded-xl bg-[#ffe135]"
                  />
                </span>
              </h1>

              <p className="mt-5 text-lg sm:text-xl text-white/85 max-w-md mx-auto lg:mx-0 leading-snug">
                {t('hero.subtitle')}
              </p>

              {/* Primary CTAs */}
              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link
                  to="/eventi"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ffe135] px-6 py-3.5 font-display text-sm font-bold text-slate-950 shadow-lg hover:bg-[#facc15] hover:-translate-y-0.5 transition-all"
                >
                  <Calendar className="h-4 w-4" />
                  {t('hero.ctaEvents')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/come-si-gioca"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3.5 font-display text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 transition-all"
                >
                  {t('hero.ctaHowToPlay')}
                </Link>
              </div>

              {/* Contact row */}
              <div className="mt-7 pt-6 border-t border-white/15">
                <p className="font-mono text-xs text-white/80 uppercase tracking-widest mb-3">
                  {t('hero.contactLead')}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                  <a
                    href="https://ig.me/m/roundnet_forli"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 font-display text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 transition-all"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    {t('hero.contactIg')}
                  </a>
                  <a
                    href="https://wa.me/393316210121"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-800 px-5 py-3 font-display text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition-all"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    {t('hero.contactWa')}
                  </a>
                </div>
              </div>
            </div>

            {/* Destra: Mappa Italia interattiva */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[410px] lg:mr-[-1.25rem] xl:mr-[-2.75rem]">
                <ItalyClubsMap />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ULTIMI EVENTI ===== */}
      {sortedEvents.length > 0 && (
        <section className="py-14 sm:py-20 border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {t('home.latestEvents')}
              </h2>
              <Link
                to="/eventi"
                className="inline-flex items-center gap-2 self-start sm:self-auto text-sm font-bold text-emerald-900 hover:underline"
              >
                {t('home.seeAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {sortedEvents.slice(0, 6).map((event, index) => {
                const realPhotos = [
                  {
                    src: './images/home/dsc05592.webp',
                    alt: 'Giocatori Roundnet mentre si prepara uno scambio',
                  },
                  {
                    src: './images/home/dsc05677.webp',
                    alt: "Giocatori Roundnet impegnati in una partita all'aperto",
                  },
                  {
                    src: './images/home/dsc05730.webp',
                    alt: "Partita Roundnet e passaggio della pallina in difesa",
                  },
                ];
                const override = realPhotos[index];

                return (
                  <EventCard
                    key={event.id}
                    event={event}
                    coverMediaOverride={override?.src}
                    coverAltOverride={override?.alt}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===== COLLEZIONI FOTO IN EVIDENZA ===== */}
      {homeCollections.length > 0 && (
        <section className="py-14 sm:py-20 border-b border-slate-200 bg-slate-50/70">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {t('home.collectionsTitle')}
              </h2>
              <Link
                to="/galleria"
                className="inline-flex items-center gap-2 self-start sm:self-auto text-sm font-bold text-emerald-900 hover:underline"
              >
                {t('home.goToGallery')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {homeCollections.map((col) => (
                <PhotoCollectionStackCard
                  key={col.id}
                  collection={col}
                  onOpen={(c) => setLightboxData({ items: c.photos, index: 0 })}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== PERCHÉ GIOCARE A FORLÌ ===== */}
      <WhyPlayInForliSection className="bg-slate-50/50" />

      {/* ===== ULTIMA NEWSLETTER ===== */}
      {latestPost && (
        <section className="py-14 sm:py-20 border-b border-slate-200 bg-slate-50/60">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {t('home.fromArchive')}
              </h2>
              <Link
                to="/newsletter"
                className="inline-flex items-center gap-2 self-start sm:self-auto text-sm font-bold text-emerald-900 hover:underline"
              >
                {t('home.allPosts')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
                {(lang !== 'it' ? latestPost.translations?.[lang]?.tag || latestPost.tag : latestPost.tag) && (
                  <span className="rounded-full bg-[#ffe135] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-950">
                    {lang !== 'it' ? latestPost.translations?.[lang]?.tag || latestPost.tag : latestPost.tag}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <Newspaper className="h-3.5 w-3.5 text-emerald-800" />
                  {formatItalianDate(latestPost.publishedAt)}
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                {lang !== 'it' ? latestPost.translations?.[lang]?.title || latestPost.title : latestPost.title}
              </h3>

              <div className="mt-4 line-clamp-5">
                <RichTextRenderer
                  content={
                    lang !== 'it'
                      ? latestPost.translations?.[lang]?.content || latestPost.content
                      : latestPost.content
                  }
                />
              </div>

              {latestPost.media.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-5">
                  <div className={`grid gap-3 ${latestPost.media.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {latestPost.media.slice(0, 4).map((media, idx) =>
                      media.type === 'video' ? (
                        <div key={media.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
                          <MediaPlayer item={media} className="max-h-[280px]" />
                        </div>
                      ) : (
                        <button
                          key={media.id}
                          type="button"
                          onClick={() => setLightboxData({ items: latestPost.media, index: idx })}
                          className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 cursor-pointer"
                        >
                          <div className="aspect-[16/10] w-full overflow-hidden">
                            {idx === 0 ? (
                              <img
                                src="/images/home/dsc05730.webp"
                                alt="Partita Roundnet Forlì con difesa e attacco a rete"
                                className="h-full w-full object-cover object-[center_42%] transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <MediaThumbnail
                                item={media}
                                className="h-full w-full"
                                imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            )}
                          </div>
                          <span className="absolute top-3 right-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                            <Maximize2 className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      ),
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6">
                <Link
                  to="/newsletter"
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-900 hover:bg-[#ffe135] transition-colors"
                >
                  {t('home.readMore')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* ===== INSTAGRAM FEED ===== */}
      <section className="py-14 sm:py-20 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {t('home.followIg')}
              </h2>
              <p className="mt-1 text-sm text-slate-700">@roundnet_forli</p>
            </div>
            <a
              href="https://www.instagram.com/roundnet_forli/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-xs hover:border-slate-400 transition-colors"
            >
              <InstagramIcon className="h-4 w-4 text-emerald-800" />
              {t('home.openProfile')}
              <ExternalLink className="h-3.5 w-3.5 text-slate-600" />
            </a>
          </div>

          <InstagramFeedGrid />
        </div>
      </section>

      {/* ===== NEWSLETTER SIGNUP ===== */}
      <section className="py-14 sm:py-20 bg-slate-50/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <NewsletterSignupBox source="home" />
        </div>
      </section>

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
