import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Languages,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { ResolvedImage } from '@/components/ResolvedMedia';
import { MediaAttachmentsEditor } from '@/components/admin/MediaAttachmentsEditor';
import { EventInput, useAppStore } from '@/store/AppContext';
import { EventCategory, EventItem, MediaItem } from '@/types';
import {
  formatItalianDate,
  getTodayIsoDate,
  isUpcomingEvent,
} from '@/utils/formatters';
import { processUploadedImage } from '@/utils/mediaStorage';
import { translateAllLanguages } from '@/utils/translator';

const PRESET_EVENT_LOGOS = [
  { label: 'Logo Forlì', url: './logo-roundnet-forli.jpg' },
  { label: 'Summer Spike', url: './images/events/summer-spike-2026.svg' },
  { label: 'Parco Buscherini', url: './images/events/allenamento-parco.svg' },
  { label: 'FIR Tour', url: './images/events/campionato-italiano.svg' },
  { label: 'Winter Cup', url: './images/events/winter-indoor-cup.svg' },
];

interface FormState {
  title: string;
  date: string;
  time: string;
  location: string;
  category: EventCategory;
  description: string;
  logoUrl: string;
  media: MediaItem[];
}

function createEmptyForm(): FormState {
  return {
    title: '',
    date: getTodayIsoDate(),
    time: '15:00',
    location: 'Parco Otello Buscherini, Forlì',
    category: 'tornei',
    description: '',
    logoUrl: './logo-roundnet-forli.jpg',
    media: [],
  };
}

