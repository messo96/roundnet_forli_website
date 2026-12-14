import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { openCookieSettings } from '@/utils/cookieConsent';

const LAST_UPDATE = '14 dicembre 2026';
const CONTACT_EMAIL = 'rdnforli@gmail.com';

const STORAGE_ITEMS = [
  {
    name: 'rf_cookie_consent_v1',
    purpose: 'Memorizza la scelta fatta nel banner cookie.',
    type: 'Tecnico · localStorage',
    duration: 'Fino a cancellazione manuale',
  },
  {
    name: 'rf_lang_v1',
    purpose: 'Ricorda la lingua scelta (IT, EN, FR, DE).',
    type: 'Tecnico · localStorage',
    duration: 'Fino a cancellazione manuale',
  },
  {
    name: 'rf_events_*, rf_newsletter_posts_*, rf_subscribers_*',
    purpose: 'Copia locale dei contenuti per un caricamento più rapido del sito.',
    type: 'Tecnico · localStorage',
    duration: 'Fino a cancellazione manuale',
  },
  {
    name: 'firebase:authUser:* (solo area riservata)',
    purpose: 'Mantiene la sessione dell’amministratore dopo il login con Google.',
    type: 'Tecnico · IndexedDB',
    duration: 'Fino al logout',
  },
];

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-slate-200 pt-8">
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-800">{children}</div>
    </section>
  );
}

