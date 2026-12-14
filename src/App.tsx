import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { AdminPage } from '@/pages/AdminPage';
import { ComeSiGiocaPage } from '@/pages/ComeSiGiocaPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { EventsPage } from '@/pages/EventsPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { HomePage } from '@/pages/HomePage';
import { NewsletterPage } from '@/pages/NewsletterPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { AppProvider } from '@/store/AppContext';
import { ETSPage } from '@/pages/ETSPage';
import seoPages from '@/data/seo-pages.json';

const SITE_URL = 'https://roundnet-forli.it';
const pageMetadata: Record<string, { title: string; description: string }> = seoPages;

function RouteMetadata() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const isEventDetail = /^\/eventi\/[^/]+$/.test(path);
  const isAdmin = path === '/admin';
  const metadata = isAdmin
    ? {
      title: 'Area amministrativa | Roundnet Forlì',
      description: 'Area riservata di gestione del sito Roundnet Forlì.',
    }
    : pageMetadata[path] ?? (isEventDetail ? {
      title: 'Eventi e tornei di Roundnet | Roundnet Forlì',
      description: 'Dettagli degli eventi e dei tornei di roundnet organizzati da Roundnet Forlì.',
    } : null);
  const noIndex = isAdmin || !metadata;

  useEffect(() => {
    if (noIndex || !metadata) {
      document.title = metadata?.title ?? 'Pagina non disponibile | Roundnet Forlì';
      setMeta('name', 'robots', 'noindex,nofollow');
      document.querySelector('link[rel="canonical"]')?.remove();
      document.getElementById('route-structured-data')?.remove();
      return;
    }

    const canonicalPath = path === '/' ? '/' : `${path}/`;
    const canonicalUrl = `${SITE_URL}${canonicalPath}`;
    document.title = metadata.title;
    document.documentElement.lang = 'it';
    setMeta('name', 'description', metadata.description);
    setMeta('name', 'robots', 'index,follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'Roundnet Forlì');
    setMeta('property', 'og:title', metadata.title);
    setMeta('property', 'og:description', metadata.description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', `${SITE_URL}/logo-roundnet-forli.jpg`);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', metadata.title);
    setMeta('name', 'twitter:description', metadata.description);
    setMeta('name', 'twitter:image', `${SITE_URL}/logo-roundnet-forli.jpg`);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const structuredData: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: metadata.title,
      description: metadata.description,
      url: canonicalUrl,
      inLanguage: 'it-IT',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
    };
    if (path === '/ets') {
      structuredData.mentions = {
        '@type': 'SportsEvent',
        name: 'ETS Forlì 2027',
        description: 'Tappa dell’European Tour Series organizzata da Roundnet Forlì a Meldola nel giugno 2027.',
        location: {
          '@type': 'Place',
          name: 'Meldola, Italia',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Meldola',
            addressCountry: 'IT',
          },
        },
        organizer: { '@id': `${SITE_URL}/#organization` },
      };
    }
    let schema = document.getElementById('route-structured-data') as HTMLScriptElement | null;
    if (!schema) {
      schema = document.createElement('script');
      schema.id = 'route-structured-data';
      schema.type = 'application/ld+json';
      document.head.appendChild(schema);
    }
    schema.textContent = JSON.stringify(structuredData);
  }, [metadata, noIndex, path]);

  return null;
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

export function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <BrowserRouter>
          <RouteMetadata />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/eventi" element={<EventsPage />} />
              <Route path="/eventi/:id" element={<EventDetailPage />} />
              <Route path="/galleria" element={<GalleryPage />} />
              <Route path="/newsletter" element={<NewsletterPage />} />
              <Route path="/come-si-gioca" element={<ComeSiGiocaPage />} />
              <Route path="/ets" element={<ETSPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/cookie" element={<PrivacyPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </LanguageProvider>
  );
}

export default App;
