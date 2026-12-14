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
import { Lang, useLanguage } from '@/i18n/LanguageContext';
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

interface ETSPageCopy {
  heroSubtitle: string;
  locationLabel: string;
  locationCity: string;
  locationStadium: string;
  dateLabel: string;
  dateValue: string;
  seeMapCta: string;
  countdownEyebrow: string;
  countdownOpenedTitle: string;
  countdownClosedTitle: string;
  countdownDateNote: string;
  unitDays: string;
  unitHours: string;
  unitMinutes: string;
  unitSeconds: string;
  countdownAria: (d: number, h: number, m: number, s: number) => string;
  goToPlayerZone: string;
  regNotReady: string;
  regOpeningSoon: string;
  playerZoneUnconfigured: string;
  playerZoneLater: string;
  offlinePreviewNotice: string;
  catalogsUnavailable: string;
  clubEyebrow: string;
  clubTitle: string;
  clubEmpty: string;
  requestBtn: string;
  teamEyebrow: string;
  teamTitle: string;
  teamIntro: string;
  teamNamePlaceholder: string;
  teamNameAria: string;
  proposalDescPlaceholder: string;
  proposalDescAria: string;
  proposalEmailPlaceholder: string;
  proposalEmailAria: string;
  variantsPlaceholder: string;
  variantsAria: string;
  pricePlaceholder: string;
  priceAria: string;
  shirtPhotosLabel: string;
  shirtPhotosHelp: string;
  preparingPhotos: string;
  photoPreviewAlt: (n: number) => string;
  removePhotoAria: (n: number) => string;
  photosCounterLabel: (count: number, max: number) => string;
  submitProposalBtn: string;
  listingsEyebrow: string;
  listingsTitle: string;
  listingsEmpty: string;
  listingPhotoAlt: (n: number, team: string) => string;
  modalEyebrow: string;
  modalTitlePrefix: string;
  closeAria: string;
  orderNameLabel: string;
  orderEmailLabel: string;
  orderVariantLabel: string;
  orderQtyLabel: string;
  orderNoteLabel: string;
  orderConsentLabel: string;
  submitOrderBtn: string;
  errInvalidPhotoType: string;
  errMaxPhotoInput: string;
  errCannotShrinkPhoto: string;
  errMaxPhotos: (max: number) => string;
  errPreparePhotos: string;
  errOrderInvalidContact: string;
  errOrderInvalidQty: string;
  errOrderConsent: string;
  errOrderOffline: string;
  okOrderSaved: string;
  errOrderFallback: string;
  errProposalFields: string;
  errProposalOffline: string;
  okProposalSaved: string;
  errProposalFallback: string;
}

