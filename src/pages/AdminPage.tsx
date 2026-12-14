import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Images,
  Loader2,
  Lock,
  LogOut,
  Newspaper,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { AdminCollectionsTab } from '@/components/admin/AdminCollectionsTab';
import { AdminEventsTab } from '@/components/admin/AdminEventsTab';
import { AdminNewsletterTab } from '@/components/admin/AdminNewsletterTab';
import { AdminETSTab } from '@/components/admin/AdminETSTab';
import { useAppStore } from '@/store/AppContext';
import { ALLOWED_ADMIN_EMAIL, isNewsletterApiConfigured } from '@/utils/newsletterApi';

function GoogleLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

type AdminTab = 'events' | 'newsletter' | 'collections' | 'ets';

export function AdminPage() {
  const {
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    events,
    posts,
    collections,
    subscribers,
    storageWarning,
    clearStorageWarning,
    resetDemoData,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('events');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleGoogleLogin = async () => {
    setLoginError(null);
    setIsSigningIn(true);
    try {
      const res = await loginAdmin();
      if (!res.ok) {
        setLoginError(
          res.message ?? `Accesso consentito solo con Google (${ALLOWED_ADMIN_EMAIL}).`,
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-900/5">
          <div className="flex flex-col items-center text-center">
            <div className="h-16 w-16 overflow-hidden rounded-2xl border-2 border-white bg-black p-1 shadow-md ring-1 ring-slate-200">
              <img
                src="/logo-roundnet-forli.jpg"
                alt="Roundnet Forlì"
                className="h-full w-full rounded-xl object-cover"
              />
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-900 border border-emerald-200">
              <Lock className="h-3.5 w-3.5" />
              Area Riservata
            </span>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Accesso Redazione Admin
            </h1>
            <p className="mt-1.5 text-sm text-slate-700">
              Accesso riservato esclusivamente all&apos;account Google{' '}
              <span className="font-mono font-bold text-slate-950">{ALLOWED_ADMIN_EMAIL}</span>.
            </p>
          </div>

          <div className="mt-7 space-y-4">
            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSigningIn}
              className="w-full inline-flex items-center justify-center gap-3 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 font-display text-sm font-bold text-slate-950 hover:border-slate-400 hover:bg-slate-50 active:scale-[0.99] transition-all cursor-pointer shadow-sm disabled:opacity-60"
            >
              {isSigningIn ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-800" />
                  Accesso Google in corso...
                </>
              ) : (
                <>
                  <GoogleLogo className="h-5 w-5" />
                  Accedi con Google ({ALLOWED_ADMIN_EMAIL})
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Top Dashboard Bar */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-emerald-50/40 to-sky-50/40 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-800 border border-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Sessione Admin Attiva
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Pannello Gestionale Roundnet Forlì
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Ogni modifica viene salvata e riflessa istantaneamente sul sito pubblico.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isNewsletterApiConfigured() && (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ripristina Dati Demo
              </button>
            )}

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:border-slate-400 transition-colors"
            >
              Vedi Sito
            </Link>

            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 border border-rose-200 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Esci
            </button>
          </div>
        </div>

        {/* Quick Telemetry */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200/80 pt-5">
          <div className="rounded-2xl bg-white px-3.5 py-3 border border-slate-200 shadow-2xs">
            <p className="font-mono text-[10px] sm:text-xs font-semibold uppercase text-slate-600">
              Eventi
            </p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-emerald-800">
              {events.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-3.5 py-3 border border-slate-200 shadow-2xs">
            <p className="font-mono text-[10px] sm:text-xs font-semibold uppercase text-slate-600">
              Post Newsletter
            </p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-slate-950">
              {posts.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-3.5 py-3 border border-slate-200 shadow-2xs">
            <p className="font-mono text-[10px] sm:text-xs font-semibold uppercase text-slate-600">
              Collezioni Foto
            </p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-slate-950">
              {collections.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-3.5 py-3 border border-slate-200 shadow-2xs">
            <p className="font-mono text-[10px] sm:text-xs font-semibold uppercase text-slate-600">
              Iscritti Email
            </p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-slate-950">
              {subscribers.length}
            </p>
          </div>
        </div>

        {/* Mobile-Friendly Tabs Switcher */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 rounded-2xl bg-white p-1.5 border border-slate-200 shadow-2xs lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 px-3 font-display text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'events'
                ? 'bg-[#ffe135] text-slate-950 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
            }`}
          >
            <Calendar className="h-4 w-4 shrink-0" />
            <span>Gestione Eventi</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('newsletter')}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 px-3 font-display text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'newsletter'
                ? 'bg-[#ffe135] text-slate-950 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
            }`}
          >
            <Newspaper className="h-4 w-4 shrink-0" />
            <span>Newsletter &amp; Iscritti</span>
            <span
              className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                activeTab === 'newsletter'
                  ? 'bg-slate-950/10 text-slate-950'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Users className="h-3 w-3" />
              {subscribers.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('collections')}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 px-3 font-display text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'collections'
                ? 'bg-[#ffe135] text-slate-950 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
            }`}
          >
            <Images className="h-4 w-4 shrink-0" />
            <span>Collezioni Foto</span>
            <span
              className={`hidden sm:inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] ${
                activeTab === 'collections'
                  ? 'bg-slate-950/10 text-slate-950'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {collections.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ets')}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 px-3 font-display text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'ets'
                ? 'bg-[#ffe135] text-slate-950 shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
            }`}
          >
            <Trophy className="h-4 w-4 shrink-0" />
            <span>ETS Forlì</span>
          </button>
        </div>
      </div>

      {storageWarning && (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-medium text-amber-900">
          <span>{storageWarning}</span>
          <button
            type="button"
            onClick={clearStorageWarning}
            className="font-bold underline cursor-pointer shrink-0"
          >
            Chiudi
          </button>
        </div>
      )}

      {/* Active Tab Content */}
      <div className="mt-8">
        {activeTab === 'events'
          ? <AdminEventsTab />
          : activeTab === 'newsletter'
            ? <AdminNewsletterTab />
            : activeTab === 'collections'
              ? <AdminCollectionsTab />
              : <AdminETSTab />}
      </div>

      <ConfirmModal
        isOpen={showResetConfirm}
        title="Ripristinare i dati iniziali?"
        description="Questa azione riporterà eventi, post newsletter e lista iscritti ai valori demo pre-caricati, sostituendo eventuali modifiche locali."
        confirmLabel="Ripristina dati demo"
        danger={false}
        onCancel={() => setShowResetConfirm(false)}
        onConfirm={() => {
          resetDemoData();
          setShowResetConfirm(false);
        }}
      />
    </div>
  );
}
