import { useState } from 'react';
import { RotateCw, Target, Users, Zap } from 'lucide-react';

interface RuleStep {
  id: string;
  badge: string;
  title: string;
  summary: string;
  detail: string;
  ballPos: { cx: number; cy: number };
  trailPath: string;
}

const RULE_STEPS: RuleStep[] = [
  {
    id: 'serve',
    badge: '01 • SERVIZIO 360°',
    title: 'Nessun lato fisso, campo circolare totale',
    summary:
      'Si gioca 2 contro 2 attorno a una rete elastica circolare. Dopo il servizio, non esistono metà campo: puoi muoverti e attaccare a 360°.',
    detail:
      'La squadra che serve lancia la palla sulla rete verso gli avversari da almeno 2,13 m di distanza. Dal rimbalzo in poi, il gioco esplode in ogni direzione.',
    ballPos: { cx: 160, cy: 160 },
    trailPath: 'M 72 195 Q 112 120 160 160',
  },
  {
    id: 'touches',
    badge: '02 • MASSIMO 3 TOCCHI',
    title: 'Ricezione, alzata e schiacciata come nel beach volley',
    summary:
      'Proprio come nella pallavolo su sabbia, ogni coppia ha fino a 3 tocchi alternati per controllare la palla e rimetterla sulla rete.',
    detail:
      'Primo tocco per salvare la difesa, secondo tocco per alzare vicino al cerchio, terzo tocco per chiudere il punto con potenza o finta drop-shot.',
    ballPos: { cx: 214, cy: 112 },
    trailPath: 'M 160 160 Q 225 170 236 122 Q 226 105 214 112',
  },
  {
    id: 'spike',
    badge: '03 • RIMBALZO & PUNTO',
    title: 'Se gli avversari non salvano prima che tocchi terra, è punto',
    summary:
      'Colpisci la rete in modo pulito (senza toccare il bordo giallo) e metti in difficoltà la coppia avversaria fino a 15 o 21 punti.',
    detail:
      'Zero pause morte, scambi rapidissimi, riflessi e spirito fair play: bastano dieci minuti per capire le basi e una vita per padroneggiare le finte.',
    ballPos: { cx: 160, cy: 160 },
    trailPath: 'M 214 112 Q 190 124 160 160 Q 126 196 92 224',
  },
];

export function RoundnetCourtDiagram() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = RULE_STEPS[activeIdx];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      {/* Interactive Court SVG Card */}
      <div className="lg:col-span-5">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-emerald-50/75 via-white to-sky-50/75 p-6 sm:p-8 shadow-lg shadow-slate-900/5">
          <div className="flex items-center justify-between mb-4">
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700">
              Schema Tattico 360°
            </span>
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev + 1) % RULE_STEPS.length)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-800 border border-slate-200 shadow-xs hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Prossima fase
            </button>
          </div>

          <div className="relative mx-auto max-w-[300px] aspect-square">
            <svg viewBox="0 0 320 320" className="w-full h-full">
              {/* Outer 360° playing zone */}
              <circle
                cx="160"
                cy="160"
                r="138"
                fill="rgba(16, 185, 129, 0.06)"
                stroke="#cbd5e1"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
              <circle
                cx="160"
                cy="160"
                r="98"
                fill="rgba(255, 225, 53, 0.10)"
                stroke="#94a3b8"
                strokeWidth="1"
                strokeOpacity="0.45"
              />

              {/* Central Roundnet Net */}
              <circle
                cx="160"
                cy="160"
                r="42"
                fill="#0f172a"
                stroke="#ffe135"
                strokeWidth="5"
              />
              {/* Net mesh crosshairs */}
              <path
                d="M126 160H194 M160 126V194 M134 134L186 186 M186 134L134 186"
                stroke="#64748b"
                strokeWidth="1.5"
                opacity="0.7"
              />

              {/* Dynamic Trajectory */}
              <path
                d={current.trailPath}
                fill="none"
                stroke="#059669"
                strokeWidth="3.5"
                strokeDasharray="7 5"
                strokeLinecap="round"
              />

              {/* 4 Players around the net */}
              <g>
                <circle cx="66" cy="202" r="15" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
                <text x="66" y="206" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                  A1
                </text>
                <circle cx="118" cy="70" r="15" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
                <text x="118" y="74" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                  A2
                </text>
              </g>
              <g>
                <circle cx="242" cy="116" r="15" fill="#ffe135" stroke="#0f172a" strokeWidth="2.5" />
                <text x="242" y="120" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="800">
                  B1
                </text>
                <circle cx="204" cy="252" r="15" fill="#ffe135" stroke="#0f172a" strokeWidth="2.5" />
                <text x="204" y="256" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="800">
                  B2
                </text>
              </g>

              {/* Animated Ball Position */}
              <g className="transition-all duration-500">
                <circle
                  cx={current.ballPos.cx}
                  cy={current.ballPos.cy}
                  r="18"
                  fill="rgba(255, 225, 53, 0.4)"
                />
                <circle
                  cx={current.ballPos.cx}
                  cy={current.ballPos.cy}
                  r="9.5"
                  fill="#ffe135"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
              </g>
            </svg>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
              Squadra A
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-slate-900 bg-[#ffe135]" />
              Squadra B
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 border-t-2 border-dashed border-emerald-600" />
              Traiettoria
            </span>
          </div>
        </div>
      </div>

      {/* Stepper Controls + Community Spirit */}
      <div className="lg:col-span-7 space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          {RULE_STEPS.map((step, index) => {
            const active = index === activeIdx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveIdx(index)}
                className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/80 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`block font-mono text-[11px] font-bold tracking-wider ${
                    active ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {step.badge}
                </span>
                <span className="mt-1.5 block font-display text-sm font-bold text-slate-950 leading-snug">
                  {step.id === 'serve'
                    ? 'Servizio 360°'
                    : step.id === 'touches'
                      ? 'Max 3 Tocchi'
                      : 'Schiacciata & Punto'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm">
          <span className="inline-block rounded-full bg-[#ffe135] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-950">
            {current.badge}
          </span>
          <h3 className="mt-3 font-display text-2xl font-bold text-slate-950">
            {current.title}
          </h3>
          <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
            {current.summary}
          </p>
          <p className="mt-2.5 text-sm text-slate-500 leading-relaxed">{current.detail}</p>
        </div>

        {/* Team Pillars */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <Users className="h-5 w-5 text-emerald-600" />
            <h4 className="mt-2.5 font-display text-sm font-bold text-slate-950">
              Aperto a Tutti
            </h4>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Livelli Rookie, Intermediate e Pro separati in allenamento: inizi subito divertendoti.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <Zap className="h-5 w-5 text-amber-500" />
            <h4 className="mt-2.5 font-display text-sm font-bold text-slate-950">
              Zero Attrezzatura
            </h4>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Portiamo noi tutte le reti ufficiali e le palline al Parco Otello Buscherini e in palestra ITAER.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <Target className="h-5 w-5 text-sky-600" />
            <h4 className="mt-2.5 font-display text-sm font-bold text-slate-950">
              Circuito FIR &amp; EURA
            </h4>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Partecipiamo alle tappe ufficiali del Campionato Italiano e ai tornei europei.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