const ETS_COPY: Record<Lang, ETSPageCopy> = {
  it: {
    heroSubtitle:
      'Roundnet Forlì organizza a Meldola una tappa dell’European Tour Series. Giugno 2027 · dettagli ufficiali da annunciare.',
    locationLabel: 'Location',
    locationCity: 'Meldola, Italia',
    locationStadium: 'Stadio Comunale “Tonino Pantieri”',
    dateLabel: 'Date',
    dateValue: 'Giugno 2027',
    seeMapCta: 'Vedi mappa interattiva ↓',
    countdownEyebrow: 'Registrazioni PlayerZone',
    countdownOpenedTitle: 'Apertura registrazioni',
    countdownClosedTitle: 'Le iscrizioni aprono tra',
    countdownDateNote: '17 marzo 2027 · orario Italia (Europe/Rome)',
    unitDays: 'GG',
    unitHours: 'HH',
    unitMinutes: 'MM',
    unitSeconds: 'SS',
    countdownAria: (d, h, m, s) => `${d} giorni, ${h} ore, ${m} minuti, ${s} secondi`,
    goToPlayerZone: 'Vai a PlayerZone',
    regNotReady: 'Registrazione non ancora disponibile',
    regOpeningSoon: 'Registrazione in apertura',
    playerZoneUnconfigured: 'Il link ufficiale PlayerZone non è ancora stato configurato.',
    playerZoneLater: 'Il link ufficiale sarà attivo solo dopo l’apertura delle registrazioni.',
    offlinePreviewNotice:
      'Anteprima offline: le richieste e le proposte saranno attive quando il backend Firebase sarà configurato. Qui non vengono salvati dati personali.',
    catalogsUnavailable: 'Cataloghi temporaneamente non disponibili.',
    clubEyebrow: 'Official club selection',
    clubTitle: 'Merch ETS del club',
    clubEmpty: 'Catalogo club in allestimento. Nessun prodotto pubblico al momento.',
    requestBtn: 'Richiedi',
    teamEyebrow: 'Marketplace team',
    teamTitle: 'Proponi la maglia della tua squadra',
    teamIntro:
      'Invia una proposta alla redazione. Sarà pubblicata solo dopo approvazione. Questa è una raccolta richieste: nessun pagamento online.',
    teamNamePlaceholder: 'Nome squadra',
    teamNameAria: 'Nome squadra',
    proposalDescPlaceholder: 'Descrizione o dettagli proposta',
    proposalDescAria: 'Descrizione proposta',
    proposalEmailPlaceholder: 'Email di contatto',
    proposalEmailAria: 'Email di contatto',
    variantsPlaceholder: 'Varianti o taglie (separate da virgola)',
    variantsAria: 'Varianti o taglie',
    pricePlaceholder: 'Prezzo indicativo (facoltativo)',
    priceAria: 'Prezzo indicativo',
    shirtPhotosLabel: 'Foto della maglia (massimo 3)',
    shirtPhotosHelp: 'JPEG, PNG o WebP · massimo 10 MB ciascuna. Le foto vengono ridotte e convertite in JPEG.',
    preparingPhotos: 'Preparazione foto…',
    photoPreviewAlt: (n) => `Anteprima foto ${n} della maglia`,
    removePhotoAria: (n) => `Rimuovi foto ${n}`,
    photosCounterLabel: (count, max) => `${count}/${max} foto`,
    submitProposalBtn: 'Invia proposta',
    listingsEyebrow: 'Listing approvati',
    listingsTitle: 'Maglie delle squadre',
    listingsEmpty: 'Nessuna proposta approvata ancora disponibile.',
    listingPhotoAlt: (n, team) => `Foto ${n} della maglia di ${team}`,
    modalEyebrow: 'Richiesta, senza pagamento',
    modalTitlePrefix: 'Ordine per',
    closeAria: 'Chiudi',
    orderNameLabel: 'Nome',
    orderEmailLabel: 'Email',
    orderVariantLabel: 'Variante / taglia',
    orderQtyLabel: 'Quantità',
    orderNoteLabel: 'Nota (facoltativa)',
    orderConsentLabel: 'Acconsento a conservare questi dati per gestire la richiesta.',
    submitOrderBtn: 'Registra richiesta',
    errInvalidPhotoType: 'Carica una foto JPEG, PNG o WebP.',
    errMaxPhotoInput: 'Ogni foto deve pesare al massimo 10 MB.',
    errCannotShrinkPhoto: 'Questa foto non può essere ridotta a una dimensione sicura.',
    errMaxPhotos: (max) => `Puoi allegare al massimo ${max} foto.`,
    errPreparePhotos: 'Impossibile elaborare le foto.',
    errOrderInvalidContact: 'Inserisci nome ed email validi.',
    errOrderInvalidQty: 'La quantità deve essere un numero da 1 a 20.',
    errOrderConsent: 'È necessario il consenso al trattamento dei dati per questa richiesta.',
    errOrderOffline:
      'Anteprima offline: il backend ETS non è configurato. La richiesta non è stata inviata e i dati non sono stati salvati.',
    okOrderSaved: 'Richiesta registrata. Nessun pagamento è stato effettuato.',
    errOrderFallback: 'Non è stato possibile registrare la richiesta. Riprova.',
    errProposalFields: 'Completa squadra, descrizione ed email valida.',
    errProposalOffline:
      'Anteprima offline: il backend ETS non è configurato. La proposta non è stata inviata e i dati non sono stati salvati.',
    okProposalSaved: 'Proposta ricevuta: sarà pubblicata solo dopo approvazione dell’amministratore.',
    errProposalFallback: 'Invio non riuscito. Riprova.',
  },
  en: {
    heroSubtitle:
      'Roundnet Forlì is hosting a stop of the European Tour Series in Meldola. June 2027 · official details to be announced.',
    locationLabel: 'Location',
    locationCity: 'Meldola, Italy',
    locationStadium: 'Tonino Pantieri Municipal Stadium',
    dateLabel: 'Dates',
    dateValue: 'June 2027',
    seeMapCta: 'View interactive map ↓',
    countdownEyebrow: 'PlayerZone Registration',
    countdownOpenedTitle: 'Registration is open',
    countdownClosedTitle: 'Registration opens in',
    countdownDateNote: 'March 17, 2027 · Italy time (Europe/Rome)',
    unitDays: 'DD',
    unitHours: 'HH',
    unitMinutes: 'MM',
    unitSeconds: 'SS',
    countdownAria: (d, h, m, s) => `${d} days, ${h} hours, ${m} minutes, ${s} seconds`,
    goToPlayerZone: 'Go to PlayerZone',
    regNotReady: 'Registration not yet available',
    regOpeningSoon: 'Registration opening soon',
    playerZoneUnconfigured: 'The official PlayerZone link has not been configured yet.',
    playerZoneLater: 'The official link will become active once registration opens.',
    offlinePreviewNotice:
      'Offline preview: requests and proposals will be active once the Firebase backend is configured. No personal data is saved here.',
    catalogsUnavailable: 'Catalogs temporarily unavailable.',
    clubEyebrow: 'Official club selection',
    clubTitle: 'Club ETS Merch',
    clubEmpty: 'Club catalog is being set up. No public items available right now.',
    requestBtn: 'Request',
    teamEyebrow: 'Team marketplace',
    teamTitle: 'Submit your team jersey',
    teamIntro:
      'Send a proposal to our editorial team. It will only be published after approval. This is a request form only: no online payment.',
    teamNamePlaceholder: 'Team name',
    teamNameAria: 'Team name',
    proposalDescPlaceholder: 'Description or proposal details',
    proposalDescAria: 'Proposal description',
    proposalEmailPlaceholder: 'Contact email',
    proposalEmailAria: 'Contact email',
    variantsPlaceholder: 'Variants or sizes (comma-separated)',
    variantsAria: 'Variants or sizes',
    pricePlaceholder: 'Indicative price (optional)',
    priceAria: 'Indicative price',
    shirtPhotosLabel: 'Jersey photos (max 3)',
    shirtPhotosHelp: 'JPEG, PNG or WebP · max 10 MB each. Photos are resized and converted to JPEG.',
    preparingPhotos: 'Preparing photos…',
    photoPreviewAlt: (n) => `Jersey photo preview ${n}`,
    removePhotoAria: (n) => `Remove photo ${n}`,
    photosCounterLabel: (count, max) => `${count}/${max} photos`,
    submitProposalBtn: 'Send proposal',
    listingsEyebrow: 'Approved listings',
    listingsTitle: 'Team jerseys',
    listingsEmpty: 'No approved proposals available yet.',
    listingPhotoAlt: (n, team) => `Photo ${n} of ${team} jersey`,
    modalEyebrow: 'Request only, no payment',
    modalTitlePrefix: 'Request for',
    closeAria: 'Close',
    orderNameLabel: 'Name',
    orderEmailLabel: 'Email',
    orderVariantLabel: 'Variant / size',
    orderQtyLabel: 'Quantity',
    orderNoteLabel: 'Note (optional)',
    orderConsentLabel: 'I consent to these details being stored to handle this request.',
    submitOrderBtn: 'Submit request',
    errInvalidPhotoType: 'Please upload a JPEG, PNG or WebP photo.',
    errMaxPhotoInput: 'Each photo must be at most 10 MB.',
    errCannotShrinkPhoto: 'This photo could not be compressed to a safe size.',
    errMaxPhotos: (max) => `You can attach up to ${max} photos.`,
    errPreparePhotos: 'Could not process the photos.',
    errOrderInvalidContact: 'Please enter a valid name and email.',
    errOrderInvalidQty: 'Quantity must be a whole number from 1 to 20.',
    errOrderConsent: 'Consent to process your data is required for this request.',
    errOrderOffline:
      'Offline preview: the ETS backend is not configured. Your request was not sent and data was not saved.',
    okOrderSaved: 'Request recorded. No payment has been made.',
    errOrderFallback: 'Could not submit your request. Please try again.',
    errProposalFields: 'Please complete team name, description and a valid email.',
    errProposalOffline:
      'Offline preview: the ETS backend is not configured. Your proposal was not sent and data was not saved.',
    okProposalSaved: 'Proposal received: it will be published only after admin approval.',
    errProposalFallback: 'Submission failed. Please try again.',
  },
  fr: {
    heroSubtitle:
      'Roundnet Forlì organise à Meldola une étape de l’European Tour Series. Juin 2027 · détails officiels à venir.',
    locationLabel: 'Lieu',
    locationCity: 'Meldola, Italie',
    locationStadium: 'Stade Municipal « Tonino Pantieri »',
    dateLabel: 'Dates',
    dateValue: 'Juin 2027',
    seeMapCta: 'Voir la carte interactive ↓',
    countdownEyebrow: 'Inscriptions PlayerZone',
    countdownOpenedTitle: 'Ouverture des inscriptions',
    countdownClosedTitle: 'Les inscriptions ouvrent dans',
    countdownDateNote: '17 mars 2027 · heure d’Italie (Europe/Rome)',
    unitDays: 'JJ',
    unitHours: 'HH',
    unitMinutes: 'MM',
    unitSeconds: 'SS',
    countdownAria: (d, h, m, s) => `${d} jours, ${h} heures, ${m} minutes, ${s} secondes`,
    goToPlayerZone: 'Aller sur PlayerZone',
    regNotReady: 'Inscription pas encore disponible',
    regOpeningSoon: 'Ouverture prochaine des inscriptions',
    playerZoneUnconfigured: 'Le lien officiel PlayerZone n’a pas encore été configuré.',
    playerZoneLater: 'Le lien officiel sera actif dès l’ouverture des inscriptions.',
    offlinePreviewNotice:
      'Aperçu hors ligne : les demandes et propositions seront actives dès que Firebase sera configuré. Aucune donnée personnelle n’est enregistrée ici.',
    catalogsUnavailable: 'Catalogues temporairement indisponibles.',
    clubEyebrow: 'Sélection officielle du club',
    clubTitle: 'Merch ETS du club',
    clubEmpty: 'Catalogue du club en préparation. Aucun article public pour le moment.',
    requestBtn: 'Demander',
    teamEyebrow: 'Marketplace des équipes',
    teamTitle: 'Propose le maillot de ton équipe',
    teamIntro:
      'Envoie une proposition à notre rédaction. Elle ne sera publiée qu’après validation. Il s’agit d’une collecte de demandes : aucun paiement en ligne.',
    teamNamePlaceholder: 'Nom de l’équipe',
    teamNameAria: 'Nom de l’équipe',
    proposalDescPlaceholder: 'Description ou détails de la proposition',
    proposalDescAria: 'Description de la proposition',
    proposalEmailPlaceholder: 'Email de contact',
    proposalEmailAria: 'Email de contact',
    variantsPlaceholder: 'Variantes ou tailles (séparées par des virgules)',
    variantsAria: 'Variantes ou tailles',
    pricePlaceholder: 'Prix indicatif (facultatif)',
    priceAria: 'Prix indicatif',
    shirtPhotosLabel: 'Photos du maillot (3 maximum)',
    shirtPhotosHelp: 'JPEG, PNG ou WebP · 10 Mo max chacune. Les photos sont redimensionnées et converties en JPEG.',
    preparingPhotos: 'Préparation des photos…',
    photoPreviewAlt: (n) => `Aperçu photo ${n} du maillot`,
    removePhotoAria: (n) => `Supprimer la photo ${n}`,
    photosCounterLabel: (count, max) => `${count}/${max} photos`,
    submitProposalBtn: 'Envoyer la proposition',
    listingsEyebrow: 'Annonces approuvées',
    listingsTitle: 'Maillots des équipes',
    listingsEmpty: 'Aucune proposition approuvée disponible pour le moment.',
    listingPhotoAlt: (n, team) => `Photo ${n} du maillot de ${team}`,
    modalEyebrow: 'Demande sans paiement',
    modalTitlePrefix: 'Demande pour',
    closeAria: 'Fermer',
    orderNameLabel: 'Nom',
    orderEmailLabel: 'Email',
    orderVariantLabel: 'Variante / taille',
    orderQtyLabel: 'Quantité',
    orderNoteLabel: 'Note (facultative)',
    orderConsentLabel: 'J’accepte que ces données soient conservées pour traiter ma demande.',
    submitOrderBtn: 'Enregistrer la demande',
    errInvalidPhotoType: 'Importe une photo JPEG, PNG ou WebP.',
    errMaxPhotoInput: 'Chaque photo doit peser au maximum 10 Mo.',
    errCannotShrinkPhoto: 'Cette photo ne peut pas être réduite à une taille sûre.',
    errMaxPhotos: (max) => `Tu peux joindre au maximum ${max} photos.`,
    errPreparePhotos: 'Impossible de traiter les photos.',
    errOrderInvalidContact: 'Saisis un nom et un email valides.',
    errOrderInvalidQty: 'La quantité doit être un entier entre 1 et 20.',
    errOrderConsent: 'Ton consentement est requis pour traiter cette demande.',
    errOrderOffline:
      'Aperçu hors ligne : le backend ETS n’est pas configuré. La demande n’a pas été envoyée et aucune donnée n’a été enregistrée.',
    okOrderSaved: 'Demande enregistrée. Aucun paiement n’a été effectué.',
    errOrderFallback: 'Impossible d’enregistrer la demande. Réessaie.',
    errProposalFields: 'Renseigne l’équipe, la description et un email valide.',
    errProposalOffline:
      'Aperçu hors ligne : le backend ETS n’est pas configuré. La proposition n’a pas été envoyée et aucune donnée n’a été enregistrée.',
    okProposalSaved: 'Proposition reçue : elle sera publiée uniquement après validation par l’administrateur.',
    errProposalFallback: 'Échec de l’envoi. Réessaie.',
  },
  de: {
    heroSubtitle:
      'Roundnet Forlì richtet in Meldola einen Stopp der European Tour Series aus. Juni 2027 · offizielle Details folgen.',
    locationLabel: 'Standort',
    locationCity: 'Meldola, Italien',
    locationStadium: 'Städtisches Stadion „Tonino Pantieri“',
    dateLabel: 'Datum',
    dateValue: 'Juni 2027',
    seeMapCta: 'Interaktive Karte ansehen ↓',
    countdownEyebrow: 'PlayerZone-Anmeldung',
    countdownOpenedTitle: 'Anmeldung geöffnet',
    countdownClosedTitle: 'Anmeldestart in',
    countdownDateNote: '17. März 2027 · italienische Zeit (Europe/Rome)',
    unitDays: 'TT',
    unitHours: 'HH',
    unitMinutes: 'MM',
    unitSeconds: 'SS',
    countdownAria: (d, h, m, s) => `${d} Tage, ${h} Stunden, ${m} Minuten, ${s} Sekunden`,
    goToPlayerZone: 'Zu PlayerZone',
    regNotReady: 'Anmeldung noch nicht verfügbar',
    regOpeningSoon: 'Anmeldung öffnet bald',
    playerZoneUnconfigured: 'Der offizielle PlayerZone-Link wurde noch nicht hinterlegt.',
    playerZoneLater: 'Der offizielle Link wird aktiv, sobald die Anmeldung öffnet.',
    offlinePreviewNotice:
      'Offline-Vorschau: Anfragen und Vorschläge sind aktiv, sobald das Firebase-Backend konfiguriert ist. Hier werden keine personenbezogenen Daten gespeichert.',
    catalogsUnavailable: 'Kataloge vorübergehend nicht verfügbar.',
    clubEyebrow: 'Offizielle Club-Auswahl',
    clubTitle: 'Club-ETS-Merch',
    clubEmpty: 'Club-Katalog wird gerade aufgebaut. Derzeit keine öffentlichen Artikel.',
    requestBtn: 'Anfragen',
    teamEyebrow: 'Team-Marktplatz',
    teamTitle: 'Reiche dein Team-Trikot ein',
    teamIntro:
      'Sende einen Vorschlag an die Redaktion. Eine Veröffentlichung erfolgt erst nach Freigabe. Dies ist nur eine Bedarfsabfrage ohne Online-Zahlung.',
    teamNamePlaceholder: 'Teamname',
    teamNameAria: 'Teamname',
    proposalDescPlaceholder: 'Beschreibung oder Details zum Vorschlag',
    proposalDescAria: 'Vorschlagsbeschreibung',
    proposalEmailPlaceholder: 'Kontakt-E-Mail',
    proposalEmailAria: 'Kontakt-E-Mail',
    variantsPlaceholder: 'Varianten oder Größen (mit Komma trennen)',
    variantsAria: 'Varianten oder Größen',
    pricePlaceholder: 'Richtpreis (optional)',
    priceAria: 'Richtpreis',
    shirtPhotosLabel: 'Trikotfotos (max. 3)',
    shirtPhotosHelp: 'JPEG, PNG oder WebP · max. 10 MB pro Bild. Fotos werden verkleinert und in JPEG umgewandelt.',
    preparingPhotos: 'Fotos werden vorbereitet…',
    photoPreviewAlt: (n) => `Vorschau Trikotfoto ${n}`,
    removePhotoAria: (n) => `Foto ${n} entfernen`,
    photosCounterLabel: (count, max) => `${count}/${max} Fotos`,
    submitProposalBtn: 'Vorschlag senden',
    listingsEyebrow: 'Freigegebene Angebote',
    listingsTitle: 'Team-Trikots',
    listingsEmpty: 'Noch keine freigegebenen Vorschläge verfügbar.',
    listingPhotoAlt: (n, team) => `Foto ${n} des Trikots von ${team}`,
    modalEyebrow: 'Unverbindliche Anfrage',
    modalTitlePrefix: 'Anfrage für',
    closeAria: 'Schließen',
    orderNameLabel: 'Name',
    orderEmailLabel: 'E-Mail',
    orderVariantLabel: 'Variante / Größe',
    orderQtyLabel: 'Menge',
    orderNoteLabel: 'Notiz (optional)',
    orderConsentLabel: 'Ich willige ein, dass diese Daten zur Bearbeitung meiner Anfrage gespeichert werden.',
    submitOrderBtn: 'Anfrage absenden',
    errInvalidPhotoType: 'Bitte lade ein JPEG-, PNG- oder WebP-Foto hoch.',
    errMaxPhotoInput: 'Jedes Foto darf maximal 10 MB groß sein.',
    errCannotShrinkPhoto: 'Dieses Foto konnte nicht auf eine sichere Größe komprimiert werden.',
    errMaxPhotos: (max) => `Du kannst maximal ${max} Fotos anhängen.`,
    errPreparePhotos: 'Fotos konnten nicht verarbeitet werden.',
    errOrderInvalidContact: 'Bitte gib einen gültigen Namen und eine E-Mail-Adresse ein.',
    errOrderInvalidQty: 'Die Menge muss eine ganze Zahl zwischen 1 und 20 sein.',
    errOrderConsent: 'Für diese Anfrage ist die Einwilligung zur Datenverarbeitung erforderlich.',
    errOrderOffline:
      'Offline-Vorschau: Das ETS-Backend ist nicht konfiguriert. Deine Anfrage wurde nicht gesendet und es wurden keine Daten gespeichert.',
    okOrderSaved: 'Anfrage registriert. Es erfolgte keine Zahlung.',
    errOrderFallback: 'Die Anfrage konnte nicht gespeichert werden. Bitte erneut versuchen.',
    errProposalFields: 'Bitte Teamname, Beschreibung und gültige E-Mail angeben.',
    errProposalOffline:
      'Offline-Vorschau: Das ETS-Backend ist nicht konfiguriert. Dein Vorschlag wurde nicht gesendet und es wurden keine Daten gespeichert.',
    okProposalSaved: 'Vorschlag erhalten: Veröffentlichung erfolgt erst nach Admin-Freigabe.',
    errProposalFallback: 'Senden fehlgeschlagen. Bitte erneut versuchen.',
  },
};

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

