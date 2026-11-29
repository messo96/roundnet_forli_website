import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Users } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

export function WhyPlayInForliSection({
  className = 'bg-slate-50/40',
}: {
  className?: string;
}) {
  const { t } = useLanguage();

  return (
    <section className={`py-14 sm:py-20 border-b border-slate-200 ${className}`}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-emerald-700 border border-emerald-200">
              <Users className="h-3.5 w-3.5" />
              {t('howto.whyBadge')}
            </span>
            <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t('howto.whyTitle')}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              {t('howto.whyText')}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
              {[
                'Allenamenti aperti a tutti i livelli',
                'Attrezzatura sempre disponibile (gratis)',
                'Partecipazione ai tornei ufficiali italiani',
                'Community attiva su Instagram e TikTok',
                'Prima prova completamente gratuita',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="h-5 w-5 shrink-0 rounded-full bg-[#ffe135] flex items-center justify-center">
                    <ChevronRight className="h-3 w-3 text-slate-950" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="https://ig.me/m/roundnet_forli"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-display text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
              >
                {t('hero.contactIg')}
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/eventi"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 font-display text-sm font-bold text-slate-900 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
              >
                {t('hero.ctaEvents')}
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { valore: '360°', desc: 'Spazio di gioco libero', colore: 'text-emerald-600' },
              { valore: '2v2', desc: 'Giocatori per squadra', colore: 'text-sky-600' },
              { valore: '15 / 21pt', desc: 'Punti per vincere il set', colore: 'text-amber-600' },
              { valore: 'GRATIS', desc: 'Prima partecipazione', colore: 'text-slate-950' },
            ].map((s) => (
              <div
                key={s.valore}
                className="rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-xs"
              >
                <p className={`font-display text-3xl font-extrabold ${s.colore}`}>{s.valore}</p>
                <p className="mt-1 text-xs text-slate-500 font-medium">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
