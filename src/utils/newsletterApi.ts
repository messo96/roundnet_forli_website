import { EventItem, ETSOrder, ETSProduct, MediaItem, NewsletterPost, PhotoCollection, Subscriber, TeamShirtListing, TeamShirtProposal } from '@/types';
import { initializeApp, getApps } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInAnonymously, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';

export const ALLOWED_ADMIN_EMAIL = 'rdnforli@gmail.com';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

function getFirebase() {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
    return null;
  }
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  return { app, auth, db };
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

const FIRESTORE_MEDIA_PREFIX = 'fs-media://';

export async function saveCollectionInFirebase(col: PhotoCollection): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');

  const clean = stripUndefined(col);
  // Se il documento supera ~650 KB (limite Firestore 1 MiB), salva le data-url pesanti
  // in photoCollectionMedia/{mediaDocId} così anche collezioni con molte foto funzionano sempre.
  const serializedSize = JSON.stringify(clean).length;
  let photosToStore: MediaItem[] = clean.photos;

  if (serializedSize > 650_000) {
    photosToStore = await Promise.all(
      clean.photos.map(async (photo) => {
        if (!photo.url.startsWith('data:') || photo.url.length < 35_000) {
          return photo;
        }
        const mediaDocId = `${clean.id}__${photo.id}`;
        await setDoc(doc(firebase.db, 'photoCollectionMedia', mediaDocId), {
          collectionId: clean.id,
          photoId: photo.id,
          url: photo.url,
          updatedAt: clean.updatedAt,
        });
        return {
          ...photo,
          url: `${FIRESTORE_MEDIA_PREFIX}${mediaDocId}`,
        };
      }),
    );
  }

  await setDoc(doc(firebase.db, 'photoCollections', clean.id), {
    ...clean,
    photos: photosToStore,
  });
}

export async function deleteCollectionInFirebase(collectionId: string): Promise<void> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  await deleteDoc(doc(firebase.db, 'photoCollections', collectionId));
  try {
    const mediaSnap = await getDocs(
      query(collection(firebase.db, 'photoCollectionMedia'), where('collectionId', '==', collectionId)),
    );
    await Promise.all(mediaSnap.docs.map((d) => deleteDoc(d.ref)));
  } catch {
    // pulizia best-effort dei chunk media associati
  }
}

export async function loadPublicFirebaseCollections(): Promise<PhotoCollection[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const snapshot = await getDocs(collection(firebase.db, 'photoCollections'));
  const rawCollections = snapshot.docs.map((snap) => {
    const data = snap.data();
    return {
      id: snap.id,
      title: String(data.title ?? 'Collezione'),
      photos: Array.isArray(data.photos) ? (data.photos as MediaItem[]) : [],
      showOnHome: data.showOnHome === true,
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    } satisfies PhotoCollection;
  });

  const needsExternalMedia = rawCollections.some((c) =>
    c.photos.some((p) => typeof p.url === 'string' && p.url.startsWith(FIRESTORE_MEDIA_PREFIX)),
  );
  if (!needsExternalMedia) {
    return rawCollections.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const mediaSnap = await getDocs(collection(firebase.db, 'photoCollectionMedia'));
  const mediaMap = new Map<string, string>();
  for (const m of mediaSnap.docs) {
    const d = m.data();
    if (typeof d.url === 'string') {
      mediaMap.set(m.id, d.url);
    }
  }

  return rawCollections
    .map((col) => ({
      ...col,
      photos: col.photos
        .map((p) => {
          if (typeof p.url === 'string' && p.url.startsWith(FIRESTORE_MEDIA_PREFIX)) {
            const key = p.url.slice(FIRESTORE_MEDIA_PREFIX.length);
            return { ...p, url: mediaMap.get(key) ?? '' };
          }
          return p;
        })
        .filter((p) => Boolean(p.url)),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