async function compressShirtPhoto(file: File, copy: ETSPageCopy): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error(copy.errInvalidPhotoType);
  }
  if (file.size > MAX_INPUT_PHOTO_SIZE) {
    throw new Error(copy.errMaxPhotoInput);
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
      if (!context) throw new Error(copy.errPreparePhotos);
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
  throw new Error(copy.errCannotShrinkPhoto);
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

function Countdown({ copy }: { copy: ETSPageCopy }) {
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
            {copy.countdownEyebrow}
          </p>
          <h2 id="registration-title" className="mt-2 font-display text-2xl font-extrabold sm:text-4xl">
            {opened ? copy.countdownOpenedTitle : copy.countdownClosedTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-300">{copy.countdownDateNote}</p>
        </div>

        {!opened ? (
          <div className="grid grid-cols-4 gap-2" aria-live="polite" aria-label={copy.countdownAria(days, hours, minutes, seconds)}>
            {[
              [copy.unitDays, days],
              [copy.unitHours, hours],
              [copy.unitMinutes, minutes],
              [copy.unitSeconds, seconds],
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
          {copy.goToPlayerZone} <ExternalLink className="h-4 w-4" />
        </a>
      ) : (
        <button type="button" disabled className="mt-6 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 font-display font-bold text-slate-300 sm:w-auto" aria-describedby="registration-unavailable">
          <Clock3 className="h-4 w-4" />
          {opened ? copy.regNotReady : copy.regOpeningSoon}
        </button>
      )}
      <p id="registration-unavailable" className="mt-3 text-xs text-slate-400">
        {opened && !url ? copy.playerZoneUnconfigured : copy.playerZoneLater}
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
  const { lang } = useLanguage();
  const copy = ETS_COPY[lang];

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
        setFeedback({ type: 'error', text: ETS_COPY[lang].catalogsUnavailable });
      });
  }, [lang]);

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
      setPhotoError(copy.errMaxPhotos(MAX_TEAM_SHIRT_PHOTOS));
      return;
    }

    setPhotoError(null);
    setCompressingPhotos(true);
    try {
      const photos = await Promise.all(files.map((file) => compressShirtPhoto(file, copy)));
      setProposalForm((previous) => ({
        ...previous,
        photos: [...previous.photos, ...photos],
      }));
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : copy.errPreparePhotos);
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
      setFeedback({ type: 'error', text: copy.errOrderInvalidContact });
      return;
    }
    const quantity = Number(orderForm.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      setFeedback({ type: 'error', text: copy.errOrderInvalidQty });
      return;
    }
    if (!orderForm.consent) {
      setFeedback({ type: 'error', text: copy.errOrderConsent });
      return;
    }
    if (!isNewsletterApiConfigured()) {
      setFeedback({ type: 'error', text: copy.errOrderOffline });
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
      setFeedback({ type: 'ok', text: copy.okOrderSaved });
      setSelected(null);
      setOrderForm({ name: '', email: '', variant: '', quantity: '1', note: '', consent: false });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: getETSPublicSubmissionError(error, copy.errOrderFallback),
      });
    } finally {
      setLoading(false);
    }
  };

  const submitProposal = async (event: FormEvent) => {
    event.preventDefault();
    if (!proposalForm.teamName.trim() || !proposalForm.description.trim() || !isValidEmail(proposalForm.email.trim())) {
      setProposalFeedback({ type: 'error', text: copy.errProposalFields });
      return;
    }
    if (!isNewsletterApiConfigured()) {
      setProposalFeedback({ type: 'error', text: copy.errProposalOffline });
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
      setProposalFeedback({ type: 'ok', text: copy.okProposalSaved });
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
        text: getETSPublicSubmissionError(error, copy.errProposalFallback),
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
                {copy.heroSubtitle}
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-[#67e8f9] shrink-0" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">{copy.locationLabel}</p>
                  <p className="font-bold">{copy.locationCity}</p>
                  <p className="text-xs text-slate-300">{copy.locationStadium}</p>
                </div>
              </div>
              <div className="mt-4 border-t border-white/10 pt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">{copy.dateLabel}</p>
                  <p className="mt-1 font-bold text-[#ffe135]">{copy.dateValue}</p>
                </div>
                <a
                  href="#venue-map"
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ffe135] hover:text-slate-950 transition"
                >
                  {copy.seeMapCta}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Countdown copy={copy} />
        {!isNewsletterApiConfigured() && (
          <p role="status" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            {copy.offlinePreviewNotice}
          </p>
        )}

        <ETSVenueMap />

        <section className="mt-16" aria-labelledby="club-merch-title">
          <div className="flex items-end justify-between gap-4"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">{copy.clubEyebrow}</p><h2 id="club-merch-title" className="mt-2 font-display text-3xl font-extrabold text-slate-950 sm:text-5xl">{copy.clubTitle}</h2></div><Package className="hidden h-10 w-10 text-slate-300 sm:block" /></div>
          {clubProducts.length ? (
            <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {clubProducts.filter((product) => product.active).map((product) => (
                <article key={product.id} className="group flex min-h-64 flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <div className="flex h-24 items-center justify-center rounded-2xl bg-slate-950 text-center text-[#ffe135]"><Shirt className="h-9 w-9" /><span className="ml-3 font-display text-xl font-black">ETS FORLÌ</span></div>
                  <div className="mt-5"><h3 className="font-display text-xl font-extrabold">{product.name}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description}</p>{product.priceLabel && <p className="mt-3 font-mono text-xs font-bold text-emerald-800">{product.priceLabel}</p>}</div>
                  <button type="button" onClick={() => { setSelected({ kind: 'club', item: product }); setOrderForm((prev) => ({ ...prev, variant: product.variants[0] ?? '' })); setFeedback(null); }} className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800">{copy.requestBtn} <ArrowRight className="h-4 w-4" /></button>
                </article>
              ))}
            </div>
          ) : <div className="mt-7 rounded-3xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">{copy.clubEmpty}</div>}
        </section>

        <section className="mt-16" aria-labelledby="team-title">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-[2rem] bg-[#ffe135] p-6 sm:p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-slate-700">{copy.teamEyebrow}</p>
              <h2 id="team-title" className="mt-2 font-display text-3xl font-extrabold leading-tight text-slate-950 sm:text-5xl">{copy.teamTitle}</h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-800">{copy.teamIntro}</p>
              <form onSubmit={submitProposal} className="mt-6 space-y-3">
                <input required maxLength={80} value={proposalForm.teamName} onChange={(e) => setProposalForm({ ...proposalForm, teamName: e.target.value })} placeholder={copy.teamNamePlaceholder} aria-label={copy.teamNameAria} className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <textarea required maxLength={1000} rows={4} value={proposalForm.description} onChange={(e) => setProposalForm({ ...proposalForm, description: e.target.value })} placeholder={copy.proposalDescPlaceholder} aria-label={copy.proposalDescAria} className="w-full resize-y rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <input required type="email" maxLength={254} value={proposalForm.email} onChange={(e) => setProposalForm({ ...proposalForm, email: e.target.value })} placeholder={copy.proposalEmailPlaceholder} aria-label={copy.proposalEmailAria} className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <input maxLength={300} value={proposalForm.variants} onChange={(e) => setProposalForm({ ...proposalForm, variants: e.target.value })} placeholder={copy.variantsPlaceholder} aria-label={copy.variantsAria} className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <input maxLength={100} value={proposalForm.priceLabel} onChange={(e) => setProposalForm({ ...proposalForm, priceLabel: e.target.value })} placeholder={copy.pricePlaceholder} aria-label={copy.priceAria} className="w-full rounded-xl border border-slate-950/15 bg-white px-4 py-3 text-sm outline-none" />
                <div>
                  <label htmlFor="team-shirt-photos" className="block text-sm font-bold text-slate-950">
                    {copy.shirtPhotosLabel}
                  </label>
                  <p id="team-shirt-photos-help" className="mt-1 text-xs text-slate-700">
                    {copy.shirtPhotosHelp}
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
                      <Loader2 className="h-4 w-4 animate-spin" /> {copy.preparingPhotos}
                    </p>
                  )}
                  {photoError && <p role="alert" className="mt-2 text-xs font-bold text-rose-800">{photoError}</p>}
                  {proposalForm.photos.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {proposalForm.photos.map((photo, index) => (
                        <figure key={`${index}-${photo.length}`} className="relative overflow-hidden rounded-xl border border-slate-950/15 bg-white">
                          <img
                            src={photo}
                            alt={copy.photoPreviewAlt(index + 1)}
                            className="aspect-square w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeProposalPhoto(index)}
                            aria-label={copy.removePhotoAria(index + 1)}
                            className="absolute right-1 top-1 rounded-full bg-slate-950/85 p-1.5 text-white focus-visible:outline-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </figure>
                      ))}
                    </div>
                  )}
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-slate-700">
                    <ImagePlus className="h-3.5 w-3.5" /> {copy.photosCounterLabel(proposalForm.photos.length, MAX_TEAM_SHIRT_PHOTOS)}
                  </p>
                </div>
                {proposalFeedback && <p role="status" className={`rounded-xl px-3 py-2 text-sm font-bold ${proposalFeedback.type === 'ok' ? 'bg-emerald-900 text-white' : 'bg-rose-100 text-rose-900'}`}>{proposalFeedback.text}</p>}
                <button type="submit" disabled={loading || compressingPhotos} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {copy.submitProposalBtn}</button>
              </form>
            </div>

            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">{copy.listingsEyebrow}</p>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-slate-950">{copy.listingsTitle}</h3>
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
                              alt={copy.listingPhotoAlt(index + 1, listing.teamName)}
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
                      <button type="button" onClick={() => { setSelected({ kind: 'team', item: listing }); setOrderForm((prev) => ({ ...prev, variant: listing.variants[0] ?? '' })); setFeedback(null); }} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold hover:border-emerald-600">{copy.requestBtn} <ArrowRight className="h-4 w-4" /></button>
                    </article>
                  ))}
                </div>
              ) : <div className="mt-5 rounded-3xl border border-dashed border-slate-300 p-8 text-sm text-slate-600">{copy.listingsEmpty}</div>}
            </div>
          </div>
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="order-title">
          <div ref={orderDialogRef} className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[2rem] bg-white p-5 shadow-2xl sm:p-7" tabIndex={-1}>
            <div className="flex items-start justify-between gap-4"><div><p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-800">{copy.modalEyebrow}</p><h2 id="order-title" className="mt-1 font-display text-2xl font-extrabold">{copy.modalTitlePrefix} {'teamName' in selected.item ? selected.item.teamName : selected.item.name}</h2></div><button type="button" onClick={() => setSelected(null)} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-bold" aria-label={copy.closeAria}>×</button></div>
            <form onSubmit={submitOrder} className="mt-5 space-y-3">
              <label className="block text-xs font-bold text-slate-700">{copy.orderNameLabel}<input required maxLength={100} value={orderForm.name} onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              <label className="block text-xs font-bold text-slate-700">{copy.orderEmailLabel}<input required type="email" maxLength={254} value={orderForm.email} onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              {variants.length > 0 && <label className="block text-xs font-bold text-slate-700">{copy.orderVariantLabel}<select value={orderForm.variant} onChange={(e) => setOrderForm({ ...orderForm, variant: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm">{variants.map((variant) => <option key={variant}>{variant}</option>)}</select></label>}
              <label className="block text-xs font-bold text-slate-700">{copy.orderQtyLabel}<input required type="number" min={1} max={20} value={orderForm.quantity} onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              <label className="block text-xs font-bold text-slate-700">{copy.orderNoteLabel}<textarea maxLength={500} rows={3} value={orderForm.note} onChange={(e) => setOrderForm({ ...orderForm, note: e.target.value })} className="mt-1 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm" /></label>
              <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed"><input type="checkbox" checked={orderForm.consent} onChange={(e) => setOrderForm({ ...orderForm, consent: e.target.checked })} className="mt-0.5" />{copy.orderConsentLabel}</label>
              {feedback && <p role="alert" className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${feedback.type === 'ok' ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>{feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4" />}{feedback.text}</p>}
              <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3.5 font-bold text-white disabled:opacity-60">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {copy.submitOrderBtn}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
