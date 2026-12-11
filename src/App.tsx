import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { AdminPage } from '@/pages/AdminPage';
import { ComeSiGiocaPage } from '@/pages/ComeSiGiocaPage';
import { EventDetailPage } from '@/pages/EventDetailPage';
import { EventsPage } from '@/pages/EventsPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { HomePage } from '@/pages/HomePage';
import { NewsletterPage } from '@/pages/NewsletterPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { AppProvider } from '@/store/AppContext';
import { ETSPage } from '@/pages/ETSPage';

export function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/eventi" element={<EventsPage />} />
              <Route path="/eventi/:id" element={<EventDetailPage />} />
              <Route path="/galleria" element={<GalleryPage />} />
              <Route path="/newsletter" element={<NewsletterPage />} />
              <Route path="/come-si-gioca" element={<ComeSiGiocaPage />} />
              <Route path="/ets" element={<ETSPage />} />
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
