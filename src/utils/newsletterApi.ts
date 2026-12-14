import { EventItem, ETSOrder, ETSProduct, MediaItem, NewsletterPost, PhotoCollection, Subscriber, TeamShirtListing, TeamShirtProposal } from '@/types';
import { initializeApp, getApps } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInAnonymously, signInWithPopup, signOut } from 'firebase/auth';
import {
  Firestore,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  initializeFirestore,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

export const ALLOWED_ADMIN_EMAIL = 'rdnforli@gmail.com';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

let cachedDb: Firestore | null = null;

function getFirebase() {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
    return null;
  }
  const existingApps = getApps();
  const app = existingApps[0] ?? initializeApp(firebaseConfig);
  if (!cachedDb) {
    try {
      cachedDb =
        existingApps.length === 0
          ? initializeFirestore(app, { experimentalAutoDetectLongPolling: true })
          : getFirestore(app);
    } catch {
      cachedDb = getFirestore(app);
    }
  }
  const auth = getAuth(app);
  return { app, auth, db: cachedDb };
}

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (obj && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return obj;
}

async function getPublicWriter() {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  const user = firebase.auth.currentUser ?? (await signInAnonymously(firebase.auth)).user;
  const isVerifiedAdmin =
    user.emailVerified && (user.email ?? '').trim().toLowerCase() === ALLOWED_ADMIN_EMAIL;
  if (!user.isAnonymous && !isVerifiedAdmin) {
    throw new Error('Per inviare una richiesta ETS è necessaria una sessione anonima Firebase.');
  }
  return { firebase, user };
}

function assertSubmissionCooldown(value: unknown): void {
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof value.toMillis === 'function' &&
    Date.now() - value.toMillis() < 60_000
  ) {
    throw new Error('Attendi almeno un minuto prima di inviare un’altra richiesta dello stesso tipo.');
  }
}

export function getETSPublicSubmissionError(error: unknown, fallback: string): string {
  const code =
    error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
  if (code === 'auth/operation-not-allowed') {
    return 'Invio non disponibile: abilita l’accesso anonimo in Firebase Authentication.';
  }
  if (error instanceof Error && error.message.startsWith('Attendi almeno un minuto')) {
    return error.message;
  }
  if (code === 'permission-denied') {
    return 'Invio rifiutato dalle regole Firebase. Verifica la configurazione di Auth anonima e delle regole Firestore.';
  }
  return fallback;
}

export function isNewsletterApiConfigured(): boolean {
  return Boolean(getFirebase());
}

export async function subscribeThroughApi(
  email: string,
  source: string,
): Promise<{ ok: boolean; message: string }> {
  const firebase = getFirebase();
  if (!firebase) return { ok: false, message: 'Backend newsletter non configurato.' };
  const normalized = email.trim().toLowerCase();
  const allowedSource =
    source === 'home' || source === 'newsletter' || source === 'community'
      ? source
      : 'home';
  const docId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  try {
    await setDoc(doc(firebase.db, 'subscribers', docId), {
      id: docId,
      email: normalized,
      source: allowedSource,
      subscribedAt: new Date().toISOString(),
    });
    return { ok: true, message: 'Iscrizione confermata! Benvenuto nella community.' };
  } catch {
    return { ok: false, message: 'Impossibile completare l’iscrizione su Firebase.' };
  }
}

export async function loginAdminWithGoogle(): Promise<{
  ok: boolean;
  token?: string;
  message: string;
}> {
  const firebase = getFirebase();
  if (!firebase) {
    return {
      ok: false,
      message: 'Backend amministrazione non configurato (variabili Firebase mancanti).',
    };
  }
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      login_hint: ALLOWED_ADMIN_EMAIL,
      prompt: 'select_account',
    });
    const credential = await signInWithPopup(firebase.auth, provider);
    const email = (credential.user.email ?? '').trim().toLowerCase();
    if (!credential.user.emailVerified || email !== ALLOWED_ADMIN_EMAIL) {
      await signOut(firebase.auth);
      return {
        ok: false,
        message: `Accesso negato: consentito solo con l’account Google ${ALLOWED_ADMIN_EMAIL}.`,
      };
    }
    return {
      ok: true,
      token: await credential.user.getIdToken(),
      message: 'Accesso autorizzato.',
    };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return { ok: false, message: 'Finestra di accesso Google chiusa prima del completamento.' };
    }
    return { ok: false, message: 'Accesso Google non riuscito. Riprova.' };
  }
}

