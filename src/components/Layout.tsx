import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { CookieBanner } from '@/components/CookieBanner';
import { openCookieSettings } from '@/utils/cookieConsent';
import { LANGUAGES, TranslationKey, useLanguage } from '@/i18n/LanguageContext';

const NAV_LINKS: { to: string; key: TranslationKey }[] = [
  { to: '/', key: 'nav.home' },
  { to: '/eventi', key: 'nav.events' },
  { to: '/galleria', key: 'nav.gallery' },
  { to: '/newsletter', key: 'nav.newsletter' },
  { to: '/come-si-gioca', key: 'nav.howToPlay' },
  { to: '/ets', key: 'nav.ets' },
];

function InstagramIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.26 8.26 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.14z" />
    </svg>
  );
}

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 overflow-x-clip">
      {/* WCAG 2.4.1: Skip Link per navigazione da tastiera e screen reader */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#ffe135] focus:px-4 focus:py-2.5 focus:font-display focus:text-sm focus:font-bold focus:text-slate-950 focus:shadow-xl"
      >
        Salta al contenuto principale
      </a>

      {/* Sticky Minimalist Fresh Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/85 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 sm:h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-3 min-w-0">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-black p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[-2deg]">
              <img
                src="/logo-roundnet-forli.jpg"
                alt="Logo ufficiale Roundnet Forlì"
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-slate-950 flex items-center gap-1.5">
                <span>ROUNDNET</span>
                <span className="rounded-md bg-[#ffe135] px-1.5 py-0.5 text-slate-950">
                  FORLÌ
                </span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation + Language Flags */}
          <div className="hidden md:flex items-center gap-3">
            <nav aria-label="Navigazione principale" className="flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `rounded-full px-3.5 py-2 text-sm font-bold transition-all ${link.to === '/ets' ? 'ets-nav-link' : ''} ${isActive
                      ? 'bg-[#ffe135] text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                    }`
                  }
                >
                  {t(link.key)}
                </NavLink>
              ))}
            </nav>

            {/* Flag Language Switcher */}
            <div
              role="group"
              aria-label="Seleziona lingua"
              className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50/90 p-1 shadow-xs"
            >
              {LANGUAGES.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLang(item.code)}
                    title={item.label}
                    aria-label={item.label}
                    aria-pressed={active}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-base leading-none transition-all cursor-pointer ${active
                      ? 'bg-[#ffe135] shadow-xs scale-105 ring-1 ring-slate-900/10'
                      : 'opacity-65 hover:opacity-100 hover:bg-white'
                      }`}
                  >
                    {item.flag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Flag Switcher + Hamburger Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <div
              role="group"
              aria-label="Seleziona lingua"
              className="flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50 p-0.5"
            >
              {LANGUAGES.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLang(item.code)}
                    title={item.label}
                    aria-label={item.label}
                    aria-pressed={active}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-sm leading-none transition-all cursor-pointer ${active ? 'bg-[#ffe135] shadow-xs' : 'opacity-60'
                      }`}
                  >
                    {item.flag}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-900 hover:border-emerald-400 hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white/98 px-4 pb-6 pt-4 shadow-lg animate-pop-in">
            <nav className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-base font-bold transition-colors ${link.to === '/ets' ? 'ets-nav-link' : ''} ${isActive
                      ? 'bg-[#ffe135] text-slate-950 shadow-sm'
                      : 'bg-slate-50 text-slate-800 hover:bg-slate-100'
                    }`
                  }
                >
                  {t(link.key)}
                  <ArrowUpRight className="h-4 w-4 opacity-60" />
                </NavLink>
              ))}
            </nav>

            <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-5">
              <a
                href="https://www.instagram.com/roundnet_forli/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-900"
              >
                <InstagramIcon className="h-4 w-4 text-emerald-800" />
                Instagram
              </a>
              <a
                href="https://www.tiktok.com/@roundnet_forli"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-900"
              >
                <TikTokIcon className="h-4 w-4 text-emerald-800" />
                TikTok
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      {/* Structured Fresh Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-4">
              <Link to="/" className="inline-flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-2xl border border-slate-200 bg-black p-1 shadow-md">
                  <img
                    src="/logo-roundnet-forli.jpg"
                    alt="Roundnet Forlì"
                    className="h-full w-full rounded-xl object-cover"
                  />
                </div>
                <div>
                  <p className="font-display text-lg font-extrabold tracking-tight text-slate-950">
                    ROUNDNET <span className="text-emerald-800">FORLÌ</span>
                  </p>
                </div>
              </Link>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href="https://www.instagram.com/roundnet_forli/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#ffe135] hover:bg-[#ffe135]"
                >
                  <InstagramIcon className="h-4 w-4 text-emerald-800 group-hover:text-slate-950 transition-colors" />
                  @roundnet_forli
                </a>
                <a
                  href="https://www.tiktok.com/@roundnet_forli"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#ffe135] hover:bg-[#ffe135]"
                >
                  <TikTokIcon className="h-4 w-4 text-emerald-800 group-hover:text-slate-950 transition-colors" />
                  TikTok
                </a>
                <a
                  href="https://wa.me/393316210121"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#ffe135] hover:bg-[#ffe135]"
                >
                  <span className="text-emerald-800 font-bold group-hover:text-slate-950 transition-colors text-base leading-none">💬</span>
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-900">
                {t('footer.explore')}
              </h3>
              <ul className="mt-4 space-y-2 text-sm font-medium">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-slate-600 hover:text-emerald-900 transition-colors"
                    >
                      {t(link.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="md:col-span-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-900">
                {t('footer.tryTitle')}
              </h3>
              <p className="mt-3 text-sm text-slate-600">
                {t('footer.tryText')}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href="https://ig.me/m/roundnet_forli"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-emerald-900 transition-colors"
                >
                  <InstagramIcon className="h-4 w-4 text-emerald-800" />
                  {t('footer.dmIg')}
                </a>
                <a
                  href="https://wa.me/393316210121"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-emerald-900 transition-colors"
                >
                  <span className="text-lg leading-none">💬</span>
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* ---- SPONSOR ---- */}
          <div className="mt-10 border-t border-slate-200 pt-8">
            <p className="text-center font-mono text-[11px] font-bold uppercase tracking-widest text-slate-600 mb-5">
              {t('footer.sponsors')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://www.instagram.com/citycar.forli/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="City Car Forlì su Instagram"
                className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-2.5 shadow-xs h-16 min-w-[150px] hover:-translate-y-0.5 hover:border-[#ffe135] hover:shadow-md transition-all"
              >
                <img
                  src="/images/sponsors/citycar.png"
                  alt="City Car Forlì"
                  className="h-11 w-auto max-w-[160px] object-contain"
                />
              </a>
              <a
                href="https://www.instagram.com/biondini_viaggi/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Biondini Viaggi su Instagram"
                className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-2.5 shadow-xs h-16 min-w-[150px] hover:-translate-y-0.5 hover:border-[#ffe135] hover:shadow-md transition-all"
              >
                <img
                  src="/images/sponsors/biondini-viaggi.png"
                  alt="Biondini Viaggi"
                  className="h-10 w-auto max-w-[180px] object-contain"
                />
              </a>
              <a
                href="mailto:rdnforli@gmail.com?subject=Richiesta%20Sponsor%20Roundnet%20Forl%C3%AC"
                className="group flex items-center justify-center rounded-2xl border border-dashed border-slate-400 bg-slate-50 px-6 py-3 min-w-[130px] h-16 hover:border-emerald-600 hover:bg-emerald-50/70 transition-colors cursor-pointer"
              >
                <span className="text-xs font-semibold text-slate-700 group-hover:text-emerald-800 transition-colors">
                  {t('footer.becomeSponsor')}
                </span>
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-600">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
              <p>© {new Date().getFullYear()} Roundnet Forlì.</p>
              <Link to="/privacy" className="font-semibold underline underline-offset-2 hover:text-emerald-900">
                {t('footer.privacy')}
              </Link>
              <Link to="/cookie" className="font-semibold underline underline-offset-2 hover:text-emerald-900">
                {t('footer.cookie')}
              </Link>
              <button
                type="button"
                onClick={openCookieSettings}
                className="font-semibold underline underline-offset-2 hover:text-emerald-900 cursor-pointer"
              >
                {t('footer.cookiePrefs')}
              </button>
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider">
              Made by Gio
            </p>
          </div>
        </div>
      </footer>
      <CookieBanner />
    </div>
  );
}
