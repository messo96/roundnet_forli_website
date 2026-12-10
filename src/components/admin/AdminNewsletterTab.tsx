import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bold,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Italic,
  Languages,
  List,
  Loader2,
  Mail,
  Quote,
  Send,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { RichTextRenderer } from '@/components/RichTextRenderer';
import { MediaAttachmentsEditor } from '@/components/admin/MediaAttachmentsEditor';
import { NewsletterPostInput, useAppStore } from '@/store/AppContext';
import { MediaItem, NewsletterPost } from '@/types';
import { translateAllLanguages } from '@/utils/translator';
import { formatItalianDate, getTodayIsoDate } from '@/utils/formatters';
import {
  isNewsletterApiConfigured,
  sendNewsletterThroughApi,
} from '@/utils/newsletterApi';

interface PostFormState {
  title: string;
  publishedAt: string;
  tag: string;
  author: string;
  content: string;
  media: MediaItem[];
}

function createEmptyPostForm(): PostFormState {
  return {
    title: '',
    publishedAt: getTodayIsoDate(),
    tag: 'Comunicato Ufficiale',
    author: 'Redazione Roundnet Forlì',
    content: '',
    media: [],
  };
}

export function AdminNewsletterTab() {
  const {
    posts,
    subscribers,
    adminSessionToken,
    createPost,
    updatePost,
    deletePost,
    removeSubscriber,
  } = useAppStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PostFormState>(createEmptyPostForm);
  const [showPreview, setShowPreview] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsletterPost | null>(null);
  const [copiedEmails, setCopiedEmails] = useState(false);
  const [subSearch, setSubSearch] = useState('');
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(createEmptyPostForm());
    setErrors({});
    setShowPreview(false);
  };

  const startEdit = (post: NewsletterPost) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      publishedAt: post.publishedAt,
      tag: post.tag ?? 'Comunicato Ufficiale',
      author: post.author ?? 'Redazione Roundnet Forlì',
      content: post.content,
      media: post.media,
    });
    setErrors({});
    setShowPreview(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const insertFormatting = (snippet: string) => {
    setForm((prev) => ({
      ...prev,
      content: prev.content
        ? `${prev.content}${prev.content.endsWith('\n') ? '' : '\n'}${snippet}`
        : snippet,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; content?: string } = {};
    if (!form.title.trim()) nextErrors.title = 'Il titolo del post è obbligatorio.';
    if (!form.content.trim()) nextErrors.content = 'Inserisci il testo dell’articolo.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    let translations: NewsletterPost['translations'];
    let translationNote = '';

    if (autoTranslate) {
      setIsTranslating(true);
      try {
        const res = await translateAllLanguages({
          title: form.title,
          body: form.content,
          tag: form.tag,
        });
        translations = {
          en: { title: res.en.title, content: res.en.body, tag: res.en.tag },
          fr: { title: res.fr.title, content: res.fr.body, tag: res.fr.tag },
          de: { title: res.de.title, content: res.de.body, tag: res.de.tag },
        };
        translationNote = ' + tradotto in EN/FR/DE';
      } catch {
        translationNote = ' (traduzione automatica non riuscita: verifica connessione)';
      } finally {
        setIsTranslating(false);
      }
    }

    const payload: NewsletterPostInput = {
      title: form.title,
      publishedAt: form.publishedAt,
      tag: form.tag,
      author: form.author,
      content: form.content,
      media: form.media,
      translations,
    };

    try {
      if (editingId) {
        await updatePost(editingId, payload);
        showToast(`Articolo "${form.title}" aggiornato${translationNote}!`);
      } else {
        const createdPost = await createPost(payload);
        if (isNewsletterApiConfigured()) {
          const sendResult = await sendNewsletterThroughApi(
            createdPost,
            adminSessionToken || '',
          );
          showToast(
            `${sendResult.message}${translationNote ? ` ${translationNote}` : ''}`,
          );
        } else {
          showToast(
            `Articolo "${form.title}" pubblicato${translationNote}! Invio email non configurato.`,
          );
        }
      }
      resetForm();
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Salvataggio newsletter non riuscito.');
    }
  };

  const handleCopyAllEmails = async () => {
    const emailList = subscribers.map((s) => s.email).join(', ');
    if (!emailList) return;
    try {
      await navigator.clipboard.writeText(emailList);
      setCopiedEmails(true);
      window.setTimeout(() => setCopiedEmails(false), 2500);
    } catch {
      showToast('Copia automatica bloccata dal browser; usa Esporta CSV.');
    }
  };

  const handleExportCsv = () => {
    const header = 'Email,Origine,Data Iscrizione\n';
    const rows = subscribers
      .map(
        (s) =>
          `"${s.email.replace(/"/g, '""')}","${s.source}","${new Date(s.subscribedAt).toISOString()}"`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'roundnet-forli-iscritti.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredSubscribers = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, subSearch]);

  const sortedPosts = [...posts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  return (
    <div className="space-y-10">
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
        {/* Newsletter CMS Editor */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                {editingId ? 'Modifica Articolo' : 'Editor Redazione CMS'}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950">
                {editingId ? 'Aggiorna Post Newsletter' : 'Nuovo Post Newsletter'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  showPreview
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-950'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                {showPreview ? 'Torna a Editor' : 'Anteprima live'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Annulla
                </button>
              )}
            </div>
          </div>


          {showPreview ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/75 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#ffe135] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-slate-950">
                  {form.tag || 'Comunicato'}
                </span>
                <span className="text-slate-500">
                  {formatItalianDate(form.publishedAt)}
                </span>
              </div>
              <h3 className="font-display text-2xl font-extrabold text-slate-950">
                {form.title || 'Titolo anteprima articolo'}
              </h3>
              <RichTextRenderer
                content={
                  form.content || 'Inizia a scrivere il testo per vedere l’anteprima formattata.'
                }
              />
              {form.media.length > 0 && (
                <p className="font-mono text-xs font-semibold text-emerald-700">
                  + {form.media.length} allegati multimediali pronti per la pubblicazione
                </p>
              )}
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="post-title"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  1. Titolo del post *
                </label>
                <input
                  id="post-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, title: e.target.value }));
                    setErrors((p) => ({ ...p, title: undefined }));
                  }}
                  placeholder="Es. Convocazioni Torneo Regionale & Recap Allenamento"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.title}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="post-date"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                  >
                    Data pubblicazione
                  </label>
                  <input
                    id="post-date"
                    type="date"
                    value={form.publishedAt}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, publishedAt: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="post-tag"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                  >
                    Etichetta
                  </label>
                  <input
                    id="post-tag"
                    type="text"
                    value={form.tag}
                    onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
                    placeholder="Comunicato Ufficiale"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="post-author"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                  >
                    Autore
                  </label>
                  <input
                    id="post-author"
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
                    placeholder="Redazione Roundnet Forlì"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Formatted Text Area */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="post-content"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    2. Testo dell&apos;articolo *
                  </label>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => insertFormatting('**testo in grassetto**')}
                      title="Inserisci grassetto"
                      className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-[#ffe135] hover:text-slate-950 cursor-pointer"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('*testo corsivo*')}
                      title="Inserisci corsivo"
                      className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-[#ffe135] hover:text-slate-950 cursor-pointer"
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('- Punto elenco')}
                      title="Inserisci elenco"
                      className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-[#ffe135] hover:text-slate-950 cursor-pointer"
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormatting('\n> Citazione o evidenza')}
                      title="Inserisci citazione"
                      className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-[#ffe135] hover:text-slate-950 cursor-pointer"
                    >
                      <Quote className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  id="post-content"
                  rows={7}
                  value={form.content}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, content: e.target.value }));
                    setErrors((p) => ({ ...p, content: undefined }));
                  }}
                  placeholder="Scrivi l’articolo usando paragrafi separati, **grassetto**, - elenchi puntati o > citazioni..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none leading-relaxed"
                />
                {errors.content && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">{errors.content}</p>
                )}
              </div>

              {/* Media Attachments */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4">
                <MediaAttachmentsEditor
                  items={form.media}
                  onChange={(media) => setForm((p) => ({ ...p, media }))}
                  label="3. Immagini e/o Video allegati"
                />
              </div>
            </>
          )}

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
                Scrivi in italiano: alla pubblicazione traduce automaticamente titolo, tag e articolo con Google Translate.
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
                <Loader2 className="h-4 w-4 animate-spin" />
                Traduzione e pubblicazione in corso...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                {editingId ? 'Salva modifiche articolo' : 'Pubblica ora'}
              </>
            )}
          </button>
        </form>

        {/* Right Column: Published Posts + Subscribers List */}
        <div className="lg:col-span-5 space-y-8">
          {/* Published Posts */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-slate-950">
                Articoli Pubblicati ({sortedPosts.length})
              </h3>
              <Link
                to="/newsletter"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
              >
                Vedi bacheca
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {sortedPosts.map((post) => (
                <div
                  key={post.id}
                  className={`rounded-2xl border p-4 transition-all shadow-xs ${
                    editingId === post.id
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                    <span className="text-emerald-700 font-bold">
                      {post.tag || 'Comunicato'}
                    </span>
                    <span>{formatItalianDate(post.publishedAt)}</span>
                  </div>
                  <h4 className="mt-1.5 font-display text-base font-bold text-slate-950 line-clamp-2">
                    {post.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {post.media.length} allegati • {post.author}
                  </p>

                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => startEdit(post)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#ffe135] hover:text-slate-950 transition-colors cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Modifica
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(post)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Elimina
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Collected Newsletter Subscribers */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-slate-950">
                    Iscritti Mailing List ({subscribers.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Raccolti dai form pubblici
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyAllEmails}
                disabled={subscribers.length === 0}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer disabled:opacity-40"
              >
                {copiedEmails ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Email copiate!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copia tutte
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={subscribers.length === 0}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ffe135] px-3 py-2 text-xs font-bold text-slate-950 hover:bg-[#facc15] transition-colors cursor-pointer disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Esporta CSV
              </button>
            </div>

            <input
              type="search"
              value={subSearch}
              onChange={(e) => setSubSearch(e.target.value)}
              placeholder="Filtra iscritti per email..."
              aria-label="Filtra iscritti per email"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />

            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-slate-50/75">
              {filteredSubscribers.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-semibold text-slate-900 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate">{sub.email}</span>
                    </p>
                    <p className="mt-0.5 text-[10px] font-mono text-slate-500 uppercase">
                      Origine: {sub.source} •{' '}
                      {formatItalianDate(sub.subscribedAt, {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await removeSubscriber(sub.id);
                        showToast('Iscritto rimosso dalla lista.');
                      } catch (error) {
                        showToast(error instanceof Error ? error.message : 'Rimozione iscritto non riuscita.');
                      }
                    }}
                    aria-label={`Rimuovi ${sub.email}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {filteredSubscribers.length === 0 && (
                <p className="p-4 text-center text-xs text-slate-500">
                  Nessun iscritto trovato.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Eliminare questo post newsletter?"
        description={
          deleteTarget
            ? `Stai per eliminare "${deleteTarget.title}" dalla bacheca pubblica /newsletter.`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            try {
              await deletePost(deleteTarget.id);
              if (editingId === deleteTarget.id) resetForm();
              showToast(`Post "${deleteTarget.title}" eliminato.`);
              setDeleteTarget(null);
            } catch (error) {
              showToast(error instanceof Error ? error.message : 'Eliminazione post non riuscita.');
            }
          }
        }}
      />
    </div>
  );
}
