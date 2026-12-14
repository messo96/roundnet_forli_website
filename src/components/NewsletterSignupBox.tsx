import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, Sparkles } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAppStore } from '@/store/AppContext';
import { Subscriber } from '@/types';

interface NewsletterSignupBoxProps {
  source?: Subscriber['source'];
  compact?: boolean;
  title?: string;
  subtitle?: string;
}

export function NewsletterSignupBox({
  source = 'home',
  compact = false,
  title,
  subtitle,
}: NewsletterSignupBoxProps) {
  const { t } = useLanguage();
  const { subscribeEmail } = useAppStore();
  const resolvedTitle = title ?? t('nl.title');
  const resolvedSubtitle = subtitle ?? t('nl.subtitle');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{
    type: 'idle' | 'error' | 'success';
    message: string;
  }>({ type: 'idle', message: '' });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await subscribeEmail(email, source);
    if (!res.ok) {
      setStatus({ type: 'error', message: res.message });
      return;
    }
    setStatus({ type: 'success', message: res.message });
    setEmail('');
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/75 shadow-sm ${
        compact ? 'p-6 sm:p-8' : 'p-7 sm:p-10 lg:p-12'
      }`}
    >
      {/* Decorative court shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#ffe135]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full border-2 border-emerald-300/35"
      />

      <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#ffe135] px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-xs">
            <Sparkles className="h-3.5 w-3.5" />
            {t('nl.badge')}
          </div>
          <h2
            className={`mt-3 font-display font-extrabold tracking-tight text-slate-950 ${
              compact ? 'text-2xl sm:text-3xl' : 'text-2xl sm:text-4xl'
            }`}
          >
            {resolvedTitle}
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
            {resolvedSubtitle}
          </p>
        </div>

        <div className="lg:col-span-5">
          {status.type === 'success' ? (
            <div className="animate-pop-in rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-left shadow-xs">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-base font-bold text-slate-950">
                    Sei dentro la lista!
                  </p>
                  <p className="mt-1 text-sm text-emerald-900">{status.message}</p>
                  <button
                    type="button"
                    onClick={() => setStatus({ type: 'idle', message: '' })}
                    className="mt-3 text-xs font-bold text-emerald-900 hover:underline cursor-pointer"
                  >
                    Iscrivi un altro indirizzo
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <label htmlFor={`newsletter-email-${source}`} className="sr-only">
                Indirizzo email
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                  <input
                    id={`newsletter-email-${source}`}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={t('nl.placeholder')}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status.type === 'error') {
                        setStatus({ type: 'idle', message: '' });
                      }
                    }}
                    className="w-full rounded-2xl border border-slate-300 bg-white py-3.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#ffe135] px-5 py-3.5 font-display text-sm font-bold text-slate-950 hover:bg-[#facc15] active:scale-[0.98] transition-all cursor-pointer shadow-sm"
                >
                  Iscriviti
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {status.type === 'error' && (
                <p role="alert" className="text-xs font-semibold text-rose-600 pl-1">
                  {status.message}
                </p>
              )}
              <p className="text-[11px] text-slate-700 pl-1">
                Solo comunicazioni sportive di Roundnet Forlì. Disiscrizione in qualsiasi momento.{' '}
                Iscrivendoti accetti la{' '}
                <Link to="/privacy#dati" className="font-bold text-emerald-900 underline underline-offset-2">
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
