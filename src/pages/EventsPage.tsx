import { useMemo, useState } from 'react';
import { CalendarCheck2, History, Search, Trophy } from 'lucide-react';
import { EventCard } from '@/components/EventCard';
import { useLanguage } from '@/i18n/LanguageContext';
import { useAppStore } from '@/store/AppContext';
import { EventCategory } from '@/types';
import { isUpcomingEvent } from '@/utils/formatters';

type CategoryFilter = 'tutti' | EventCategory;

export function EventsPage() {
  const { t } = useLanguage();
  const { events } = useAppStore();
  const [category, setCategory] = useState<CategoryFilter>('tutti');
  const [query, setQuery] = useState('');

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    const filtered = events.filter((ev) => {
      if (category !== 'tutti' && ev.category !== category) return false;
      if (!cleanQuery) return true;
      return (
        ev.title.toLowerCase().includes(cleanQuery) ||
        ev.description.toLowerCase().includes(cleanQuery) ||
        (ev.location ?? '').toLowerCase().includes(cleanQuery)
      );
    });

    const upcoming = filtered
      .filter((ev) => isUpcomingEvent(ev.date))
      .sort((a, b) => a.date.localeCompare(b.date));

    const past = filtered
      .filter((ev) => !isUpcomingEvent(ev.date))
      .sort((a, b) => b.date.localeCompare(a.date));

    return { upcomingEvents: upcoming, pastEvents: past };
  }, [events, category, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-emerald-900 border border-emerald-200">
          <Trophy className="h-3.5 w-3.5" />
          {t('events.badge')}
        </span>
        <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
          {t('events.title')}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          {t('events.subtitle')}
        </p>
      </div>

      {/* Filters & Search */}
      <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 sm:p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'tutti', label: t('events.all') },
              { id: 'tornei', label: t('events.tournaments') },
              { id: 'allenamenti', label: t('events.trainings') },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                category === item.id
                  ? 'bg-[#ffe135] text-slate-950 shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('events.search')}
            aria-label="Cerca evento"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Prossimi Eventi */}
      <section className="mt-12">
        <div className="flex items-center gap-3 mb-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ffe135] text-slate-950 shadow-xs">
            <CalendarCheck2 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-950">
              Prossimi Eventi{' '}
              <span className="ml-1 font-mono text-base text-emerald-800">
                ({upcomingEvents.length})
              </span>
            </h2>
            <p className="text-xs text-slate-700">Ordinati dal più vicino</p>
          </div>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-700">
            Nessun evento futuro trovato per i filtri selezionati.
          </div>
        )}
      </section>

      {/* Eventi Passati */}
      <section className="mt-16">
        <div className="flex items-center gap-3 mb-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 border border-slate-200">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-950">
              Eventi Passati{' '}
              <span className="ml-1 font-mono text-base text-slate-700">
                ({pastEvents.length})
              </span>
            </h2>
            <p className="text-xs text-slate-700">Archivio storico, foto e recap dei tornei</p>
          </div>
        </div>

        {pastEvents.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pastEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-700">
            Nessun evento passato corrispondente alla ricerca.
          </div>
        )}
      </section>
    </div>
  );
}