export function AdminEventsTab() {
  const { events, createEvent, updateEvent, deleteEvent } = useAppStore();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(createEmptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setFormErrors({});
  };

  const startEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      date: ev.date,
      time: ev.time ?? '',
      location: ev.location ?? '',
      category: ev.category,
      description: ev.description,
      logoUrl: ev.logoUrl,
      media: ev.media,
    });
    setFormErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processUploadedImage(file, 640, 0.88);
      setForm((prev) => ({ ...prev, logoUrl: dataUrl }));
      setFormErrors((prev) => ({ ...prev, logoUrl: undefined }));
    } catch {
      setFormErrors((prev) => ({
        ...prev,
        logoUrl: 'Impossibile leggere il file immagine del logo.',
      }));
    } finally {
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (!form.title.trim()) errors.title = 'Il titolo dell’evento è obbligatorio.';
    if (!form.date) errors.date = 'Seleziona una data valida.';
    if (!form.description.trim()) errors.description = 'Inserisci una descrizione.';
    if (!form.logoUrl.trim()) errors.logoUrl = 'Carica o seleziona un logo per l’evento.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    let translations: EventItem['translations'];
    let translationNote = '';

    if (autoTranslate) {
      setIsTranslating(true);
      try {
        const res = await translateAllLanguages({
          title: form.title,
          body: form.description,
        });
        translations = {
          en: { title: res.en.title, description: res.en.body },
          fr: { title: res.fr.title, description: res.fr.body },
          de: { title: res.de.title, description: res.de.body },
        };
        translationNote = ' + tradotto in EN/FR/DE';
      } catch {
        translationNote = ' (traduzione automatica non riuscita: verifica connessione)';
      } finally {
        setIsTranslating(false);
      }
    }

    const payload: EventInput = {
      title: form.title,
      date: form.date,
      time: form.time,
      location: form.location,
      category: form.category,
      description: form.description,
      logoUrl: form.logoUrl,
      media: form.media,
      translations,
    };

    try {
      if (editingId) {
        await updateEvent(editingId, payload);
        showToast(`Evento "${form.title}" aggiornato${translationNote}.`);
      } else {
        await createEvent(payload);
        showToast(`Nuovo evento "${form.title}" creato${translationNote}!`);
      }
      resetForm();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Salvataggio evento non riuscito.');
    }
  };

  const sortedEvents = [...events].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-8">
      {toast && (
        <div
          role="status"
          className="animate-pop-in flex items-center gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-xs"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                {editingId ? 'Modalità Modifica' : 'Nuovo Contenuto'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                {editingId ? 'Modifica Evento Esistente' : 'Crea Nuovo Evento'}
              </h2>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Annulla modifica
              </button>
            )}
          </div>

          {/* 1. Title & Category */}
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label
                htmlFor="event-title"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                1. Titolo dell&apos;evento *
              </label>
              <input
                id="event-title"
                type="text"
                value={form.title}
                onChange={(e) => {
                  setForm((p) => ({ ...p, title: e.target.value }));
                  setFormErrors((p) => ({ ...p, title: undefined }));
                }}
                placeholder="Es. Forlì Summer Spike 2026"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              {formErrors.title && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{formErrors.title}</p>
              )}
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="event-category"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Categoria
              </label>
              <select
                id="event-category"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value as EventCategory }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                <option value="tornei">Torneo</option>
                <option value="allenamenti">Allenamento</option>
              </select>
            </div>
          </div>

          {/* 2. Date, Time, Location */}
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label
                htmlFor="event-date"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                2. Data dell&apos;evento *
              </label>
              <input
                id="event-date"
                type="date"
                value={form.date}
                onChange={(e) => {
                  setForm((p) => ({ ...p, date: e.target.value }));
                  setFormErrors((p) => ({ ...p, date: undefined }));
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              {formErrors.date && (
                <p className="mt-1 text-xs font-semibold text-rose-600">{formErrors.date}</p>
              )}
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="event-time"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Orario
              </label>
              <input
                id="event-time"
                type="text"
                value={form.time}
                onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                placeholder="15:00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="event-location"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Luogo
              </label>
              <input
                id="event-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="Parco Otello Buscherini, Forlì"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Description */}
          <div>
            <label
              htmlFor="event-description"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              3. Descrizione completa *
            </label>
            <textarea
              id="event-description"
              rows={5}
              value={form.description}
              onChange={(e) => {
                setForm((p) => ({ ...p, description: e.target.value }));
                setFormErrors((p) => ({ ...p, description: undefined }));
              }}
              placeholder="Descrivi formula, orari, categorie, premi o dettagli dell’allenamento..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none leading-relaxed"
            />
            {formErrors.description && (
              <p className="mt-1 text-xs font-semibold text-rose-600">
                {formErrors.description}
              </p>
            )}
          </div>

          {/* 4. Event Logo Upload + Instant Preview */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4 space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              4. Logo dell&apos;evento (Upload con anteprima istantanea) *
            </label>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-black p-1 shadow-md ring-1 ring-slate-200">
                <ResolvedImage
                  src={form.logoUrl}
                  alt="Anteprima logo evento"
                  className="h-full w-full rounded-xl object-cover"
                  loading="eager"
                />
              </div>

              <div className="flex-1 w-full space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition-colors cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Carica file logo
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileUpload}
                    className="hidden"
                  />

                  <input
                    type="url"
                    value={form.logoUrl.startsWith('data:') ? '' : form.logoUrl}
                    onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
                    placeholder="...oppure URL immagine logo"
                    aria-label="URL logo evento"
                    className="flex-1 min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 mr-1">Badge rapidi:</span>
                  {PRESET_EVENT_LOGOS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, logoUrl: preset.url }))}
                      className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        form.logoUrl === preset.url
                          ? 'bg-[#ffe135] text-slate-950 font-bold'
                          : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {formErrors.logoUrl && (
              <p className="text-xs font-semibold text-rose-600">{formErrors.logoUrl}</p>
            )}
          </div>

          {/* 5. Event Photos & Videos */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4">
            <MediaAttachmentsEditor
              items={form.media}
              onChange={(media) => setForm((p) => ({ ...p, media }))}
              defaultCategory={form.category}
              label="5. Foto e Video dell'evento"
            />
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={autoTranslate}
              onChange={(e) => setAutoTranslate(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <div className="text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                <Languages className="h-3.5 w-3.5 text-emerald-600" />
                Traduci automaticamente in EN / FR / DE
              </span>
              <p className="mt-0.5 text-slate-600">
                Scrivi in italiano: al salvataggio traduce automaticamente titolo e descrizione con Google Translate.
              </p>
            </div>
          </label>

          <button
            type="submit"
            disabled={isTranslating}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ffe135] px-6 py-4 font-display text-sm sm:text-base font-bold text-slate-950 hover:bg-[#facc15] active:scale-[0.99] transition-all cursor-pointer shadow-sm disabled:opacity-60"
          >
            {isTranslating ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Traduzione e salvataggio in corso...
              </>
            ) : editingId ? (
              <>
                <CheckCircle2 className="h-5 w-5" />
                Salva Modifiche Evento
              </>
            ) : (
              <>
                <Plus className="h-5 w-5" />
                Crea e Pubblica Evento
              </>
            )}
          </button>
        </form>

        {/* Events List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-extrabold text-slate-950">
              Eventi Pubblicati ({sortedEvents.length})
            </h3>
            <span className="font-mono text-xs font-medium text-emerald-700">
              Sincronizzati live
            </span>
          </div>

          <div className="space-y-3">
            {sortedEvents.map((ev) => {
              const upcoming = isUpcomingEvent(ev.date);
              const isEditing = editingId === ev.id;
              return (
                <div
                  key={ev.id}
                  className={`rounded-2xl border p-4 transition-all shadow-xs ${
                    isEditing
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-black">
                      <ResolvedImage
                        src={ev.logoUrl}
                        alt={ev.title}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            upcoming
                              ? 'bg-[#ffe135] text-slate-950'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {upcoming ? 'Prossimo' : 'Passato'}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {ev.media.length} media
                        </span>
                      </div>

                      <h4 className="mt-1 font-display text-base font-bold text-slate-950 truncate">
                        {ev.title}
                      </h4>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                        {formatItalianDate(ev.date)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <Link
                      to={`/eventi/${ev.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Apri
                    </Link>
                    <button
                      type="button"
                      onClick={() => startEdit(ev)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#ffe135] hover:text-slate-950 transition-colors cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Modifica
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(ev)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Elimina
                    </button>
                  </div>
                </div>
              );
            })}

            {sortedEvents.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500">
                Nessun evento salvato. Compila il modulo per crearne uno!
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Eliminare questo evento?"
        description={
          deleteTarget
            ? `Stai per eliminare "${deleteTarget.title}". L'evento e la sua scheda pubblica non saranno più visibili sul sito.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            try {
              await deleteEvent(deleteTarget.id);
              if (editingId === deleteTarget.id) resetForm();
              showToast(`Evento "${deleteTarget.title}" eliminato.`);
              setDeleteTarget(null);
            } catch (error) {
              showToast(error instanceof Error ? error.message : 'Eliminazione evento non riuscita.');
            }
          }
        }}
      />
    </div>
  );
}
