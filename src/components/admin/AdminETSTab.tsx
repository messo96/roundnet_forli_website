import { FormEvent, useEffect, useState } from 'react';
import { Check, Download, Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import * as XLSX from 'xlsx';
import { ETSOrder, ETSProduct, TeamShirtProposal } from '@/types';
import { createId } from '@/utils/formatters';
import {
  createETSProductApi,
  deleteETSProductApi,
  isNewsletterApiConfigured,
  listAdminETSOrdersApi,
  listAdminETSProductsApi,
  listAdminTeamProposalsApi,
  updateETSProductApi,
  updateTeamProposalApi,
} from '@/utils/newsletterApi';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

export function AdminETSTab() {
  const [products, setProducts] = useState<ETSProduct[]>(() => readLocal<ETSProduct[]>('rf_ets_products', []));
  const [proposals, setProposals] = useState<TeamShirtProposal[]>([]);
  const [orders, setOrders] = useState<ETSOrder[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', variants: '', priceLabel: '', active: true });
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isNewsletterApiConfigured()) return;
    Promise.all([listAdminETSProductsApi(), listAdminTeamProposalsApi(), listAdminETSOrdersApi()])
      .then(([remoteProducts, remoteProposals, remoteOrders]) => {
        setProducts(remoteProducts);
        setProposals(remoteProposals);
        setOrders(remoteOrders);
      })
      .catch(() => setFeedback('Dati ETS remoti non disponibili. Verifica la connessione e i privilegi admin.'));
  }, []);

  const saveProduct = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.description.trim()) return;
    setBusy(true);
    const now = new Date().toISOString();
    const existing = editingId ? products.find((item) => item.id === editingId) : undefined;
    const product: ETSProduct = {
      id: existing?.id ?? createId('ets-product'),
      name: form.name.trim(),
      description: form.description.trim(),
      variants: form.variants.split(',').map((value) => value.trim()).filter(Boolean).slice(0, 20),
      priceLabel: form.priceLabel.trim() || undefined,
      active: form.active,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    try {
      if (isNewsletterApiConfigured()) {
        if (existing) await updateETSProductApi(product);
        else await createETSProductApi(product);
      }
      const next = existing ? products.map((item) => item.id === product.id ? product : item) : [product, ...products];
      setProducts(next);
      localStorage.setItem('rf_ets_products', JSON.stringify(next));
      setEditingId(null);
      setForm({ name: '', description: '', variants: '', priceLabel: '', active: true });
      setFeedback(existing ? 'Prodotto aggiornato.' : 'Prodotto aggiunto.');
    } catch {
      setFeedback('Operazione prodotto non riuscita.');
    } finally {
      setBusy(false);
    }
  };

  const editProduct = (product: ETSProduct) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      variants: product.variants.join(', '),
      priceLabel: product.priceLabel ?? '',
      active: product.active,
    });
  };

  const deleteProduct = async (id: string) => {
    setBusy(true);
    try {
      if (isNewsletterApiConfigured()) await deleteETSProductApi(id);
      const next = products.filter((item) => item.id !== id);
      setProducts(next);
      localStorage.setItem('rf_ets_products', JSON.stringify(next));
      setFeedback('Prodotto eliminato.');
    } catch {
      setFeedback('Eliminazione non riuscita.');
    } finally {
      setBusy(false);
    }
  };

  const moderateProposal = async (proposal: TeamShirtProposal, status: 'approved' | 'rejected', orderable = proposal.orderable) => {
    setBusy(true);
    const updated = { ...proposal, status, orderable: status === 'approved' ? orderable : false, updatedAt: new Date().toISOString() };
    try {
      if (isNewsletterApiConfigured()) await updateTeamProposalApi(updated);
      const next = proposals.map((item) => item.id === updated.id ? updated : item);
      setProposals(next);
      setFeedback(status === 'approved' ? 'Proposta approvata.' : 'Proposta rifiutata.');
    } catch {
      setFeedback('Moderazione non riuscita.');
    } finally {
      setBusy(false);
    }
  };

  const editProposal = async (proposal: TeamShirtProposal) => {
    const description = window.prompt('Descrizione proposta', proposal.description);
    if (description === null) return;
    const priceLabel = window.prompt('Prezzo indicativo (vuoto per rimuoverlo)', proposal.priceLabel ?? '');
    if (priceLabel === null) return;
    const variantsText = window.prompt('Varianti/taglie separate da virgola', proposal.variants.join(', '));
    if (variantsText === null) return;
    const updated = {
      ...proposal,
      description: description.trim().slice(0, 1000),
      priceLabel: priceLabel.trim().slice(0, 100) || undefined,
      variants: variantsText.split(',').map((value) => value.trim()).filter(Boolean).slice(0, 20),
      updatedAt: new Date().toISOString(),
    };
    setBusy(true);
    try {
      if (isNewsletterApiConfigured()) await updateTeamProposalApi(updated);
      const next = proposals.map((item) => item.id === updated.id ? updated : item);
      setProposals(next);
      setFeedback('Proposta modificata.');
    } catch {
      setFeedback('Modifica non riuscita.');
    } finally {
      setBusy(false);
    }
  };

  const exportOrders = () => {
    const rows = orders.map((order) => ({
      ID: order.id,
      Tipo: order.kind === 'club' ? 'Merch club' : 'Maglia team',
      Articolo: order.itemName,
      ID_articolo: order.itemId,
      Nome: order.name,
      Email: order.email,
      Variante_taglia: order.variant,
      Quantita: order.quantity,
      Nota: order.note ?? '',
      Consenso: order.consent ? 'Sì' : 'No',
      Creato_il: order.createdAt,
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 24 }, { wch: 14 }, { wch: 28 }, { wch: 24 }, { wch: 24 }, { wch: 30 },
      { wch: 18 }, { wch: 10 }, { wch: 40 }, { wch: 12 }, { wch: 24 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Richieste ETS');
    XLSX.writeFile(workbook, 'richieste-ordini-ets.xlsx');
  };

  return (
    <div className="space-y-8">
      {!isNewsletterApiConfigured() && (
        <p role="status" className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950">
          Anteprima offline: prodotti demo restano in questo browser; proposte e richieste con dati personali non vengono raccolte finché Firebase non è configurato.
        </p>
      )}
      {feedback && <div role="status" className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800">{feedback}</div>}

      <section className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="rounded-3xl border border-slate-200 p-5">
          <h2 className="font-display text-xl font-extrabold">{editingId ? 'Modifica prodotto club' : 'Aggiungi prodotto club'}</h2>
          <form onSubmit={saveProduct} className="mt-4 space-y-3">
            <input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome prodotto" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
            <textarea required maxLength={1000} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descrizione" className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm" />
            <input maxLength={300} value={form.variants} onChange={(e) => setForm({ ...form, variants: e.target.value })} placeholder="Varianti/taglie separate da virgola" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
            <input maxLength={100} value={form.priceLabel} onChange={(e) => setForm({ ...form, priceLabel: e.target.value })} placeholder="Prezzo indicativo (facoltativo)" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
            <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Prodotto attivo nel catalogo</label>
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{editingId ? 'Salva' : 'Aggiungi'}</button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', description: '', variants: '', priceLabel: '', active: true }); }} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold"><X className="mr-1 inline h-4 w-4" />Annulla</button>}
            </div>
          </form>
        </div>

        <div className="rounded-3xl border border-slate-200 p-5">
          <h2 className="font-display text-xl font-extrabold">Catalogo club</h2>
          <div className="mt-4 space-y-3">
            {products.map((product) => (
              <article key={product.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="font-bold">{product.name}</p><p className="mt-1 text-xs text-slate-600">{product.description}</p><p className="mt-1 font-mono text-[10px] uppercase text-emerald-800">{product.active ? 'Attivo' : 'Nascosto'} · {product.variants.join(', ') || 'Nessuna variante'} {product.priceLabel ? `· ${product.priceLabel}` : ''}</p></div>
                <div className="flex gap-2"><button type="button" onClick={() => editProduct(product)} className="rounded-xl border border-slate-300 p-2.5" aria-label={`Modifica ${product.name}`}><Edit3 className="h-4 w-4" /></button><button type="button" onClick={() => deleteProduct(product.id)} className="rounded-xl border border-rose-200 p-2.5 text-rose-700" aria-label={`Elimina ${product.name}`}><Trash2 className="h-4 w-4" /></button></div>
              </article>
            ))}
            {!products.length && <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">Nessun prodotto configurato.</p>}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 p-5">
        <h2 className="font-display text-xl font-extrabold">Proposte maglie team</h2>
        <div className="mt-4 space-y-3">
          {proposals.map((proposal) => (
            <article key={proposal.id} className="grid gap-3 rounded-2xl border border-slate-200 p-4 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="font-bold">{proposal.teamName} <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] uppercase">{proposal.status}</span></p>
                <p className="mt-1 text-sm text-slate-600">{proposal.description}</p>
                <p className="mt-1 text-xs text-slate-500">{proposal.contactEmail} · {proposal.variants.join(', ') || 'Nessuna variante'} {proposal.priceLabel ? `· ${proposal.priceLabel}` : ''}</p>
                {proposal.photos?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {proposal.photos.map((photo, index) => (
                      <img
                        key={`${proposal.id}-photo-${index}`}
                        src={photo}
                        alt={`Foto ${index + 1} proposta da ${proposal.teamName}`}
                        className="h-20 w-20 rounded-xl border border-slate-200 object-cover"
                      />
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => editProposal(proposal)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"><Edit3 className="mr-1 inline h-3.5 w-3.5" />Modifica</button>
                {proposal.status !== 'approved' && <button type="button" onClick={() => moderateProposal(proposal, 'approved', true)} className="rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white"><Check className="mr-1 inline h-3.5 w-3.5" />Approva</button>}
                {proposal.status === 'approved' && <button type="button" onClick={() => moderateProposal(proposal, 'approved', !proposal.orderable)} className="rounded-xl border border-emerald-300 px-3 py-2 text-xs font-bold">{proposal.orderable ? 'Disattiva ordini' : 'Attiva ordini'}</button>}
                {proposal.status !== 'rejected' && <button type="button" onClick={() => moderateProposal(proposal, 'rejected')} className="rounded-xl border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700"><X className="mr-1 inline h-3.5 w-3.5" />Rifiuta</button>}
              </div>
            </article>
          ))}
          {!proposals.length && <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">Nessuna proposta ricevuta.</p>}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 p-5">
        <div className="flex items-center justify-between gap-4"><div><h2 className="font-display text-xl font-extrabold">Richieste utenti / ordini</h2><p className="mt-1 text-xs text-slate-500">{orders.length} richieste registrate</p></div><button type="button" onClick={exportOrders} disabled={!orders.length} className="inline-flex items-center gap-2 rounded-xl bg-[#ffe135] px-4 py-3 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"><Download className="h-4 w-4" /> Esporta Excel</button></div>
        {orders.length > 0 && <div className="mt-4 max-h-[420px] overflow-auto"><table className="w-full text-left text-xs"><thead className="sticky top-0 bg-slate-50"><tr><th className="p-3">Tipo</th><th className="p-3">Articolo</th><th className="p-3">Utente</th><th className="p-3">Email</th><th className="p-3">Variante</th><th className="p-3">Q.tà</th><th className="p-3">Data</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id} className="border-t border-slate-100"><td className="p-3">{order.kind === 'club' ? 'Club' : 'Team'}</td><td className="p-3 font-bold">{order.itemName}</td><td className="p-3">{order.name}</td><td className="p-3">{order.email}</td><td className="p-3">{order.variant || '—'}</td><td className="p-3">{order.quantity}</td><td className="p-3">{order.createdAt.slice(0, 10)}</td></tr>)}</tbody></table></div>}
      </section>
    </div>
  );
}
