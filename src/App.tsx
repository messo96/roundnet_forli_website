import { HashRouter, Link, Route, Routes } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { AdminPage } from '@/pages/AdminPage';
import { ComeSiGiocaPage } from '@/pages/ComeSiGiocaPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { EventsPage } from '@/pages/EventsPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { HomePage } from '@/pages/HomePage';
import { NewsletterPage } from '@/pages/NewsletterPage';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { AppProvider } from '@/store/AppContext';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-600">
          Errore 404
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
          Palla fuori campo!
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          La pagina richiesta non esiste. Torna sulla rete centrale per esplorare eventi,
          foto e comunicati di Roundnet Forlì.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#ffe135] px-5 py-3 font-display text-sm font-bold text-slate-950 shadow-sm hover:bg-[#facc15] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna alla Home
        </Link>
      </div>
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/eventi" element={<EventsPage />} />
              <Route path="/eventi/:id" element={<EventDetailPage />} />
              <Route path="/galleria" element={<GalleryPage />} />
              <Route path="/newsletter" element={<NewsletterPage />} />
              <Route path="/come-si-gioca" element={<ComeSiGiocaPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </HashRouter>
      </AppProvider>
    </LanguageProvider>
  );
}

export default App;
