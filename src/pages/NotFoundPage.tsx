import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, RotateCcw } from 'lucide-react';
import { Lang, useLanguage } from '@/i18n/LanguageContext';

const CALLS: Record<Lang, string[]> = {
  it: [
    'RIM! Ha preso il bordo giallo della rete — punto agli avversari!',
    'POCKET! Rimbalzo illegale, questa pagina si è incastrata nel cerchio.',
    'HINDER! Qualcuno ha bloccato la strada verso questo link.',
    'DOPPIO RIMBALZO! La pagina ha toccato la rete due volte ed è sparita.',
    'FALLO DI SERVIZIO! Eri troppo vicino alla rete (< 2m).',
  ],
  en: [
    'RIM! It clipped the yellow rim — point to the other team!',
    'POCKET! Weird bounce, this page got stuck on the edge.',
    'HINDER! Someone blocked your path to this URL.',
    'DOUBLE BOUNCE! The page hit the net twice and vanished.',
    'SERVICE FAULT! You were standing too close to the net.',
  ],
  fr: [
    'RIM ! Elle a touché le bord jaune du filet — point adverse !',
    'POCKET ! Rebond bizarre, cette page est restée coincée sur le rebord.',
    'HINDER ! Quelqu’un a bloqué le passage vers ce lien.',
    'DOUBLE REBOND ! La page a touché le filet deux fois.',
    'FAUTE DE SERVICE ! Tu étais trop près du filet.',
  ],
  de: [
    'RIM! Voll auf den gelben Rahmen — Punkt für die Gegner!',
    'POCKET! Komischer Absprung, diese Seite klemmt am Netzrand.',
    'HINDER! Jemand stand dir auf dem Weg zu diesem Link im Weg.',
    'DOPPEL-BOUNCE! Zweimal aufs Netz getippt und weg war die Seite.',
    'AUFSCHLAGFEHLER! Du standst zu nah am Netz.',
  ],
};

const COPY: Record<
  Lang,
  {
    badge: string;
    title: string;
    subtitle: string;
    retry: string;
    home: string;
    events: string;
    scoreboard: string;
  }
> = {
  it: {
    badge: 'ERRORE 404 · RIM SHOT',
    title: 'Bordo! Palla fuori campo!',
    subtitle:
      'Hai provato un cut impossibile o un tuffo disperato, ma questa pagina è finita sotto la rete.',
    retry: 'Riprova il servizio',
    home: 'Torna alla Home',
    events: 'Prossimi eventi',
    scoreboard: '4 - 0 - 4',
  },
  en: {
    badge: 'ERROR 404 · RIM SHOT',
    title: 'Rim! Ball out of bounds!',
    subtitle:
      'You went for an impossible cut or a heroic dive, but this page rolled right under the net.',
    retry: 'Replay serve',
    home: 'Back to Home',
    events: 'Upcoming events',
    scoreboard: '4 - 0 - 4',
  },
  fr: {
    badge: 'ERREUR 404 · RIM SHOT',
    title: 'Bord ! Balle hors-jeu !',
    subtitle:
      'Tu as tenté un cut impossible ou un plongeon fou, mais cette page est passée sous le filet.',
    retry: 'Rejouer le service',
    home: 'Retour à l’accueil',
    events: 'Prochains événements',
    scoreboard: '4 - 0 - 4',
  },
  de: {
    badge: 'FEHLER 404 · RIM SHOT',
    title: 'Rahmen! Ball im Aus!',
    subtitle:
      'Ein unmöglicher Cut oder ein wilder Hechtsprung — leider ist diese Seite unter dem Netz gelandet.',
    retry: 'Aufschlag wiederholen',
    home: 'Zur Startseite',
    events: 'Nächste Events',
    scoreboard: '4 - 0 - 4',
  },
};

export function NotFoundPage() {
  const { lang } = useLanguage();
  const [callIndex, setCallIndex] = useState(0);
  const tCopy = COPY[lang] ?? COPY.it;
  const calls = CALLS[lang] ?? CALLS.it;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-20 text-center">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-b from-white via-emerald-50/35 to-amber-50/40 p-7 sm:p-10 shadow-sm">
        {/* Top Scoreboard Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-rose-700">
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
          {tCopy.badge}
        </div>

        {/* Fun Roundnet Rim-Shot SVG Illustration */}
        <div className="mx-auto my-6 w-full max-w-[280px]">
          <svg
            viewBox="0 0 320 180"
            className="w-full h-auto drop-shadow-sm"
            role="img"
            aria-label="Rim shot Roundnet 404"
          >
            {/* Ground shadow */}
            <ellipse cx="160" cy="154" rx="95" ry="12" fill="#e2e8f0" />

            {/* Spikeball Net (tilted perspective) */}
            <ellipse cx="160" cy="132" rx="76" ry="22" fill="#fef9c3" stroke="#eab308" strokeWidth="7" />
            <ellipse cx="160" cy="132" rx="60" ry="15" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
            {/* Net legs */}
            <line x1="92" y1="138" x2="88" y2="152" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="228" y1="138" x2="232" y2="152" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            <line x1="160" y1="152" x2="160" y2="160" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />

            {/* Trajectory hitting the RIM! */}
            <path
              d="M 35 45 Q 72 78 90 124"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeDasharray="5 5"
            />
            <path
              d="M 90 124 Q 155 15 268 48"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
              strokeDasharray="5 5"
            />

            {/* Impact star on the yellow rim */}
            <polygon
              points="90,112 94,120 103,120 96,125 98,134 90,129 82,134 84,125 77,120 86,120"
              fill="#ef4444"
            />
            <text
              x="90"
              y="104"
              textAnchor="middle"
              fill="#ef4444"
              fontFamily="monospace"
              fontSize="11"
              fontWeight="bold"
            >
              RIM!
            </text>

            {/* Flying Yellow Ball */}
            <g className="animate-float-ball">
              <circle cx="272" cy="48" r="14" fill="#ffe135" stroke="#ca8a04" strokeWidth="2.5" />
              <path d="M 262 43 Q 272 52 282 43" fill="none" stroke="#ca8a04" strokeWidth="1.5" />
            </g>

            {/* 404 Scoreboard */}
            <rect x="120" y="12" width="80" height="30" rx="10" fill="#0f172a" />
            <text
              x="160"
              y="32"
              textAnchor="middle"
              fill="#ffe135"
              fontFamily="monospace"
              fontSize="14"
              fontWeight="bold"
            >
              {tCopy.scoreboard}
            </text>
          </svg>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
          {tCopy.title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm sm:text-base text-slate-600 leading-relaxed">
          {tCopy.subtitle}
        </p>

        {/* Interactive Referee Call Box */}
        <div
          aria-live="polite"
          className="mx-auto mt-6 max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <p className="font-mono text-xs font-bold text-slate-800">{calls[callIndex]}</p>
          <button
            type="button"
            onClick={() => setCallIndex((i) => (i + 1) % calls.length)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 font-mono text-[11px] font-bold text-slate-700 hover:bg-[#ffe135] hover:text-slate-950 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {tCopy.retry}
          </button>
        </div>

        {/* Navigation CTAs */}
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#ffe135] px-6 py-3.5 font-display text-sm font-bold text-slate-950 shadow-sm hover:bg-[#facc15] hover:-translate-y-0.5 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            {tCopy.home}
          </Link>
          <Link
            to="/eventi"
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 font-display text-sm font-bold text-slate-900 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
          >
            <Calendar className="h-4 w-4" />
            {tCopy.events}
          </Link>
        </div>
      </div>
    </div>
  );
}
