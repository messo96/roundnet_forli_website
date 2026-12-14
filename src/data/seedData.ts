import { EventItem, MediaItem, NewsletterPost, PhotoCollection, Subscriber } from '@/types';

export const SEED_EVENTS: EventItem[] = [
  {
    id: 'evt-allenamento-parco-urbano',
    title: 'Allenamento Aperto Palestra ITAER',
    date: '2026-12-12',
    time: '17:30',
    location: 'Palestra ITAER, Forlì',
    category: 'allenamenti',
    description:
      'Sessione aperta a tutti, dai curiosi alla prima esperienza fino ai giocatori agonisti. Porteremo 6 set completi, palline pro e una mini-clinica tecnica su servizio cut, ricezione difensiva e gioco a tre tocchi.\n\nNon serve prenotare né portare attrezzatura: ti bastano scarpe da ginnastica e voglia di divertirti in campo a 360°.',
    logoUrl: '/images/events/allenamento-parco.svg',
    media: [
      {
        id: 'med-parco-1',
        type: 'image',
        url: '/images/urban-training.jpg',
        caption: 'Riscaldamento collettivo in allenamento',
        category: 'allenamenti',
        createdAt: '2026-11-10T16:00:00.000Z',
      },
      {
        id: 'med-parco-2',
        type: 'video',
        url: '/videos/rally-parco-urbano.mp4',
        posterUrl: '/images/team-huddle.jpg',
        caption: 'Clip allenamento: scambio veloce a tre tocchi e difesa in tuffo',
        category: 'allenamenti',
        createdAt: '2026-11-11T18:00:00.000Z',
      },
      {
        id: 'med-parco-3',
        type: 'image',
        url: '/images/team-huddle.jpg',
        caption: 'Huddle di chiusura tra veterani e nuove leve forlivesi',
        category: 'allenamenti',
        createdAt: '2026-11-12T17:30:00.000Z',
      },
    ],
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-12T17:30:00.000Z',
  },
  {
    id: 'evt-winter-indoor-cup',
    title: 'Forlì Winter Spike — Indoor Open',
    date: '2027-01-24',
    time: '09:30',
    location: 'Palestra ITAER, Forlì',
    category: 'tornei',
    description:
      'Il grande appuntamento invernale indoor di Roundnet Forlì! Formula a gironi di qualificazione al mattino e tabelloni Pro / Intermediate / Rookie a eliminazione diretta nel pomeriggio.\n\nSuperficie ad alta aderenza, tabellone digitale live, premio MVP e pacco gara incluso per ogni coppia iscritta da tutta l’Emilia-Romagna.',
    logoUrl: '/images/events/winter-indoor-cup.svg',
    media: [
      {
        id: 'med-winter-1',
        type: 'image',
        url: '/images/winter-indoor.jpg',
        caption: 'Scambio ad alta intensità sotto i riflettori della palestra ITAER',
        category: 'tornei',
        createdAt: '2026-11-20T12:00:00.000Z',
      },
      {
        id: 'med-winter-2',
        type: 'image',
        url: '/images/net-impact.jpg',
        caption: 'Impatto millimetrico sulla rete tesa ad alta tensione',
        category: 'tornei',
        createdAt: '2026-11-20T12:05:00.000Z',
      },
    ],
    createdAt: '2026-11-18T09:00:00.000Z',
    updatedAt: '2026-11-20T12:05:00.000Z',
  },
  {
    id: 'evt-campionato-italiano',
    title: 'Tappa Campionato Italiano',
    date: '2026-10-04',
    time: '09:00',
    location: 'Centro Sportivo Romagna, Forlì',
    category: 'tornei',
    description:
      'Forlì ha ospitato una delle tappe ufficiali del circuito nazionale FIR con oltre 42 coppie provenienti da Milano, Bologna, Padova, Torino e Roma.\n\nRoundnet Forlì ha conquistato il 2° posto nella categoria Intermediate e il premio Spirito Fair Play, confermando la crescita esponenziale della squadra sul territorio.',
    logoUrl: '/images/events/campionato-italiano.svg',
    media: [
      {
        id: 'med-ci-1',
        type: 'image',
        url: '/images/hero-spike.jpg',
        caption: 'Schiacciata vincente nei quarti di finale Pro',
        category: 'tornei',
        createdAt: '2026-10-04T19:00:00.000Z',
      },
      {
        id: 'med-ci-2',
        type: 'image',
        url: '/images/summer-tournament.jpg',
        caption: 'Fase a gironi sui 10 campi ufficiali allestiti a Forlì',
        category: 'tornei',
        createdAt: '2026-10-04T19:05:00.000Z',
      },
      {
        id: 'med-ci-3',
        type: 'video',
        url: '/videos/highlights-summer-spike.mp4',
        posterUrl: '/images/hero-spike.jpg',
        caption: 'Highlights ufficiali delle finali: ace, drop shot e difese impossibili',
        category: 'tornei',
        createdAt: '2026-10-05T11:00:00.000Z',
      },
    ],
    createdAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-10-05T11:00:00.000Z',
  },
  {
    id: 'evt-summer-spike-2026',
    title: 'Forlì Summer Spike 2026',
    date: '2026-07-18',
    time: '15:30',
    location: 'Parco Otello Buscherini, Forlì',
    category: 'tornei',
    description:
      'Il torneo estivo simbolo della nostra community: 32 team, musica live al tramonto, sfide "King of the Net" e festa finale sotto le stelle romagnole.\n\nUn pomeriggio indimenticabile tra tuffi sull’erba, colpi spettacolari a fil di cerchio e tanta nuova energia per il movimento Roundnet cittadino.',
    logoUrl: '/images/events/summer-spike-2026.svg',
    media: [
      {
        id: 'med-ss-1',
        type: 'image',
        url: '/images/summer-tournament.jpg',
        caption: 'Sfida punto a punto davanti al pubblico del Summer Spike',
        category: 'tornei',
        createdAt: '2026-07-19T09:00:00.000Z',
      },
      {
        id: 'med-ss-2',
        type: 'image',
        url: '/images/net-impact.jpg',
        caption: 'Dettaglio del rimbalzo al tramonto sui campi del Parco Otello Buscherini',
        category: 'tornei',
        createdAt: '2026-07-19T09:10:00.000Z',
      },
      {
        id: 'med-ss-3',
        type: 'image',
        url: '/images/team-huddle.jpg',
        caption: 'Squadra Roundnet Forlì al completo prima della cerimonia di chiusura',
        category: 'tornei',
        createdAt: '2026-07-19T09:15:00.000Z',
      },
    ],
    createdAt: '2026-06-15T10:00:00.000Z',
    updatedAt: '2026-07-19T09:15:00.000Z',
  },
];

