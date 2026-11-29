import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, ExternalLink, Info, PlayCircle, Target, Users, Zap } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

// ---- Dati statici ------------------------------------------------

const FAQ = [
  {
    domanda: 'Devo avere esperienza sportiva?',
    risposta:
      'Assolutamente no! Il Roundnet è adatto a tutti i livelli. I nostri allenamenti aperti sono pensati per chi non ha mai toccato una rete da Spikeball.',
  },
  {
    domanda: 'Come faccio a provare?',
    risposta:
      'Scrivici in DM su Instagram (@roundnet_forli) o su WhatsApp al 331 621 0121: ti diciamo subito quando scendiamo in campo!',
  },
  {
    domanda: 'Quanto costa partecipare?',
    risposta:
      "La prima prova \u00e8 completamente gratuita. Se poi decidi di continuare, ti daremo tutte le info sull\u2019associazione e sulle quote.",
  },
  {
    domanda: 'Ho bisogno di attrezzatura?',
    risposta:
      'No! Basta presentarsi con scarpe comode (meglio se da ginnastica). La rete, le palle e tutto il materiale sono nostri.',
  },
  {
    domanda: 'Si gioca anche ai tornei ufficiali?',
    risposta:
      'Sì! Partecipiamo a tappe del Campionato Italiano di Roundnet e organizziamo tornei locali aperti a tutti. Trovi tutti i dettagli nella sezione Eventi.',
  },
];

// ---- Componente --------------------------------------------------

export function ComeSiGiocaPage() {
  const { t } = useLanguage();
  return (
    <div>
      {/* HERO */}
      <section className="border-b border-slate-200 bg-gradient-to-br from-white via-emerald-50/40 to-amber-50/30 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-emerald-700 border border-emerald-200">
            <Info className="h-3.5 w-3.5" />
            {t('howto.badge')}
          </span>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-950 leading-tight">
            {t('howto.titlePrefix')}{' '}
            <span className="relative inline-block">
              <span className="relative z-10">Roundnet</span>
              <span
                aria-hidden="true"
                className="absolute bottom-1 left-0 right-0 h-3 -rotate-1 rounded bg-[#ffe135]"
              />
            </span>
            ?
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
            {t('howto.intro')}
          </p>
        </div>
      </section>

      {/* SCHEMA CAMPO */}
      <section className="py-14 sm:py-20 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 items-center">
            {/* GIF animata regole + setup */}
            <div className="flex justify-center">
              <img
                src="./images/come-si-gioca.gif"
                alt="Animazione regole Roundnet: servizio, max 3 tocchi, gioco a 360° e punto"
                className="w-full max-w-[430px] rounded-3xl border border-slate-200 shadow-lg bg-white"
              />
            </div>

            {/* Text */}
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-sky-700 border border-sky-200">
                <Target className="h-3.5 w-3.5" />
                {t('howto.setupBadge')}
              </span>
              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {t('howto.setupTitle')}
              </h2>
              <ul className="mt-5 space-y-3 text-sm sm:text-base text-slate-600">
                <li className="flex items-start gap-3">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t('howto.setup1')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t('howto.setup2')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t('howto.setup3')}</span>
                </li>
                <li className="flex items-start gap-3">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{t('howto.setup4')}</span>
                </li>
              </ul>

              <div className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#ffe135] px-4 py-2.5 font-display text-sm font-bold text-slate-950">
                <Zap className="h-4 w-4" />
                {t('howto.setupPill')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO REGOLE & AZIONI CRAZY */}
      <section className="py-14 sm:py-20 border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-rose-700 border border-rose-200">
              <PlayCircle className="h-3.5 w-3.5" />
              {t('howto.videoBadge')}
            </span>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              {t('howto.videoTitle')}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                title: t('howto.video1Title'),
                subtitle: t('howto.video1Sub'),
                thumb: './images/yt-regole.jpg',
                watchUrl: 'https://www.youtube.com/watch?v=tc1pEqCGWnw',
                badge: 'Rules',
                badgeColor: 'bg-[#ffe135] text-slate-950',
              },
              {
                title: t('howto.video2Title'),
                subtitle: t('howto.video2Sub'),
                thumb: './images/yt-crazy.jpg',
                watchUrl: 'https://www.youtube.com/watch?v=PIWJdzYrjqw',
                badge: 'Highlights',
                badgeColor: 'bg-emerald-500 text-white',
              },
            ].map((video) => (
              <a
                key={video.watchUrl}
                href={video.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                  <img
                    src={video.thumb}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                  />
                  {/* Overlay Play Button YouTube */}
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/25 group-hover:bg-slate-950/40 transition-colors">
                    <div className="flex h-16 w-20 items-center justify-center rounded-2xl bg-red-600 text-white shadow-xl transition-transform duration-300 group-hover:scale-110">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 ml-0.5">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="p-5 flex items-center justify-between gap-3 bg-white border-t border-slate-200">
                  <div className="min-w-0">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${video.badgeColor}`}>
                      {video.badge}
                    </span>
                    <h3 className="mt-1.5 font-display text-base sm:text-lg font-extrabold text-slate-950 truncate">
                      {video.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{video.subtitle}</p>
                  </div>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 group-hover:bg-[#ffe135] group-hover:text-slate-950 transition-colors">
                    <ExternalLink className="h-4 w-4" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* PERCHÉ GIOCARE */}
      <section className="py-14 sm:py-20 border-b border-slate-200 bg-slate-50/40">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-emerald-700 border border-emerald-200">
                <Users className="h-3.5 w-3.5" />
                Perché giocare a Forlì
              </span>
              <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                Uno sport per tutti, un'atmosfera unica
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                Roundnet Forlì nasce dalla passione di un gruppo di amici che volevano portare
                questo sport dinamico e inclusivo in Romagna. Oggi siamo una community in crescita
                che accoglie principianti e agonisti, dai parchi estivi ai palazzetti invernali.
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
                  href="https://www.instagram.com/roundnet_forli/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-display text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  Scrivici su Instagram
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  to="/eventi"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 font-display text-sm font-bold text-slate-900 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
                >
                  Vedi i prossimi eventi
                </Link>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { valore: '360°', desc: 'Spazio di gioco libero', colore: 'text-emerald-600' },
                { valore: '2v2', desc: 'Giocatori per squadra', colore: 'text-sky-600' },
                { valore: '21pt', desc: 'Punti per vincere il set', colore: 'text-amber-600' },
                { valore: 'GRATIS', desc: 'Prima partecipazione', colore: 'text-slate-950' },
              ].map((s) => (
                <div
                  key={s.valore}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-center shadow-xs"
                >
                  <p className={`font-display text-3xl font-extrabold ${s.colore}`}>{s.valore}</p>
                  <p className="mt-1 text-xs text-slate-500 font-medium">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 sm:py-20 bg-slate-50/60">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              Domande frequenti
            </h2>
          </div>

          <div className="space-y-4">
            {FAQ.map((faq) => (
              <div
                key={faq.domanda}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <h3 className="font-display text-base sm:text-lg font-bold text-slate-950">
                  {faq.domanda}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {faq.risposta}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <p className="text-sm text-slate-600">Hai altre domande?</p>
            <a
              href="https://www.instagram.com/roundnet_forli/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-[#ffe135] px-6 py-3 font-display text-sm font-bold text-slate-950 hover:bg-[#facc15] transition-colors"
            >
              Scrivici su @roundnet_forli
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