export async function logoutAdminThroughApi(): Promise<void> {
  const firebase = getFirebase();
  if (firebase) await signOut(firebase.auth);
}

export async function createPostInFirebase(post: NewsletterPost): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await setDoc(doc(firebase.db, 'posts', post.id), stripUndefined(post));
}

export async function updatePostInFirebase(post: NewsletterPost): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await setDoc(doc(firebase.db, 'posts', post.id), stripUndefined(post));
}

export async function deletePostInFirebase(postId: string): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await deleteDoc(doc(firebase.db, 'posts', postId));
}

export async function createEventInFirebase(event: EventItem): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await setDoc(doc(firebase.db, 'events', event.id), stripUndefined(event));
}

export async function updateEventInFirebase(event: EventItem): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await setDoc(doc(firebase.db, 'events', event.id), stripUndefined(event));
}

export async function deleteEventInFirebase(eventId: string): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await deleteDoc(doc(firebase.db, 'events', eventId));
}

export async function loadAdminSubscribers(): Promise<Subscriber[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const snapshot = await getDocs(collection(firebase.db, 'subscribers'));
  const seen = new Set<string>();
  const list: Subscriber[] = [];

  for (const snap of snapshot.docs) {
    const data = snap.data();
    const email = String(data.email ?? '').trim().toLowerCase();
    if (!email || seen.has(email)) continue;
    seen.add(email);
    list.push({
      id: snap.id,
      email,
      source:
        data.source === 'newsletter' || data.source === 'community' ? data.source : 'home',
      subscribedAt: toIsoString(data.subscribedAt),
    });
  }

  return list.sort((a, b) => b.subscribedAt.localeCompare(a.subscribedAt));
}

export async function deleteSubscriberInFirebase(subscriberId: string): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await deleteDoc(doc(firebase.db, 'subscribers', subscriberId));
}

export async function loadPublicFirebasePosts(): Promise<NewsletterPost[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const snapshot = await getDocs(collection(firebase.db, 'posts'));
  return snapshot.docs.map((snap) => {
    const data = snap.data();
    return {
      ...data,
      id: snap.id,
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    } as NewsletterPost;
  });
}

export async function loadPublicFirebaseEvents(): Promise<EventItem[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const snapshot = await getDocs(collection(firebase.db, 'events'));
  return snapshot.docs.map((snap) => {
    const data = snap.data();
    return {
      ...data,
      id: snap.id,
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    } as EventItem;
  });
}

function toIsoString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate().toISOString();
  }
  return new Date(0).toISOString();
}

export async function sendNewsletterThroughApi(
  _post: NewsletterPost,
  _adminToken: string,
): Promise<{ ok: boolean; alreadySent?: boolean; sent?: number; failed?: number; message: string }> {
  return {
    ok: false,
    message:
      'Invio email automatico non configurato senza un servizio backend sicuro. Puoi comunque copiare/esportare gli iscritti in CSV.',
  };
}