export const SEED_STANDALONE_GALLERY: (MediaItem & { eventTitle?: string })[] = [
  {
    id: 'gal-standalone-1',
    type: 'image',
    url: '/images/net-impact.jpg',
    caption: 'Precisione pura: la pallina tocca il centro esatto della rete alla luce del mattino',
    category: 'allenamenti',
    eventTitle: 'Sessione Tecnica Mattutina',
    createdAt: '2026-11-18T09:30:00.000Z',
  },
  {
    id: 'gal-standalone-2',
    type: 'image',
    url: '/images/hero-spike.jpg',
    caption: 'Estensione totale in fase d’attacco durante lo scrimmage del giovedì',
    category: 'allenamenti',
    eventTitle: 'Allenamento Serale Squadra',
    createdAt: '2026-11-14T18:20:00.000Z',
  },
  {
    id: 'gal-standalone-3',
    type: 'image',
    url: '/images/urban-training.jpg',
    caption: 'Sei reti attive contemporaneamente: il Parco Otello Buscherini si tinge di giallo fluo',
    category: 'allenamenti',
    eventTitle: 'Open Day Settembre',
    createdAt: '2026-09-22T17:15:00.000Z',
  },
  {
    id: 'gal-standalone-4',
    type: 'video',
    url: '/videos/rally-parco-urbano.mp4',
    posterUrl: '/images/urban-training.jpg',
    caption: 'Slow-motion: transizione difesa-attacco in meno di due secondi',
    category: 'allenamenti',
    eventTitle: 'Clip Tecnica Community',
    createdAt: '2026-10-28T16:40:00.000Z',
  },
];

