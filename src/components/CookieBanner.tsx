import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  setCookieConsent,
  useCookieConsent,
} from '@/utils/cookieConsent';

export function CookieBanner() {
  const { t } = useLanguage();
  const consent = useCookieConsent();
  const [reopened, setReopened] = useState(false);
  const acceptRef = useRef<HTMLButtonElement>(null);

  const visible = consent === null || reopened;

  useEffect(() => {
    const onOpen = () => setReopened(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (reopened) acceptRef.current?.focus();
  }, [reopened]);

  if (!visible) return null;

  const choose = (value: 'all' | 'necessary') => {
    setCookieConsent(value);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-text"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-3xl border border-slate-300 bg-white p-5 shadow-2xl shadow-slate-900/20 sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ffe135] text-slate-950">
          <Cookie className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="cookie-banner-title" className="font-display text-lg font-extrabold text-slate-950">
            {t('cookie.title')}
          </h2>
          <p id="cookie-banner-text" className="mt-1.5 text-sm leading-relaxed text-slate-800">
            {t('cookie.text')}{' '}
            <Link
              to="/cookie"
              className="font-bold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
            >
              {t('footer.cookie')}
            </Link>{' '}
            ·{' '}
            <Link
              to="/privacy"
              className="font-bold text-emerald-900 underline underline-offset-2 hover:text-emerald-950"
            >
              {t('footer.privacy')}
            </Link>
          </p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              ref={acceptRef}
              type="button"
              onClick={() => choose('all')}
              className="inline-flex items-center justify-center rounded-2xl bg-[#ffe135] px-5 py-3 font-display text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-[#facc15] cursor-pointer"
            >
              {t('cookie.accept')}
            </button>
            <button
              type="button"
              onClick={() => choose('necessary')}
              className="inline-flex items-center justify-center rounded-2xl border border-slate-400 bg-white px-5 py-3 font-display text-sm font-bold text-slate-950 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              {t('cookie.necessary')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
