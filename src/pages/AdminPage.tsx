import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Newspaper,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { AdminEventsTab } from '@/components/admin/AdminEventsTab';
import { AdminNewsletterTab } from '@/components/admin/AdminNewsletterTab';
import { useAppStore } from '@/store/AppContext';

type AdminTab = 'events' | 'newsletter';

export function AdminPage() {
  const {
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    events,
    posts,
    subscribers,
    storageWarning,
    clearStorageWarning,
    resetDemoData,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('events');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(username, password);
    if (!ok) {
      setLoginError(
        'Credenziali non valide. Usa le credenziali demo indicate nel box sottostante.',
      );
      return;
    }
    setLoginError(null);
  };

  const fillDemoCredentials = () => {
    setUsername('admin@roundnetforli.it');
    setPassword('forli2026');
    setLoginError(null);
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

            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-800 border border-emerald-200">
              <Lock className="h-3.5 w-3.5" />
              Area Riservata
            </span>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Accesso Redazione Admin
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Gestisci eventi, gallerie multimediali, articoli e iscritti da desktop o smartphone.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Email o Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin@roundnetforli.it"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-4 pr-11 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Nascondi password' : 'Mostra password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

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
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ffe135] px-5 py-3.5 font-display text-sm font-bold text-slate-950 hover:bg-[#facc15] active:scale-[0.99] transition-all cursor-pointer shadow-sm"
            >
              <KeyRound className="h-4 w-4" />
              Accedi alla Dashboard
            </button>
          </form>

          {/* Test Credentials Card */}
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono font-bold uppercase tracking-wider text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Credenziali Demo Test
              </span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="rounded-lg bg-white border border-emerald-300 px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
              >
                Compila automatico
              </button>
            </div>
            <div className="mt-2.5 space-y-1 font-mono text-slate-700">
              <p>
                User: <span className="font-bold text-slate-950">admin@roundnetforli.it</span> (o{' '}
                <span className="font-bold text-slate-950">admin</span>)
              </p>
              <p>
                Pass: <span className="font-bold text-slate-950">forli2026</span>
              </p>
            </div>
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
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ripristina Dati Demo
            </button>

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
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-200/80 pt-5">
          <div className="rounded-2xl bg-white px-3.5 py-3 border border-slate-200 shadow-2xs">
            <p className="font-mono text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
              Eventi
            </p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-emerald-600">
              {events.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-3.5 py-3 border border-slate-200 shadow-2xs">
            <p className="font-mono text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
              Post Newsletter
            </p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-slate-950">
              {posts.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-3.5 py-3 border border-slate-200 shadow-2xs">
            <p className="font-mono text-[10px] sm:text-xs font-semibold uppercase text-slate-500">
              Iscritti Email
            </p>
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-slate-950">
              {subscribers.length}
            </p>
          </div>
        </div>

        {/* Mobile-Friendly Tabs Switcher */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 rounded-2xl bg-white p-1.5 border border-slate-200 shadow-2xs">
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
        {activeTab === 'events' ? <AdminEventsTab /> : <AdminNewsletterTab />}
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