export async function loadPublicETSProducts(): Promise<ETSProduct[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const snapshot = await getDocs(
    query(collection(firebase.db, 'etsProducts'), where('active', '==', true)),
  );
  return snapshot.docs
    .map((item) => {
      const data = item.data();
      return {
        id: item.id,
        name: String(data.name ?? ''),
        description: String(data.description ?? ''),
        variants: Array.isArray(data.variants)
          ? data.variants.filter((variant): variant is string => typeof variant === 'string')
          : [],
        priceLabel: typeof data.priceLabel === 'string' && data.priceLabel ? data.priceLabel : undefined,
        active: data.active === true,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function loadPublicTeamProposals(): Promise<TeamShirtListing[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const snapshot = await getDocs(query(
    collection(firebase.db, 'teamShirtListings'),
    where('status', '==', 'approved'),
    where('orderable', '==', true),
  ));
  return snapshot.docs
    .map((item) => {
      const data = item.data();
      return {
        id: item.id,
        teamName: String(data.teamName ?? ''),
        description: String(data.description ?? ''),
        variants: Array.isArray(data.variants)
          ? data.variants.filter((variant): variant is string => typeof variant === 'string')
          : [],
        priceLabel: typeof data.priceLabel === 'string' && data.priceLabel ? data.priceLabel : undefined,
        photos: Array.isArray(data.photos)
          ? data.photos.filter((photo): photo is string => typeof photo === 'string')
          : [],
        status: 'approved' as const,
        orderable: true as const,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
}

export async function submitTeamProposalApi(
  proposal: Omit<TeamShirtProposal, 'id' | 'status' | 'orderable' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const { firebase, user } = await getPublicWriter();
  const proposalRef = doc(collection(firebase.db, 'teamShirtProposals'));
  const limitRef = doc(firebase.db, 'publicAbuseLimits', user.uid);

  await runTransaction(firebase.db, async (transaction) => {
    const limitSnapshot = user.isAnonymous ? await transaction.get(limitRef) : null;
    const limit = limitSnapshot?.data();
    if (user.isAnonymous) assertSubmissionCooldown(limit?.lastProposalAt);

    transaction.set(proposalRef, {
      teamName: proposal.teamName.trim(),
      description: proposal.description.trim(),
      contactEmail: proposal.contactEmail.trim().toLowerCase(),
      variants: proposal.variants.map((variant) => variant.trim()).filter(Boolean).slice(0, 20),
      priceLabel: proposal.priceLabel?.trim() ?? '',
      photos: proposal.photos ?? [],
      status: 'pending',
      orderable: false,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (user.isAnonymous) {
      transaction.set(limitRef, {
        lastOrderAt: limit?.lastOrderAt ?? null,
        lastProposalAt: serverTimestamp(),
      });
    }
  });
}

export async function submitETSOrderApi(order: Omit<ETSOrder, 'id' | 'createdAt'>): Promise<void> {
  const { firebase, user } = await getPublicWriter();
  const orderRef = doc(collection(firebase.db, 'etsOrders'));
  const itemRef = doc(
    firebase.db,
    order.kind === 'club' ? 'etsProducts' : 'teamShirtListings',
    order.itemId,
  );
  const limitRef = doc(firebase.db, 'publicAbuseLimits', user.uid);

  await runTransaction(firebase.db, async (transaction) => {
    const limitSnapshot = user.isAnonymous ? await transaction.get(limitRef) : null;
    const limit = limitSnapshot?.data();
    if (user.isAnonymous) assertSubmissionCooldown(limit?.lastOrderAt);

    const itemSnapshot = await transaction.get(itemRef);
    if (!itemSnapshot.exists()) throw new Error('Questo articolo non è più disponibile.');
    const item = itemSnapshot.data();
    const isOrderable = order.kind === 'club'
      ? item.active === true
      : item.status === 'approved' && item.orderable === true;
    const itemName = order.kind === 'club' ? item.name : item.teamName;
    if (!isOrderable || typeof itemName !== 'string') {
      throw new Error('Questo articolo non è più disponibile.');
    }
    const variants = Array.isArray(item.variants)
      ? item.variants.filter((variant): variant is string => typeof variant === 'string')
      : [];
    if (
      (variants.length > 0 && !variants.includes(order.variant)) ||
      (variants.length === 0 && order.variant)
    ) {
      throw new Error('La variante selezionata non è disponibile.');
    }

    transaction.set(orderRef, {
      kind: order.kind,
      itemId: order.itemId,
      itemName,
      name: order.name.trim(),
      email: order.email.trim().toLowerCase(),
      variant: order.variant,
      quantity: order.quantity,
      note: order.note?.trim() ?? '',
      consent: order.consent,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    });

    if (user.isAnonymous) {
      transaction.set(limitRef, {
        lastOrderAt: serverTimestamp(),
        lastProposalAt: limit?.lastProposalAt ?? null,
      });
    }
  });
}

export async function createETSProductApi(product: ETSProduct): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await setDoc(doc(firebase.db, 'etsProducts', product.id), {
    name: product.name.trim(),
    description: product.description.trim(),
    variants: product.variants.map((variant) => variant.trim()).filter(Boolean).slice(0, 20),
    priceLabel: product.priceLabel?.trim() ?? '',
    active: product.active,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
export async function listAdminETSProductsApi(): Promise<ETSProduct[]> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  const snapshot = await getDocs(query(collection(firebase.db, 'etsProducts'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map((item) => {
    const data = item.data();
    return {
      id: item.id,
      name: String(data.name ?? ''),
      description: String(data.description ?? ''),
      variants: Array.isArray(data.variants)
        ? data.variants.filter((variant): variant is string => typeof variant === 'string')
        : [],
      priceLabel: typeof data.priceLabel === 'string' && data.priceLabel ? data.priceLabel : undefined,
      active: data.active === true,
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  });
}
export async function updateETSProductApi(product: ETSProduct): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await setDoc(doc(firebase.db, 'etsProducts', product.id), {
    name: product.name.trim(),
    description: product.description.trim(),
    variants: product.variants.map((variant) => variant.trim()).filter(Boolean).slice(0, 20),
    priceLabel: product.priceLabel?.trim() ?? '',
    active: product.active,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}
export async function deleteETSProductApi(productId: string): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await deleteDoc(doc(firebase.db, 'etsProducts', productId));
}
export async function listAdminTeamProposalsApi(): Promise<TeamShirtProposal[]> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  const snapshot = await getDocs(query(
    collection(firebase.db, 'teamShirtProposals'),
    orderBy('createdAt', 'desc'),
  ));
  return snapshot.docs.map((item) => {
    const data = item.data();
    return {
      id: item.id,
      teamName: String(data.teamName ?? ''),
      description: String(data.description ?? ''),
      contactEmail: String(data.contactEmail ?? ''),
      variants: Array.isArray(data.variants)
        ? data.variants.filter((variant): variant is string => typeof variant === 'string')
        : [],
      priceLabel: typeof data.priceLabel === 'string' && data.priceLabel ? data.priceLabel : undefined,
      photos: Array.isArray(data.photos)
        ? data.photos.filter((photo): photo is string => typeof photo === 'string')
        : [],
      status: data.status === 'approved' || data.status === 'rejected' ? data.status : 'pending',
      orderable: data.orderable === true,
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  });
}
export async function updateTeamProposalApi(proposal: TeamShirtProposal): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  const proposalRef = doc(firebase.db, 'teamShirtProposals', proposal.id);
  const listingRef = doc(firebase.db, 'teamShirtListings', proposal.id);

  await runTransaction(firebase.db, async (transaction) => {
    const proposalSnapshot = await transaction.get(proposalRef);
    if (!proposalSnapshot.exists()) throw new Error('Proposta non trovata.');
    const existing = proposalSnapshot.data();
    const orderable = proposal.status === 'approved' && proposal.orderable;
    const updated = {
      teamName: proposal.teamName.trim(),
      description: proposal.description.trim(),
      variants: proposal.variants.map((variant) => variant.trim()).filter(Boolean).slice(0, 20),
      priceLabel: proposal.priceLabel?.trim() ?? '',
      photos: proposal.photos ?? [],
      status: proposal.status,
      orderable,
      updatedAt: serverTimestamp(),
    };

    transaction.update(proposalRef, updated);
    if (orderable) {
      transaction.set(listingRef, {
        teamName: updated.teamName,
        description: updated.description,
        variants: updated.variants,
        priceLabel: updated.priceLabel,
        photos: updated.photos,
        status: 'approved',
        orderable: true,
        createdAt: existing.createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      transaction.delete(listingRef);
    }
  });
}
export async function listAdminETSOrdersApi(): Promise<ETSOrder[]> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  const snapshot = await getDocs(query(collection(firebase.db, 'etsOrders'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map((item) => {
    const data = item.data();
    return {
      id: item.id,
      kind: data.kind === 'team' ? 'team' : 'club',
      itemId: String(data.itemId ?? ''),
      itemName: String(data.itemName ?? ''),
      name: String(data.name ?? ''),
      email: String(data.email ?? ''),
      variant: String(data.variant ?? ''),
      quantity: Number(data.quantity ?? 1),
      note: typeof data.note === 'string' && data.note ? data.note : undefined,
      consent: data.consent === true,
      createdAt: toIsoString(data.createdAt),
    };
  });
}

export const FIRESTORE_MEDIA_PREFIX = 'fs-media://';
export const FIRESTORE_VIDEO_PREFIX = 'fs-video://';

// Multiplo esatto di 4 (524.288 caratteri base64 = 384 KiB binari per chunk, ampiamente sotto 1 MiB di Firestore)
const VIDEO_CHUNK_BASE64_CHARS = 524_288;

const firestoreMediaCache = new Map<string, string>();
const firestoreMediaInflight = new Map<string, Promise<string>>();

export function isFirestoreMediaUrl(url?: string): boolean {
  return Boolean(
    url &&
      (url.startsWith(FIRESTORE_MEDIA_PREFIX) || url.startsWith(FIRESTORE_VIDEO_PREFIX)),
  );
}

function base64ChunkToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function resolveFirestoreMediaUrl(url: string): Promise<string> {
  if (!isFirestoreMediaUrl(url)) return url;

  if (url.startsWith(FIRESTORE_VIDEO_PREFIX)) {
    const cachedVideo = firestoreMediaCache.get(url);
    if (cachedVideo) return cachedVideo;

    const existingVideoPromise = firestoreMediaInflight.get(url);
    if (existingVideoPromise) return existingVideoPromise;

    const firebase = getFirebase();
    if (!firebase) return '';

    const spec = url.slice(FIRESTORE_VIDEO_PREFIX.length);
    const [baseDocId, encodedMime, countStr] = spec.split('|');
    const mimeType = encodedMime ? decodeURIComponent(encodedMime) : 'video/mp4';
    const chunkCount = Math.max(1, Number(countStr ?? '1') || 1);

    const videoPromise = (async () => {
      try {
        const parts: Uint8Array<ArrayBuffer>[] = new Array(chunkCount);
        const FETCH_GROUP = 4;
        for (let start = 0; start < chunkCount; start += FETCH_GROUP) {
          const indices: number[] = [];
          for (let k = start; k < Math.min(chunkCount, start + FETCH_GROUP); k += 1) {
            indices.push(k);
          }
          await Promise.all(
            indices.map(async (cIdx) => {
              const snap = await getDoc(
                doc(firebase.db, 'photoCollectionMedia', `${baseDocId}__c${cIdx}`),
              );
              const chunkB64 =
                snap.exists() && typeof snap.data()?.url === 'string'
                  ? (snap.data().url as string)
                  : '';
              if (!chunkB64) {
                throw new Error(`Chunk video mancante (${cIdx})`);
              }
              parts[cIdx] = base64ChunkToBytes(chunkB64);
            }),
          );
        }
        const blob = new Blob(parts, { type: mimeType });
        const objectUrl = URL.createObjectURL(blob);
        firestoreMediaCache.set(url, objectUrl);
        return objectUrl;
      } catch {
        return '';
      } finally {
        firestoreMediaInflight.delete(url);
      }
    })();

    firestoreMediaInflight.set(url, videoPromise);
    return videoPromise;
  }

  const mediaDocId = url.slice(FIRESTORE_MEDIA_PREFIX.length);
  const cached = firestoreMediaCache.get(mediaDocId);
  if (cached) return cached;

  const existingPromise = firestoreMediaInflight.get(mediaDocId);
  if (existingPromise) return existingPromise;

  const firebase = getFirebase();
  if (!firebase) return '';

  const promise = getDoc(doc(firebase.db, 'photoCollectionMedia', mediaDocId))
    .then((snap) => {
      const dataUrl = snap.exists() && typeof snap.data()?.url === 'string'
        ? (snap.data().url as string)
        : '';
      if (dataUrl) {
        firestoreMediaCache.set(mediaDocId, dataUrl);
      }
      return dataUrl;
    })
    .catch(() => '')
    .finally(() => {
      firestoreMediaInflight.delete(mediaDocId);
    });

  firestoreMediaInflight.set(mediaDocId, promise);
  return promise;
}

export async function updateCollectionMetaInFirebase(
  collectionId: string,
  meta: { title: string; showOnHome: boolean; updatedAt: string },
): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await setDoc(
    doc(firebase.db, 'photoCollections', collectionId),
    stripUndefined(meta),
    { merge: true },
  );
}

/**
 * Salva una collezione foto evitando qualsiasi sovraccarico dello stream WebChannel di Firestore:
 * - Le foto già salvate (`fs-media://...`) non vengono mai ricaricate.
 * - Le nuove foto `data:` vengono salvate sequenzialmente a piccoli blocchi (`writeBatch` da max 3 foto / ~550 KB),
 *   evitando l'errore `RESOURCE_EXHAUSTED` ("Using maximum backoff delay") e gli errori HTTP 400 su `Write/channel`
 *   anche con collezioni da 50-200+ foto.
 */
export async function saveCollectionInFirebase(
  col: PhotoCollection,
  onProgress?: (uploaded: number, total: number) => void,
): Promise<PhotoCollection> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');

  const clean = stripUndefined(col);
  const serializedSize = JSON.stringify(clean).length;
  const shouldOffloadMedia =
    serializedSize > 500_000 ||
    clean.photos.some(
      (p) =>
        isFirestoreMediaUrl(p.url) ||
        isFirestoreMediaUrl(p.posterUrl) ||
        p.url.startsWith('data:video/'),
    );

  const pendingUploads: {
    mediaDocId: string;
    photoId: string;
    dataUrl: string;
    cacheKey?: string;
  }[] = [];
  const postCommitVideoCache: { refUrl: string; dataUrl: string }[] = [];

  const photosToStore: MediaItem[] = clean.photos.map((item) => {
    let nextUrl = item.url;
    let nextPosterUrl = item.posterUrl;

    // 1. Offload eventuale poster frame `data:image/...` per i video
    if (
      nextPosterUrl &&
      !isFirestoreMediaUrl(nextPosterUrl) &&
      nextPosterUrl.startsWith('data:image/') &&
      nextPosterUrl.length >= 20_000
    ) {
      const posterDocId = `${clean.id}__${item.id}_poster`;
      if (!firestoreMediaCache.has(posterDocId)) {
        pendingUploads.push({
          mediaDocId: posterDocId,
          photoId: item.id,
          dataUrl: nextPosterUrl,
          cacheKey: posterDocId,
        });
      }
      nextPosterUrl = `${FIRESTORE_MEDIA_PREFIX}${posterDocId}`;
    }

    // 2. Offload video caricato da dispositivo (`data:video/...;base64,...`) in chunk da ~512 KB
    if (!isFirestoreMediaUrl(nextUrl) && nextUrl.startsWith('data:video/')) {
      const commaIdx = nextUrl.indexOf(',');
      if (commaIdx > 0) {
        const header = nextUrl.slice(0, commaIdx);
        const mimeMatch = header.match(/^data:([^;]+);base64$/i);
        const mimeType = mimeMatch?.[1] || 'video/mp4';
        const base64Body = nextUrl.slice(commaIdx + 1);
        const chunkCount = Math.max(1, Math.ceil(base64Body.length / VIDEO_CHUNK_BASE64_CHARS));
        const baseDocId = `${clean.id}__${item.id}`;
        const videoRefUrl = `${FIRESTORE_VIDEO_PREFIX}${baseDocId}|${encodeURIComponent(mimeType)}|${chunkCount}`;

        if (!firestoreMediaCache.has(videoRefUrl)) {
          for (let c = 0; c < chunkCount; c += 1) {
            const slice = base64Body.slice(
              c * VIDEO_CHUNK_BASE64_CHARS,
              (c + 1) * VIDEO_CHUNK_BASE64_CHARS,
            );
            pendingUploads.push({
              mediaDocId: `${baseDocId}__c${c}`,
              photoId: item.id,
              dataUrl: slice,
            });
          }
          postCommitVideoCache.push({ refUrl: videoRefUrl, dataUrl: nextUrl });
        }
        nextUrl = videoRefUrl;
      }
    } else if (
      !isFirestoreMediaUrl(nextUrl) &&
      shouldOffloadMedia &&
      nextUrl.startsWith('data:') &&
      nextUrl.length >= 25_000
    ) {
      // 3. Offload foto singola `data:image/...`
      const mediaDocId = `${clean.id}__${item.id}`;
      if (!firestoreMediaCache.has(mediaDocId)) {
        pendingUploads.push({
          mediaDocId,
          photoId: item.id,
          dataUrl: nextUrl,
          cacheKey: mediaDocId,
        });
      }
      nextUrl = `${FIRESTORE_MEDIA_PREFIX}${mediaDocId}`;
    }

    return {
      ...item,
      url: nextUrl,
      ...(nextPosterUrl !== undefined ? { posterUrl: nextPosterUrl } : {}),
    };
  });

  if (pendingUploads.length > 0) {
    const MAX_ITEMS_PER_BATCH = 3;
    const MAX_BYTES_PER_BATCH = 600_000;
    let uploadedCount = 0;
    onProgress?.(0, pendingUploads.length);

    let idx = 0;
    while (idx < pendingUploads.length) {
      const batch = writeBatch(firebase.db);
      let batchCount = 0;
      let batchBytes = 0;

      while (
        idx < pendingUploads.length &&
        batchCount < MAX_ITEMS_PER_BATCH &&
        (batchCount === 0 || batchBytes + pendingUploads[idx].dataUrl.length <= MAX_BYTES_PER_BATCH)
      ) {
        const item = pendingUploads[idx];
        batch.set(doc(firebase.db, 'photoCollectionMedia', item.mediaDocId), {
          collectionId: clean.id,
          photoId: item.photoId,
          url: item.dataUrl,
          updatedAt: clean.updatedAt,
        });
        batchBytes += item.dataUrl.length;
        batchCount += 1;
        idx += 1;
      }

      await batch.commit();

      for (let j = idx - batchCount; j < idx; j += 1) {
        const committed = pendingUploads[j];
        if (committed.cacheKey) {
          firestoreMediaCache.set(committed.cacheKey, committed.dataUrl);
        }
      }
      uploadedCount += batchCount;
      onProgress?.(uploadedCount, pendingUploads.length);
    }

    for (const v of postCommitVideoCache) {
      firestoreMediaCache.set(v.refUrl, v.dataUrl);
    }
  }

  const storedCollection: PhotoCollection = {
    ...clean,
    photos: photosToStore,
  };

  await setDoc(doc(firebase.db, 'photoCollections', clean.id), storedCollection);
  return storedCollection;
}

export async function deleteCollectionInFirebase(collectionId: string): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await deleteDoc(doc(firebase.db, 'photoCollections', collectionId));
  try {
    const mediaSnap = await getDocs(
      query(collection(firebase.db, 'photoCollectionMedia'), where('collectionId', '==', collectionId)),
    );
    const docs = mediaSnap.docs;
    const CHUNK_SIZE = 20;
    for (let i = 0; i < docs.length; i += CHUNK_SIZE) {
      const batch = writeBatch(firebase.db);
      for (const d of docs.slice(i, i + CHUNK_SIZE)) {
        firestoreMediaCache.delete(d.id);
        batch.delete(d.ref);
      }
      await batch.commit();
    }
  } catch {
    // pulizia best-effort dei chunk media associati
  }
}

export async function loadPublicFirebaseCollections(): Promise<PhotoCollection[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const snapshot = await getDocs(collection(firebase.db, 'photoCollections'));
  return snapshot.docs
    .map((snap) => {
      const data = snap.data();
      return {
        id: snap.id,
        title: String(data.title ?? 'Collezione'),
        photos: Array.isArray(data.photos) ? (data.photos as MediaItem[]) : [],
        showOnHome: data.showOnHome === true,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      } satisfies PhotoCollection;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
