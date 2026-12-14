import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  ExternalLink,
  ImagePlus,
  Loader2,
  MapPin,
  Package,
  Shirt,
  Trophy,
  X,
} from 'lucide-react';
import { ETSVenueMap } from '@/components/ETSVenueMap';
import { ETSOrder, ETSProduct, TeamShirtListing, TeamShirtProposal } from '@/types';
import { isValidEmail } from '@/utils/formatters';
import {
  isNewsletterApiConfigured,
  getETSPublicSubmissionError,
  loadPublicETSProducts,
  loadPublicTeamProposals,
  submitETSOrderApi,
  submitTeamProposalApi,
} from '@/utils/newsletterApi';

const OPENING_ISO = '2027-03-16T23:00:00.000Z';
const MAX_TEAM_SHIRT_PHOTOS = 3;
const MAX_INPUT_PHOTO_SIZE = 10 * 1024 * 1024;
const MAX_COMPRESSED_PHOTO_SIZE = 180 * 1024;
const MAX_PHOTO_DIMENSION = 1200;
const PHOTO_QUALITIES = [0.82, 0.7, 0.58, 0.46];

interface ProposalFormState {
  teamName: string;
  description: string;
  email: string;
  variants: string;
  priceLabel: string;
  photos: string[];
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Impossibile convertire la foto.'));
    };
    reader.onerror = () => reject(new Error('Impossibile leggere la foto.'));
    reader.readAsDataURL(blob);
  });
}

async function compressShirtPhoto(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Carica una foto JPEG, PNG o WebP.');
  }
  if (file.size > MAX_INPUT_PHOTO_SIZE) {
    throw new Error('Ogni foto deve pesare al massimo 10 MB.');
  }

  const image = await createImageBitmap(file);
  try {
    let scale = Math.min(
      1,
      MAX_PHOTO_DIMENSION / Math.max(image.width, image.height),
    );
    const canvas = document.createElement('canvas');

    for (let attempt = 0; attempt < 10; attempt += 1) {
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Impossibile elaborare la foto.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      for (const quality of PHOTO_QUALITIES) {
        const blob = await canvasToJpeg(canvas, quality);
        if (blob && blob.size <= MAX_COMPRESSED_PHOTO_SIZE) {
          return blobToDataUrl(blob);
        }
      }
      scale *= 0.8;
    }
  } finally {
    image.close();
  }
  throw new Error('Questa foto non può essere ridotta a una dimensione sicura.');
}