export const SEED_NEWSLETTER_POSTS: NewsletterPost[] = [
  {
    id: 'post-stagione-indoor-2026',
    title: 'Forlì raddoppia: al via gli allenamenti Indoor e la Winter Cup',
    publishedAt: '2026-11-22',
    author: 'Redazione Roundnet Forlì',
    tag: 'Comunicato Ufficiale',
    content:
      'Con l’arrivo della stagione indoor **Roundnet Forlì** conferma il calendario ufficiale degli allenamenti tra palestra e parco:\n\n- **Da ottobre a marzo (Indoor):** ogni **martedì e giovedì dalle 17:30 alle 20:00** in **Palestra ITAER**.\n- **Da aprile a settembre (Outdoor):** al **Parco Otello Buscherini** dalle **17:00 alle 20:00**.\n- Aperte le pre-iscrizioni per il torneo **Forlì Winter Spike** di Gennaio 2027.\n\n> Che tu abbia già disputato tornei FIR o non abbia mai toccato una pallina da spikeball, c’è sempre una rete libera per farti provare.\n\nScrivici su [Instagram](https://ig.me/m/roundnet_forli) o su [WhatsApp](https://wa.me/393316210121) per prenotare la tua prova gratuita.',
    media: [
      {
        id: 'nmed-1',
        type: 'image',
        url: '/images/winter-indoor.jpg',
        caption: 'I nuovi campi indoor illuminati per la stagione invernale 2026/27',
        createdAt: '2026-11-22T10:00:00.000Z',
      },
      {
        id: 'nmed-2',
        type: 'video',
        url: '/videos/rally-parco-urbano.mp4',
        posterUrl: '/images/urban-training.jpg',
        caption: 'Uno sguardo agli ultimi scambi prima del passaggio indoor',
        createdAt: '2026-11-22T10:05:00.000Z',
      },
    ],
    createdAt: '2026-11-22T10:00:00.000Z',
    updatedAt: '2026-11-22T10:05:00.000Z',
  },
  {
    id: 'post-recap-campionato-italiano',
    title: 'Recap Tappa Campionato Italiano a Forlì: 42 coppie, energia pazzesca e doppio podio',
    publishedAt: '2026-10-08',
    author: 'Lorenzo & Chiara — Staff Tecnico',
    tag: 'Recap Torneo',
    content:
      'Domenica scorsa i campi di Forlì hanno vibrato dall’alba al tramonto per la **Tappa del Campionato Italiano**: più di 80 atleti da tutto il Nord e Centro Italia si sono sfidati in oltre 160 partite spettacolari.\n\nIl livello tecnico espresso in finale ha lasciato tutti a bocca aperta, ma la vittoria più bella resta il tifo continuo a bordo rete.\n\n**I numeri della giornata:**\n- 42 coppie iscritte divise tra tabellone Pro e Intermediate.\n- 2 podi conquistati dai ragazzi e dalle ragazze di Roundnet Forlì.\n- 12 nuovi giocatori della nostra città al debutto assoluto in gara ufficiale.\n\nAbbiamo raccolto gli scambi migliori nel video recap qui sotto e caricato tutto l’album fotografico nella sezione Galleria. Ci vediamo al prossimo servizio!',
    media: [
      {
        id: 'nmed-3',
        type: 'image',
        url: '/images/summer-tournament.jpg',
        caption: 'Colpo decisivo in semifinale davanti al pubblico di casa',
        createdAt: '2026-10-08T14:00:00.000Z',
      },
      {
        id: 'nmed-4',
        type: 'image',
        url: '/images/team-huddle.jpg',
        caption: 'La delegazione forlivese festeggia al termine delle premiazioni',
        createdAt: '2026-10-08T14:05:00.000Z',
      },
    ],
    createdAt: '2026-10-08T14:00:00.000Z',
    updatedAt: '2026-10-08T14:05:00.000Z',
  },
];

export const SEED_SUBSCRIBERS: Subscriber[] = [
  {
    id: 'sub-1',
    email: 'marco.rossi@romagna.it',
    subscribedAt: '2026-09-14T11:20:00.000Z',
    source: 'home',
  },
  {
    id: 'sub-2',
    email: 'giulia.ferrari@forlisport.it',
    subscribedAt: '2026-10-05T18:45:00.000Z',
    source: 'newsletter',
  },
  {
    id: 'sub-3',
    email: 'luca.bianchi@unibo.it',
    subscribedAt: '2026-10-21T09:12:00.000Z',
    source: 'home',
  },
  {
    id: 'sub-4',
    email: 'elena.moretti@roundnet.it',
    subscribedAt: '2026-11-16T15:03:00.000Z',
    source: 'community',
  },
];

export const SEED_PHOTO_COLLECTIONS: PhotoCollection[] = [
  {
    id: 'col-scatti-dal-campo',
    title: 'Scatti dal Campo',
    showOnHome: true,
    photos: [
      {
        id: 'col-p-1',
        type: 'image',
        url: '/images/home/dsc05592.webp',
        caption: 'Preparazione allo scambio sul campo',
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'col-p-2',
        type: 'image',
        url: '/images/home/dsc05677.webp',
        caption: 'Partita Roundnet all’aperto',
        createdAt: '2026-12-01T10:01:00.000Z',
      },
      {
        id: 'col-p-3',
        type: 'image',
        url: '/images/home/dsc05730.webp',
        caption: 'Difesa e recupero a 360°',
        createdAt: '2026-12-01T10:02:00.000Z',
      },
      {
        id: 'col-p-4',
        type: 'image',
        url: '/images/home/dsc05484.webp',
        caption: 'Community Roundnet Forlì in azione',
        createdAt: '2026-12-01T10:03:00.000Z',
      },
    ],
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:03:00.000Z',
  },
];