export function PrivacyPage() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash ? hash.slice(1) : pathname === '/cookie' ? 'cookie' : '';
    if (!target) return;
    window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, [pathname, hash]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-emerald-900">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Informativa
      </span>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
        Privacy e Cookie Policy
      </h1>
      <p className="mt-3 text-sm text-slate-700">
        Ultimo aggiornamento: {LAST_UPDATE} · Sito: roundnet-forli.it
      </p>

      <nav aria-label="Indice" className="mt-6 flex flex-wrap gap-2 text-sm font-bold">
        {[
          ['titolare', 'Titolare'],
          ['dati', 'Dati trattati'],
          ['diritti', 'I tuoi diritti'],
          ['cookie', 'Cookie'],
          ['terze-parti', 'Servizi di terze parti'],
        ].map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-slate-900 hover:border-emerald-700 hover:text-emerald-900"
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-10">
        <Section id="titolare" title="Titolare del trattamento">
          <p>
            Il titolare del trattamento è <strong>Roundnet Forlì</strong> (Forlì, Italia). Per
            qualsiasi richiesta relativa ai tuoi dati personali puoi scrivere a{' '}
            <a
              className="font-bold text-emerald-900 underline underline-offset-2"
              href={`mailto:${CONTACT_EMAIL}?subject=Richiesta%20privacy%20Roundnet%20Forl%C3%AC`}
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>

        <Section id="dati" title="Quali dati trattiamo e perché">
          <h3 className="font-display text-lg font-bold text-slate-950">Newsletter</h3>
          <p>
            Se ti iscrivi alla newsletter raccogliamo il tuo <strong>indirizzo email</strong>, la
            sezione del sito da cui ti sei iscritto e la data di iscrizione. Li usiamo solo per
            inviarti aggiornamenti su allenamenti, eventi e tornei di Roundnet Forlì. Base
            giuridica: il tuo <strong>consenso</strong> (art. 6.1.a GDPR), revocabile in qualsiasi
            momento scrivendoci. I dati sono conservati fino alla tua disiscrizione.
          </p>
          <h3 className="font-display text-lg font-bold text-slate-950">Navigazione</h3>
          <p>
            Il sito è ospitato su GitHub Pages: il fornitore può registrare dati tecnici di
            connessione (ad esempio indirizzo IP, data e ora, pagina richiesta) per garantire
            sicurezza e funzionamento del servizio. Roundnet Forlì non utilizza strumenti di
            analisi statistica né di profilazione.
          </p>
          <h3 className="font-display text-lg font-bold text-slate-950">Contatti</h3>
          <p>
            Se ci scrivi via email, Instagram o WhatsApp trattiamo i dati che ci comunichi per
            risponderti (base giuridica: richiesta dell’interessato / legittimo interesse).
          </p>
          <h3 className="font-display text-lg font-bold text-slate-950">Area riservata</h3>
          <p>
            L’area amministrativa è accessibile solo al gestore del sito tramite account Google
            (Firebase Authentication).
          </p>
        </Section>

        <Section id="destinatari" title="Destinatari e trasferimenti">
          <p>
            I dati possono essere trattati da fornitori che operano come responsabili del
            trattamento: <strong>Google Firebase</strong> (autenticazione e database Firestore per
            iscritti, eventi e comunicati) e <strong>GitHub Pages</strong> (hosting). Tali
            fornitori possono trasferire dati verso paesi extra UE sulla base di garanzie adeguate
            (clausole contrattuali standard / EU-US Data Privacy Framework). I dati non vengono
            venduti né ceduti a terzi per finalità di marketing.
          </p>
        </Section>

        <Section id="diritti" title="I tuoi diritti">
          <p>
            Puoi chiedere in ogni momento accesso, rettifica, cancellazione, limitazione,
            portabilità e opposizione al trattamento, oltre a revocare il consenso, scrivendo a{' '}
            <a
              className="font-bold text-emerald-900 underline underline-offset-2"
              href={`mailto:${CONTACT_EMAIL}`}
            >
              {CONTACT_EMAIL}
            </a>
            . Hai inoltre diritto di proporre reclamo al{' '}
            <a
              className="font-bold text-emerald-900 underline underline-offset-2"
              href="https://www.garanteprivacy.it"
              target="_blank"
              rel="noopener noreferrer"
            >
              Garante per la protezione dei dati personali
            </a>
            .
          </p>
        </Section>

        <Section id="cookie" title="Cookie Policy">
          <p>
            Questo sito <strong>non utilizza cookie di profilazione, pubblicitari o di analisi
            statistica</strong>. Usa esclusivamente strumenti tecnici (localStorage / IndexedDB del
            browser), necessari al funzionamento e alle preferenze dell’utente: per questo non è
            richiesto il consenso preventivo ai sensi dell’art. 122 del Codice Privacy.
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-300">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <caption className="sr-only">Elenco degli strumenti tecnici utilizzati dal sito</caption>
              <thead className="bg-slate-100 text-slate-950">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">Nome</th>
                  <th scope="col" className="px-4 py-3 font-bold">Finalità</th>
                  <th scope="col" className="px-4 py-3 font-bold">Tipo</th>
                  <th scope="col" className="px-4 py-3 font-bold">Durata</th>
                </tr>
              </thead>
              <tbody>
                {STORAGE_ITEMS.map((item) => (
                  <tr key={item.name} className="border-t border-slate-200 align-top">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-950">{item.name}</td>
                    <td className="px-4 py-3 text-slate-800">{item.purpose}</td>
                    <td className="px-4 py-3 text-slate-800">{item.type}</td>
                    <td className="px-4 py-3 text-slate-800">{item.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            La scelta effettuata nel banner (&quot;Accetta tutto&quot; / &quot;Solo necessari&quot;)
            viene applicata a eventuali servizi facoltativi che potremo introdurre in futuro: nessun
            servizio non necessario verrà attivato senza il tuo consenso. Puoi cambiare idea in
            qualsiasi momento:
          </p>
          <button
            type="button"
            onClick={openCookieSettings}
            className="inline-flex items-center rounded-2xl bg-[#ffe135] px-5 py-3 font-display text-sm font-bold text-slate-950 shadow-sm hover:bg-[#facc15] cursor-pointer"
          >
            Modifica le preferenze cookie
          </button>
          <p>
            Puoi inoltre eliminare i dati salvati dal sito dalle impostazioni del tuo browser.
          </p>
        </Section>

        <Section id="terze-parti" title="Servizi e link di terze parti">
          <p>
            Il sito contiene link verso Instagram, TikTok, YouTube e WhatsApp: cliccandoli lasci
            roundnet-forli.it e i tuoi dati saranno trattati secondo le informative di tali
            piattaforme. I caratteri tipografici (font) sono ospitati direttamente su questo sito:
            non vengono richiesti a server esterni.
          </p>
        </Section>

        <Section id="modifiche" title="Modifiche">
          <p>
            Possiamo aggiornare questa informativa; la data in alto indica l’ultima revisione. Per
            domande puoi sempre{' '}
            <Link to="/" className="font-bold text-emerald-900 underline underline-offset-2">
              tornare alla home
            </Link>{' '}
            o scriverci a {CONTACT_EMAIL}.
          </p>
        </Section>
      </div>
    </div>
  );
}
