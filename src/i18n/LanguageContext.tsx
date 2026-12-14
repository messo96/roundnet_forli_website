import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'it' | 'en' | 'fr' | 'de';

export const LANGUAGES: { code: Lang; label: string; flag: string }[] = [
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
];

const STORAGE_KEY = 'rf_lang_v1';

const DICTIONARY = {
  it: {
    // Nav & Header
    'nav.home': 'Home',
    'nav.events': 'Eventi',
    'nav.gallery': 'Galleria',
    'nav.newsletter': 'Newsletter',
    'nav.howToPlay': 'Come si gioca',
    'nav.ets': 'ETS Forlì',
    'brand.sub': 'Squadra & Community',

    // Hero Home
    'hero.subtitle': 'Sport a 360°, community inclusiva, nessun limite.',
    'hero.ctaEvents': 'Prossimi eventi',
    'hero.ctaHowToPlay': 'Come si gioca?',
    'hero.contactLead': 'Scrivici se vuoi provare — prima prova gratuita',
    'hero.contactIg': 'Scrivici su Instagram',
    'hero.contactWa': 'Scrivici su WhatsApp',

    // Home sections
    'home.latestEvents': 'Ultimi eventi',
    'home.seeAll': 'Vedi tutti',
    'home.fromArchive': "Dall'archivio",
    'home.allPosts': 'Tutti i comunicati',
    'home.readMore': 'Leggi tutto',
    'home.followIg': 'Seguici su Instagram',
    'home.openProfile': 'Apri profilo',
    'home.igSharedPost': 'Post condiviso da',
    'home.collectionsTitle': 'Collezioni',
    'home.goToGallery': 'Vai alla galleria',

    // Map
    'map.title': 'Club in Italia',
    'map.hint': 'Passa o clicca',
    'map.homeBadge': 'Home',
    'map.growing': 'In crescita · Nuovi club presto in tutta Italia',

    // Newsletter Box
    'nl.badge': 'Community Mailing List',
    'nl.title': 'Resta sempre in campo con noi',
    'nl.subtitle': 'Aggiornamenti su tornei, eventi e novità del team. Zero spam.',
    'nl.placeholder': 'la.tua@email.it',
    'nl.submit': 'Iscriviti',
    'nl.privacy': 'Nessuno spam. Puoi cancellarti in qualsiasi momento con un clic.',

    // Events page
    'events.badge': 'Calendario Ufficiale',
    'events.title': 'Eventi & Tornei Roundnet Forlì',
    'events.subtitle': 'Tutti gli appuntamenti in programma e lo storico dei tornei della community.',
    'events.search': 'Cerca evento, luogo...',
    'events.all': 'Tutti',
    'events.tournaments': 'Tornei',
    'events.trainings': 'Allenamenti',
    'events.upcoming': 'Prossimi Eventi',
    'events.past': 'Eventi Passati',
    'events.noResults': 'Nessun evento trovato.',
    'events.details': 'Dettagli',
    'events.upcomingBadge': 'In programma',
    'events.pastBadge': 'Concluso',
    'events.backToEvents': 'Torna agli eventi',

    // Gallery page
    'gallery.badge': 'Media Archive',
    'gallery.title': 'Galleria Foto & Video',
    'gallery.subtitle': 'Gli scatti e le clip dai campi di Roundnet Forlì.',
    'gallery.filterVideo': 'Video',
    'gallery.allEvents': 'Tutti gli eventi',
    'gallery.collectionsTitle': 'Collezioni',
    'gallery.collectionsSub': 'Clicca su una collezione per sfogliare foto e video a schermo intero.',
    'gallery.photosCount': 'foto',
    'gallery.videosCount': 'video',
    'gallery.mediaStreamTitle': 'Foto & Video da Eventi e Newsletter',

    // Newsletter page
    'newsletter.badge': 'Bacheca Editoriale',
    'newsletter.title': 'Newsletter & Comunicati',
    'newsletter.subtitle': 'Tutti i recap dei tornei e le novità di Roundnet Forlì.',
    'newsletter.attachments': 'Contenuti allegati',
    'newsletter.expand': 'Espandi',

    // Come si gioca
    'howto.badge': 'Guida al Gioco',
    'howto.titlePrefix': 'Come si gioca a',
    'howto.intro': 'Sport 2 vs 2 attorno a una piccola rete circolare tesa. Niente confini di campo, niente lati fissi: pura tattica e riflessi a 360°.',
    'howto.setupBadge': 'Setup di gioco',
    'howto.setupTitle': '2 squadre, 1 rete, spazio illimitato',
    'howto.setup1': '2 squadre da 2 giocatori si posizionano attorno alla rete circolare.',
    'howto.setup2': 'La rete (Spikeball) è tesa su un telaio basso a 60 cm da terra.',
    'howto.setup3': 'Non esiste un confine di campo fisso: 360° di spazio di gioco.',
    'howto.setup4': 'Si usa una piccola palla gialla ad alto rimbalzo.',
    'howto.setupPill': 'Si gioca a 15 o 21 punti, scarto di 2',
    'howto.videoBadge': 'Guarda in azione',
    'howto.videoTitle': 'Regole & Azioni Crazy',
    'howto.video1Title': 'Le regole principali',
    'howto.video1Sub': 'Capire come funziona il Roundnet in un attimo',
    'howto.video2Title': 'Azioni crazy & Highlights',
    'howto.video2Sub': 'Difese impossibili, tuffi e colpi spettacolari',
    'howto.whyBadge': 'Perché giocare a Forlì',
    'howto.whyTitle': "Uno sport per tutti, un'atmosfera unica",
    'howto.whyText': 'Roundnet Forlì nasce dalla passione di un gruppo di amici in Romagna. Accogliamo principianti e agonisti in un clima aperto e divertente.',
    'howto.faqTitle': 'Domande frequenti',
    'howto.moreQuestions': 'Hai altre domande?',
    'howto.writeUs': 'Scrivici su @roundnet_forli',

    // Footer
    'footer.explore': 'Esplora',
    'footer.tryTitle': 'Vuoi provare?',
    'footer.tryText': 'Scrivici — la prima prova è gratuita e aperta a tutti.',
    'footer.dmIg': 'DM su Instagram',
    'footer.sponsors': 'I nostri sponsor',
    'footer.becomeSponsor': 'Diventa sponsor',
    'footer.rights': 'Roundnet Forlì.',
    'cookie.title': "Cookie e privacy",
    'cookie.text': "Usiamo solo strumenti tecnici necessari al funzionamento del sito (lingua, preferenze). Nessun cookie di profilazione o pubblicitario.",
    'cookie.accept': "Accetta tutto",
    'cookie.necessary': "Solo necessari",
    'footer.privacy': "Privacy Policy",
    'footer.cookie': "Cookie Policy",
    'footer.cookiePrefs': "Preferenze cookie",
  },
  en: {
    'nav.home': 'Home',
    'nav.events': 'Events',
    'nav.gallery': 'Gallery',
    'nav.newsletter': 'Newsletter',
    'nav.howToPlay': 'How to Play',
    'nav.ets': 'ETS Forlì',
    'brand.sub': 'Team & Community',

    'hero.subtitle': '360° sport, open community, zero limits.',
    'hero.ctaEvents': 'Upcoming events',
    'hero.ctaHowToPlay': 'How to play?',
    'hero.contactLead': 'Message us to try — first session is free',
    'hero.contactIg': 'Message on Instagram',
    'hero.contactWa': 'Message on WhatsApp',

    'home.latestEvents': 'Latest events',
    'home.seeAll': 'See all',
    'home.fromArchive': 'From the feed',
    'home.allPosts': 'All posts',
    'home.readMore': 'Read more',
    'home.followIg': 'Follow us on Instagram',
    'home.openProfile': 'Open profile',
    'home.igSharedPost': 'Post shared by',
    'home.collectionsTitle': 'Collections',
    'home.goToGallery': 'Go to gallery',

    'map.title': 'Clubs in Italy',
    'map.hint': 'Hover or click',
    'map.homeBadge': 'Home',
    'map.growing': 'Growing fast · New clubs launching across Italy',

    'nl.badge': 'Community Mailing List',
    'nl.title': 'Stay in the game with us',
    'nl.subtitle': 'Updates on tournaments, events and team news. Zero spam.',
    'nl.placeholder': 'your@email.com',
    'nl.submit': 'Subscribe',
    'nl.privacy': 'No spam. Unsubscribe anytime with one click.',

    'events.badge': 'Official Calendar',
    'events.title': 'Roundnet Forlì Events & Tournaments',
    'events.subtitle': 'All upcoming dates and past community tournaments.',
    'events.search': 'Search event, venue...',
    'events.all': 'All',
    'events.tournaments': 'Tournaments',
    'events.trainings': 'Trainings',
    'events.upcoming': 'Upcoming Events',
    'events.past': 'Past Events',
    'events.noResults': 'No events found.',
    'events.details': 'Details',
    'events.upcomingBadge': 'Upcoming',
    'events.pastBadge': 'Past',
    'events.backToEvents': 'Back to events',

    'gallery.badge': 'Media Archive',
    'gallery.title': 'Photo & Video Gallery',
    'gallery.subtitle': 'Shots and clips from Roundnet Forlì courts.',
    'gallery.filterVideo': 'Videos',
    'gallery.allEvents': 'All events',
    'gallery.collectionsTitle': 'Collections',
    'gallery.collectionsSub': 'Click a stacked collection to browse photos and videos full screen.',
    'gallery.photosCount': 'photos',
    'gallery.videosCount': 'videos',
    'gallery.mediaStreamTitle': 'Photos & Videos from Events and Newsletter',

    'newsletter.badge': 'Editorial Board',
    'newsletter.title': 'Newsletter & Updates',
    'newsletter.subtitle': 'All tournament recaps and Roundnet Forlì news.',
    'newsletter.attachments': 'Attachments',
    'newsletter.expand': 'Expand',

    'howto.badge': 'Game Guide',
    'howto.titlePrefix': 'How to play',
    'howto.intro': '2 vs 2 sport played around a small taut circular net. No boundaries, no fixed sides: pure tactics and 360° reflexes.',
    'howto.setupBadge': 'Game Setup',
    'howto.setupTitle': '2 teams, 1 net, unlimited space',
    'howto.setup1': '2 teams of 2 players line up around the circular net.',
    'howto.setup2': 'The net (Spikeball) sits on a low 60 cm frame in the center.',
    'howto.setup3': 'No fixed court boundaries: 360° playing space.',
    'howto.setup4': 'Played with a small high-bounce yellow ball.',
    'howto.setupPill': 'Games go to 15 or 21 points, win by 2',
    'howto.videoBadge': 'Watch in action',
    'howto.videoTitle': 'Rules & Crazy Plays',
    'howto.video1Title': 'Main Rules',
    'howto.video1Sub': 'Learn how Roundnet works in under 2 minutes',
    'howto.video2Title': 'Crazy Plays & Highlights',
    'howto.video2Sub': 'Impossible saves, dives, and insane rallies',
    'howto.whyBadge': 'Why play in Forlì',
    'howto.whyTitle': 'A sport for everyone, a unique vibe',
    'howto.whyText': 'Roundnet Forlì was born from a group of friends in Romagna. We welcome beginners and competitive players alike.',
    'howto.faqTitle': 'Frequently asked questions',
    'howto.moreQuestions': 'Have more questions?',
    'howto.writeUs': 'DM @roundnet_forli',

    'footer.explore': 'Explore',
    'footer.tryTitle': 'Want to try?',
    'footer.tryText': 'Message us — your first session is free and open to all.',
    'footer.dmIg': 'Instagram DM',
    'footer.sponsors': 'Our sponsors',
    'footer.becomeSponsor': 'Become a sponsor',
    'footer.rights': 'Roundnet Forlì.',
    'cookie.title': "Cookies & privacy",
    'cookie.text': "We only use technical tools needed for the site to work (language, preferences). No profiling or advertising cookies.",
    'cookie.accept': "Accept all",
    'cookie.necessary': "Necessary only",
    'footer.privacy': "Privacy Policy",
    'footer.cookie': "Cookie Policy",
    'footer.cookiePrefs': "Cookie preferences",
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.events': 'Événements',
    'nav.gallery': 'Galerie',
    'nav.newsletter': 'Newsletter',
    'nav.howToPlay': 'Comment jouer',
    'nav.ets': 'ETS Forlì',
    'brand.sub': 'Équipe & Communauté',

    'hero.subtitle': 'Sport à 360°, communauté ouverte, aucune limite.',
    'hero.ctaEvents': 'Prochains événements',
    'hero.ctaHowToPlay': 'Comment jouer ?',
    'hero.contactLead': 'Écris-nous pour essayer — 1er entraînement gratuit',
    'hero.contactIg': 'Écrire sur Instagram',
    'hero.contactWa': 'Écrire sur WhatsApp',

    'home.latestEvents': 'Derniers événements',
    'home.seeAll': 'Tout voir',
    'home.fromArchive': 'À la une',
    'home.allPosts': 'Tous les articles',
    'home.readMore': 'Lire la suite',
    'home.followIg': 'Suis-nous sur Instagram',
    'home.openProfile': 'Ouvrir le profil',
    'home.igSharedPost': 'Publication partagée par',
    'home.collectionsTitle': 'Collections',
    'home.goToGallery': 'Voir la galerie',

    'map.title': 'Clubs en Italie',
    'map.hint': 'Survoler ou cliquer',
    'map.homeBadge': 'Accueil',
    'map.growing': 'En plein essor · Nouveaux clubs bientôt en Italie',

    'nl.badge': 'Liste de diffusion',
    'nl.title': 'Reste sur le terrain avec nous',
    'nl.subtitle': 'Actualités des tournois, événements et équipe. Zéro spam.',
    'nl.placeholder': 'ton@email.fr',
    'nl.submit': "S'inscrire",
    'nl.privacy': 'Zéro spam. Désinscription en un clic à tout moment.',

    'events.badge': 'Calendrier Officiel',
    'events.title': 'Événements & Tournois Roundnet Forlì',
    'events.subtitle': 'Tous les prochains rendez-vous et tournois passés.',
    'events.search': 'Rechercher un événement, lieu...',
    'events.all': 'Tous',
    'events.tournaments': 'Tournois',
    'events.trainings': 'Entraînements',
    'events.upcoming': 'Événements à venir',
    'events.past': 'Événements passés',
    'events.noResults': 'Aucun événement trouvé.',
    'events.details': 'Détails',
    'events.upcomingBadge': 'À venir',
    'events.pastBadge': 'Terminé',
    'events.backToEvents': 'Retour aux événements',

    'gallery.badge': 'Archives Média',
    'gallery.title': 'Galerie Photos & Vidéos',
    'gallery.subtitle': 'Photos et vidéos des terrains de Roundnet Forlì.',
    'gallery.filterVideo': 'Vidéos',
    'gallery.allEvents': 'Tous les événements',
    'gallery.collectionsTitle': 'Collections',
    'gallery.collectionsSub': 'Clique sur une pile pour parcourir photos et vidéos en plein écran.',
    'gallery.photosCount': 'photos',
    'gallery.videosCount': 'vidéos',
    'gallery.mediaStreamTitle': 'Photos & Vidéos des Événements et Newsletter',

    'newsletter.badge': 'Rédaction',
    'newsletter.title': 'Newsletter & Actualités',
    'newsletter.subtitle': 'Résumés des tournois et nouveautés de Roundnet Forlì.',
    'newsletter.attachments': 'Pièces jointes',
    'newsletter.expand': 'Agrandir',

    'howto.badge': 'Guide du jeu',
    'howto.titlePrefix': 'Comment jouer au',
    'howto.intro': 'Sport 2 contre 2 autour d’un petit filet circulaire tendu. Pas de limites de terrain, pas de côtés fixes : tactique et réflexes à 360°.',
    'howto.setupBadge': 'Mise en place',
    'howto.setupTitle': '2 équipes, 1 filet, espace illimité',
    'howto.setup1': '2 équipes de 2 joueurs se placent autour du filet circulaire.',
    'howto.setup2': 'Le filet (Spikeball) est tendu à 60 cm du sol au centre.',
    'howto.setup3': 'Aucune ligne de terrain : 360° de zone de jeu.',
    'howto.setup4': 'On joue avec une petite balle jaune très rebondissante.',
    'howto.setupPill': 'Matchs en 15 ou 21 points, 2 points d’écart',
    'howto.videoBadge': 'Voir en action',
    'howto.videoTitle': 'Règles & Actions de folie',
    'howto.video1Title': 'Les règles principales',
    'howto.video1Sub': 'Comprendre le Roundnet en un clin d’œil',
    'howto.video2Title': 'Actions de folie & Highlights',
    'howto.video2Sub': 'Défenses impossibles, plongeons et échanges spectaculaires',
    'howto.whyBadge': 'Pourquoi jouer à Forlì',
    'howto.whyTitle': 'Un sport pour tous, une ambiance unique',
    'howto.whyText': 'Roundnet Forlì est né d’un groupe d’amis en Romagne. Nous accueillons débutants et compétiteurs.',
    'howto.faqTitle': 'Questions fréquentes',
    'howto.moreQuestions': "D'autres questions ?",
    'howto.writeUs': 'Écris à @roundnet_forli',

    'footer.explore': 'Explorer',
    'footer.tryTitle': 'Envie d’essayer ?',
    'footer.tryText': 'Écris-nous — le premier essai est gratuit et ouvert à tous.',
    'footer.dmIg': 'MP Instagram',
    'footer.sponsors': 'Nos sponsors',
    'footer.becomeSponsor': 'Devenir sponsor',
    'footer.rights': 'Roundnet Forlì.',
    'cookie.title': "Cookies et confidentialité",
    'cookie.text': "Nous utilisons uniquement des outils techniques nécessaires au fonctionnement du site (langue, préférences). Aucun cookie de profilage ou publicitaire.",
    'cookie.accept': "Tout accepter",
    'cookie.necessary': "Nécessaires uniquement",
    'footer.privacy': "Politique de confidentialité",
    'footer.cookie': "Politique des cookies",
    'footer.cookiePrefs': "Préférences cookies",
  },
  de: {
    'nav.home': 'Start',
    'nav.events': 'Events',
    'nav.gallery': 'Galerie',
    'nav.newsletter': 'Newsletter',
    'nav.howToPlay': 'Spielregeln',
    'nav.ets': 'ETS Forlì',
    'brand.sub': 'Team & Community',

    'hero.subtitle': '360°-Sport, offene Community, keine Grenzen.',
    'hero.ctaEvents': 'Nächste Events',
    'hero.ctaHowToPlay': 'Wie spielt man?',
    'hero.contactLead': 'Schreib uns zum Ausprobieren — 1. Training kostenlos',
    'hero.contactIg': 'Instagram-DM senden',
    'hero.contactWa': 'WhatsApp schreiben',

    'home.latestEvents': 'Aktuelle Events',
    'home.seeAll': 'Alle ansehen',
    'home.fromArchive': 'Aus dem Feed',
    'home.allPosts': 'Alle Beiträge',
    'home.readMore': 'Weiterlesen',
    'home.followIg': 'Folge uns auf Instagram',
    'home.openProfile': 'Profil öffnen',
    'home.igSharedPost': 'Geteilter Beitrag von',
    'home.collectionsTitle': 'Sammlungen',
    'home.goToGallery': 'Zur Galerie',

    'map.title': 'Clubs in Italien',
    'map.hint': 'Fahren oder klicken',
    'map.homeBadge': 'Home',
    'map.growing': 'Wächst stetig · Bald neue Clubs in ganz Italien',

    'nl.badge': 'Community Mailingliste',
    'nl.title': 'Bleib mit uns am Ball',
    'nl.subtitle': 'Updates zu Turnieren, Events und Team-News. Kein Spam.',
    'nl.placeholder': 'deine@email.de',
    'nl.submit': 'Abonnieren',
    'nl.privacy': 'Kein Spam. Jederzeit mit einem Klick abbestellbar.',

    'events.badge': 'Offizieller Kalender',
    'events.title': 'Roundnet Forlì Events & Turniere',
    'events.subtitle': 'Alle kommenden Termine und bisherigen Turniere.',
    'events.search': 'Event oder Ort suchen...',
    'events.all': 'Alle',
    'events.tournaments': 'Turniere',
    'events.trainings': 'Trainings',
    'events.upcoming': 'Kommende Events',
    'events.past': 'Vergangene Events',
    'events.noResults': 'Keine Events gefunden.',
    'events.details': 'Details',
    'events.upcomingBadge': 'Geplant',
    'events.pastBadge': 'Beendet',
    'events.backToEvents': 'Zurück zu den Events',

    'gallery.badge': 'Medienarchiv',
    'gallery.title': 'Foto- & Videogalerie',
    'gallery.subtitle': 'Bilder und Clips von den Feldern in Forlì.',
    'gallery.filterVideo': 'Videos',
    'gallery.allEvents': 'Alle Events',
    'gallery.collectionsTitle': 'Sammlungen',
    'gallery.collectionsSub': 'Klicke auf einen Stapel, um Fotos und Videos im Vollbildmodus anzusehen.',
    'gallery.photosCount': 'Fotos',
    'gallery.videosCount': 'Videos',
    'gallery.mediaStreamTitle': 'Fotos & Videos aus Events und Newsletter',

    'newsletter.badge': 'Redaktion',
    'newsletter.title': 'Newsletter & Neuigkeiten',
    'newsletter.subtitle': 'Turnierberichte und News von Roundnet Forlì.',
    'newsletter.attachments': 'Anhänge',
    'newsletter.expand': 'Vergrößern',

    'howto.badge': 'Spielanleitung',
    'howto.titlePrefix': 'Wie spielt man',
    'howto.intro': '2-gegen-2-Sport rund um ein kleines rundes Netz. Keine Feldgrenzen, keine festen Seiten: pure Taktik und 360°-Reflexe.',
    'howto.setupBadge': 'Spielaufbau',
    'howto.setupTitle': '2 Teams, 1 Netz, unbegrenzter Raum',
    'howto.setup1': '2 Teams mit je 2 Spielern stehen um das runde Netz.',
    'howto.setup2': 'Das Netz (Spikeball) steht auf einem 60 cm niedrigen Rahmen.',
    'howto.setup3': 'Keine festen Spielfeldlinien: 360°-Spielfeld.',
    'howto.setup4': 'Gespielt wird mit einem kleinen gelben Ball.',
    'howto.setupPill': 'Gespielt wird bis 15 oder 21 Punkte (2 Punkte Vorsprung)',
    'howto.videoBadge': 'In Aktion sehen',
    'howto.videoTitle': 'Regeln & Crazy Highlights',
    'howto.video1Title': 'Die wichtigsten Regeln',
    'howto.video1Sub': 'Roundnet in unter 2 Minuten verstehen',
    'howto.video2Title': 'Crazy Plays & Highlights',
    'howto.video2Sub': 'Unmögliche Saves, Hechtsprünge & Ballwechsel',
    'howto.whyBadge': 'Warum in Forlì spielen',
    'howto.whyTitle': 'Ein Sport für alle, einzigartige Atmosphäre',
    'howto.whyText': 'Roundnet Forlì entstand aus einer Freundesgruppe in der Romagna. Anfänger und Turnierspieler sind herzlich willkommen.',
    'howto.faqTitle': 'Häufige Fragen',
    'howto.moreQuestions': 'Noch Fragen?',
    'howto.writeUs': 'Schreib @roundnet_forli',

    'footer.explore': 'Entdecken',
    'footer.tryTitle': 'Lust zu testen?',
    'footer.tryText': 'Schreib uns — das erste Probetraining ist kostenlos.',
    'footer.dmIg': 'Instagram-DM',
    'footer.sponsors': 'Unsere Sponsoren',
    'footer.becomeSponsor': 'Sponsor werden',
    'footer.rights': 'Roundnet Forlì.',
    'cookie.title': "Cookies & Datenschutz",
    'cookie.text': "Wir verwenden nur technisch notwendige Werkzeuge für den Betrieb der Seite (Sprache, Einstellungen). Keine Profiling- oder Werbe-Cookies.",
    'cookie.accept': "Alle akzeptieren",
    'cookie.necessary': "Nur notwendige",
    'footer.privacy': "Datenschutzerklärung",
    'footer.cookie': "Cookie-Richtlinie",
    'footer.cookiePrefs': "Cookie-Einstellungen",
  },
} as const;

export type TranslationKey = keyof typeof DICTIONARY.it;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
      if (saved === 'it' || saved === 'en' || saved === 'fr' || saved === 'de') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'it';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => setLangState(next);

  const t = (key: TranslationKey): string => {
    return DICTIONARY[lang][key] ?? DICTIONARY.it[key];
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