function configuredPlayerZoneUrl(): string | null {
  const value = (import.meta.env.VITE_ETS_PLAYERZONE_URL as string | undefined)?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function Countdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const difference = Math.max(0, new Date(OPENING_ISO).getTime() - now);
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);
  const opened = difference === 0;
  const url = configuredPlayerZoneUrl();

  return (
    <section aria-labelledby="registration-title" className="rounded-[2rem] bg-slate-950 p-5 text-white shadow-2xl sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-[#ffe135]">
            Registrazioni PlayerZone
          </p>
          <h2 id="registration-title" className="mt-2 font-display text-2xl font-extrabold sm:text-4xl">
            {opened ? 'Apertura registrazioni' : 'Le iscrizioni aprono tra'}
          </h2>
          <p className="mt-2 text-sm text-slate-300">17 marzo 2027 · orario Italia (Europe/Rome)</p>
        </div>

        {!opened ? (
          <div className="grid grid-cols-4 gap-2" aria-live="polite" aria-label={`${days} giorni, ${hours} ore, ${minutes} minuti, ${seconds} secondi`}>
            {[
              ['GG', days],
              ['HH', hours],
              ['MM', minutes],
              ['SS', seconds],
            ].map(([label, value]) => (
              <div key={String(label)} className="min-w-[66px] rounded-2xl border border-white/10 bg-white/5 px-2 py-3 text-center">
                <span className="block font-display text-2xl font-black text-[#ffe135] sm:text-3xl">{String(value).padStart(2, '0')}</span>
                <span className="font-mono text-[9px] font-bold tracking-widest text-slate-400">{label}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {opened && url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#ffe135] px-5 py-4 font-display font-black text-slate-950 transition hover:-translate-y-0.5 sm:w-auto">
          Vai a PlayerZone <ExternalLink className="h-4 w-4" />
        </a>
      ) : (
        <button type="button" disabled className="mt-6 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 font-display font-bold text-slate-300 sm:w-auto" aria-describedby="registration-unavailable">
          <Clock3 className="h-4 w-4" />
          {opened ? 'Registrazione non ancora disponibile' : 'Registrazione in apertura'}
        </button>
      )}
      <p id="registration-unavailable" className="mt-3 text-xs text-slate-400">
        {opened && !url ? 'Il link ufficiale PlayerZone non è ancora stato configurato.' : 'Il link ufficiale sarà attivo solo dopo l’apertura delle registrazioni.'}
      </p>
    </section>
  );
}

interface OrderFormState {
  name: string;
  email: string;
  variant: string;
  quantity: string;
  note: string;
  consent: boolean;
}

export function ETSPage() {
  const [clubProducts, setClubProducts] = useState<ETSProduct[]>(() => readLocal<ETSProduct[]>('rf_ets_products', []));
  const [teamListings, setTeamListings] = useState<TeamShirtListing[]>([]);
  const [selected, setSelected] = useState<{ kind: 'club' | 'team'; item: ETSProduct | TeamShirtListing } | null>(null);
  const [orderForm, setOrderForm] = useState<OrderFormState>({ name: '', email: '', variant: '', quantity: '1', note: '', consent: false });
  const [proposalForm, setProposalForm] = useState<ProposalFormState>({
    teamName: '',
    description: '',
    email: '',
    variants: '',
    priceLabel: '',
    photos: [],
  });
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [proposalFeedback, setProposalFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [compressingPhotos, setCompressingPhotos] = useState(false);
  const [loading, setLoading] = useState(false);
  const orderDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isNewsletterApiConfigured()) return;
    Promise.all([loadPublicETSProducts(), loadPublicTeamProposals()])
      .then(([products, proposals]) => {
        setClubProducts(products);
        setTeamListings(proposals);
      })
      .catch(() => {
        setClubProducts([]);
        setTeamListings([]);
        setFeedback({ type: 'error', text: 'Cataloghi temporaneamente non disponibili.' });
      });
  }, []);

  useEffect(() => {
    if (!selected) return;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const dialog = orderDialogRef.current;
    const getFocusable = () => Array.from(
      dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) ?? [],
    );
    getFocusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        dialog?.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [selected]);

  const handleProposalPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;
    if (proposalForm.photos.length + files.length > MAX_TEAM_SHIRT_PHOTOS) {
      setPhotoError(`Puoi allegare al massimo ${MAX_TEAM_SHIRT_PHOTOS} foto.`);
      return;
    }

    setPhotoError(null);
    setCompressingPhotos(true);
    try {
      const photos = await Promise.all(files.map(compressShirtPhoto));
      setProposalForm((previous) => ({
        ...previous,
        photos: [...previous.photos, ...photos],
      }));
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Impossibile elaborare le foto.');
    } finally {
      setCompressingPhotos(false);
    }
  };

  const removeProposalPhoto = (index: number) => {
    setProposalForm((previous) => ({
      ...previous,
      photos: previous.photos.filter((_, photoIndex) => photoIndex !== index),
    }));
    setPhotoError(null);
  };

  const submitOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    if (!orderForm.name.trim() || !isValidEmail(orderForm.email.trim())) {
      setFeedback({ type: 'error', text: 'Inserisci nome ed email validi.' });
      return;
    }
    const quantity = Number(orderForm.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      setFeedback({ type: 'error', text: 'La quantità deve essere un numero da 1 a 20.' });
      return;
    }
    if (!orderForm.consent) {
      setFeedback({ type: 'error', text: 'È necessario il consenso al trattamento dei dati per questa richiesta.' });
      return;
    }
    if (!isNewsletterApiConfigured()) {
      setFeedback({ type: 'error', text: 'Anteprima offline: il backend ETS non è configurato. La richiesta non è stata inviata e i dati non sono stati salvati.' });
      return;
    }
    setLoading(true);
    setFeedback(null);
    const order: Omit<ETSOrder, 'id' | 'createdAt'> = {
      kind: selected.kind,
      itemId: selected.item.id,
      itemName: 'teamName' in selected.item ? selected.item.teamName : selected.item.name,
      name: orderForm.name.trim(),
      email: orderForm.email.trim(),
      variant: orderForm.variant,
      quantity,
      note: orderForm.note.trim() || undefined,
      consent: true,
    };
    try {
      await submitETSOrderApi(order);
      setFeedback({ type: 'ok', text: 'Richiesta registrata. Nessun pagamento è stato effettuato.' });
      setSelected(null);
      setOrderForm({ name: '', email: '', variant: '', quantity: '1', note: '', consent: false });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: getETSPublicSubmissionError(error, 'Non è stato possibile registrare la richiesta. Riprova.'),
      });
    } finally {
      setLoading(false);
    }
  };

  const submitProposal = async (event: FormEvent) => {
    event.preventDefault();
    if (!proposalForm.teamName.trim() || !proposalForm.description.trim() || !isValidEmail(proposalForm.email.trim())) {
      setProposalFeedback({ type: 'error', text: 'Completa squadra, descrizione ed email valida.' });
      return;
    }
    if (!isNewsletterApiConfigured()) {
      setProposalFeedback({ type: 'error', text: 'Anteprima offline: il backend ETS non è configurato. La proposta non è stata inviata e i dati non sono stati salvati.' });
      return;
    }
    setLoading(true);
    setProposalFeedback(null);
    const proposal: Omit<TeamShirtProposal, 'id' | 'status' | 'orderable' | 'createdAt' | 'updatedAt'> = {
      teamName: proposalForm.teamName.trim(),
      description: proposalForm.description.trim(),
      contactEmail: proposalForm.email.trim(),
      variants: proposalForm.variants.split(',').map((value) => value.trim()).filter(Boolean).slice(0, 20),
      priceLabel: proposalForm.priceLabel.trim() || undefined,
      photos: proposalForm.photos,
    };
    try {
      await submitTeamProposalApi(proposal);
      setProposalFeedback({ type: 'ok', text: 'Proposta ricevuta: sarà pubblicata solo dopo approvazione dell’amministratore.' });
      setProposalForm({
        teamName: '',
        description: '',
        email: '',
        variants: '',
        priceLabel: '',
        photos: [],
      });
      setPhotoError(null);
    } catch (error) {
      setProposalFeedback({
        type: 'error',
        text: getETSPublicSubmissionError(error, 'Invio non riuscito. Riprova.'),
      });
    } finally {
      setLoading(false);
    }
  };

  const variants = useMemo(() => selected ? ('variants' in selected.item ? selected.item.variants : []) : [], [selected]);

  return (
    <div className="overflow-hidden bg-white">
      <section className="relative bg-slate-950 text-white">
        <div className="absolute inset-0 opacity-30 ets-hero-grid" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_0.65fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ffe135]/40 bg-[#ffe135]/10 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#ffe135]">
                <Trophy className="h-3.5 w-3.5" /> European Tour Series
              </span>
              <h1 className="mt-5 max-w-4xl font-display text-5xl font-black leading-[0.88] tracking-tight sm:text-7xl lg:text-[6.5rem]">
                ETS <span className="text-[#ffe135]">FORLÌ</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Roundnet Forlì organizza a Meldola una tappa dell’European Tour Series. Giugno 2027 · dettagli ufficiali da annunciare.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-[#67e8f9] shrink-0" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Location</p>
                  <p className="font-bold">Meldola, Italia</p>
                  <p className="text-xs text-slate-300">Stadio Comunale &ldquo;Tonino Pantieri&rdquo;</p>
                </div>
              </div>
              <div className="mt-4 border-t border-white/10 pt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Date</p>
                  <p className="mt-1 font-bold text-[#ffe135]">Giugno 2027</p>
                </div>
                <a
                  href="#venue-map"
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ffe135] hover:text-slate-950 transition"
                >
                  Vedi mappa interattiva ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Countdown />
        {!isNewsletterApiConfigured() && (
          <p role="status" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Anteprima offline: le richieste e le proposte saranno attive quando il backend Firebase sarà configurato. Qui non vengono salvati dati personali.
          </p>
        )}

        <ETSVenueMap />

        <section className="mt-16" aria-labelledby="club-merch-title">
          <div className="flex items-end justify-between gap-4"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Official club selection</p><h2 id="club-merch-title" className="mt-2 font-display text-3xl font-extrabold text-slate-950 sm:text-5xl">Merch ETS del club</h2></div><Package className="hidden h-10 w-10 text-slate-300 sm:block" /></div>
          {clubProducts.length ? (
            <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {clubProducts.filter((product) => product.active).map((product) => (
                <article key={product.id} className="group flex min-h-64 flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex h-24 items-center justify-center rounded-2xl bg-slate-950 text-center text-[#ffe135]"><Shirt className="h-9 w-9" /><span className="ml-3 font-display text-xl font-black">ETS FORLÌ</span></div>
                  <div className="mt-5"><h3 className="font-display text-xl font-extrabold">{product.name}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description}</p>{product.priceLabel && <p className="mt-3 font-mono text-xs font-bold text-emerald-800">{product.priceLabel}</p>}</div>
                  <button type="button" onClick={() => { setSelected({ kind: 'club', item: product }); setOrderForm((prev) => ({ ...prev, variant: product.variants[0] ?? '' })); setFeedback(null); }} className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800">Richiedi <ArrowRight className="h-4 w-4" /></button>
                </article>
              ))}
            </div>
          ) : <div className="mt-7 rounded-3xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">Catalogo club in allestimento. Nessun prodotto pubblico al momento.</div>}
        </section>

        <section className="mt-16" aria-labelledby="team-title">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-[2rem] bg-[#ffe135] p-6 sm:p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-slate-700">Marketplace team</p>
              <h2 id="team-title" className="mt-2 font-display text-3xl font-extrabold leading-tight text-slate-950 sm:text-5xl">Proponi la maglia della tua squadra</h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-800">Invia una proposta alla redazione. Sarà pubblicata solo dopo approvazione. Questa è una raccolta richieste: nessun pagamento online.</p>
              <form onSubmit={submitProposal} className="mt-6 space-y-3">
                <input required maxLength={80} value={proposalForm.teamName} onChange={(e) => setProposalForm({ ...proposalForm, teamName: e.target.value })} placeholder="Nome squadra" aria-label="Nome squadra" className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <textarea required maxLength={1000} rows={4} value={proposalForm.description} onChange={(e) => setProposalForm({ ...proposalForm, description: e.target.value })} placeholder="Descrizione o dettagli proposta" aria-label="Descrizione proposta" className="w-full resize-y rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <input required type="email" maxLength={254} value={proposalForm.email} onChange={(e) => setProposalForm({ ...proposalForm, email: e.target.value })} placeholder="Email di contatto" aria-label="Email di contatto" className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <input maxLength={300} value={proposalForm.variants} onChange={(e) => setProposalForm({ ...proposalForm, variants: e.target.value })} placeholder="Varianti o taglie (separate da virgola)" aria-label="Varianti o taglie" className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <input maxLength={100} value={proposalForm.priceLabel} onChange={(e) => setProposalForm({ ...proposalForm, priceLabel: e.target.value })} placeholder="Prezzo indicativo (facoltativo)" aria-label="Prezzo indicativo" className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <div>
                  <label htmlFor="team-shirt-photos" className="block text-sm font-bold text-slate-950">
                    Foto della maglia (massimo 3)
                  </label>
                  <p id="team-shirt-photos-help" className="mt-1 text-xs text-slate-700">
                    JPEG, PNG o WebP · massimo 10 MB ciascuna. Le foto vengono ridotte e convertite in JPEG.
                  </p>
                  <input
                    id="team-shirt-photos"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    aria-describedby="team-shirt-photos-help"
                    disabled={compressingPhotos || proposalForm.photos.length >= MAX_TEAM_SHIRT_PHOTOS}
                    onChange={handleProposalPhotos}
                    className="mt-2 block w-full cursor-pointer rounded-xl border border-slate-950/15 bg-white px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-950 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  {compressingPhotos && (
                    <p role="status" className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <Loader2 className="h-4 w-4 animate-spin" /> Preparazione foto…
                    </p>
                  )}
                  {photoError && <p role="alert" className="mt-2 text-xs font-bold text-rose-800">{photoError}</p>}
                  {proposalForm.photos.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {proposalForm.photos.map((photo, index) => (
                        <figure key={`${index}-${photo.length}`} className="relative overflow-hidden rounded-xl border border-slate-950/15 bg-white">
                          <img
                            src={photo}
                            alt={`Anteprima foto ${index + 1} della maglia`}
                            className="aspect-square w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeProposalPhoto(index)}
                            aria-label={`Rimuovi foto ${index + 1}`}
                            className="absolute right-1 top-1 rounded-full bg-slate-950/85 p-1.5 text-white focus-visible:outline-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </figure>
                      ))}
                    </div>
                  )}
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-slate-700">
                    <ImagePlus className="h-3.5 w-3.5" /> {proposalForm.photos.length}/{MAX_TEAM_SHIRT_PHOTOS} foto
                  </p>
                </div>
                {proposalFeedback && <p role="status" className={`rounded-xl px-3 py-2 text-sm font-bold ${proposalFeedback.type === 'ok' ? 'bg-emerald-900 text-white' : 'bg-rose-100 text-rose-900'}`}>{proposalFeedback.text}</p>}
                <button type="submit" disabled={loading || compressingPhotos} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Invia proposta</button>
              </form>
            </div>

            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">Listing approvati</p>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-slate-950">Maglie delle squadre</h3>
              {teamListings.filter((item) => item.status === 'approved' && item.orderable).length ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {teamListings.filter((item) => item.status === 'approved' && item.orderable).map((listing) => (
                    <article key={listing.id} className="rounded-3xl border border-slate-200 p-5">
                      {listing.photos?.length ? (
                        <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-2xl bg-sky-50">
                          {listing.photos.map((photo, index) => (
                            <img
                              key={`${listing.id}-photo-${index}`}
                              src={photo}
                              alt={`Foto ${index + 1} della maglia di ${listing.teamName}`}
                              className="aspect-square w-full object-cover"
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="flex h-20 items-center justify-center rounded-2xl bg-sky-50 text-sky-900"><Shirt className="h-8 w-8" /><span className="ml-2 font-display text-lg font-black">TEAM KIT</span></div>
                      )}
                      <h4 className="mt-4 font-display text-lg font-extrabold">{listing.teamName}</h4>
                      <p className="mt-2 text-sm text-slate-600">{listing.description}</p>
                      {listing.priceLabel && <p className="mt-2 font-mono text-xs font-bold text-emerald-800">{listing.priceLabel}</p>}
                      <button type="button" onClick={() => { setSelected({ kind: 'team', item: listing }); setOrderForm((prev) => ({ ...prev, variant: listing.variants[0] ?? '' })); setFeedback(null); }} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold hover:border-emerald-600">Richiedi <ArrowRight className="h-4 w-4" /></button>
                    </article>
                  ))}
                </div>
              ) : <div className="mt-5 rounded-3xl border border-dashed border-slate-300 p-8 text-sm text-slate-600">Nessuna proposta approvata ancora disponibile.</div>}
            </div>
          </div>
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="order-title">
          <div ref={orderDialogRef} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white p-5 shadow-2xl sm:p-7" tabIndex={-1}>
            <div className="flex items-start justify-between gap-4"><div><p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800">Richiesta, senza pagamento</p><h2 id="order-title" className="mt-1 font-display text-2xl font-extrabold">Ordine per {'teamName' in selected.item ? selected.item.teamName : selected.item.name}</h2></div><button type="button" onClick={() => setSelected(null)} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-bold" aria-label="Chiudi">×</button></div>
            <form onSubmit={submitOrder} className="mt-5 space-y-3">
              <label className="block text-xs font-bold text-slate-700">Nome<input required maxLength={100} value={orderForm.name} onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              <label className="block text-xs font-bold text-slate-700">Email<input required type="email" maxLength={254} value={orderForm.email} onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              {variants.length > 0 && <label className="block text-xs font-bold text-slate-700">Variante / taglia<select value={orderForm.variant} onChange={(e) => setOrderForm({ ...orderForm, variant: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm">{variants.map((variant) => <option key={variant}>{variant}</option>)}</select></label>}
              <label className="block text-xs font-bold text-slate-700">Quantità<input required type="number" min={1} max={20} value={orderForm.quantity} onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              <label className="block text-xs font-bold text-slate-700">Nota (facoltativa)<textarea maxLength={500} rows={3} value={orderForm.note} onChange={(e) => setOrderForm({ ...orderForm, note: e.target.value })} className="mt-1 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed"><input type="checkbox" checked={orderForm.consent} onChange={(e) => setOrderForm({ ...orderForm, consent: e.target.checked })} className="mt-0.5" />Acconsento a conservare questi dati per gestire la richiesta.</label>
              {feedback && <p role="alert" className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${feedback.type === 'ok' ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>{feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4" />}{feedback.text}</p>}
              <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 font-bold text-white disabled:opacity-60">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Registra richiesta</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
