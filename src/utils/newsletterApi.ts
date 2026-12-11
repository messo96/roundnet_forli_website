import { EventItem, ETSOrder, ETSProduct, NewsletterPost, Subscriber, TeamShirtProposal } from '@/types';
import { initializeApp, getApps } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  setDoc,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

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
  const functions = getFunctions(app);
  return { app, auth, db, functions };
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

async function callAdmin<T>(name: string, data: object): Promise<T> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Firebase non configurato.');
  const callable = httpsCallable<object, T>(firebase.functions, name);
  return (await callable(data)).data;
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
      'Invio email automatico disponibile solo attivando il piano Blaze (Cloud Functions). Puoi comunque copiare/esportare gli iscritti in CSV.',
  };
}

export async function loadPublicETSProducts(): Promise<ETSProduct[]> {
  const result = await callAdminPublic<{ products: ETSProduct[] }>('listPublicETSProducts', {});
  return result.products;
}

export async function loadPublicTeamProposals(): Promise<TeamShirtProposal[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const db = getFirestore(firebase.app);
  const snapshot = await getDocs(collection(db, 'teamShirtListings'));
  return snapshot.docs
    .map((doc) => ({ ...doc.data(), id: doc.id, createdAt: toIsoString(doc.data().createdAt), updatedAt: toIsoString(doc.data().updatedAt) }) as TeamShirtProposal)
    .filter((item) => item.status === 'approved' && item.orderable);
}

export async function submitTeamProposalApi(proposal: Omit<TeamShirtProposal, 'id' | 'status' | 'orderable' | 'createdAt' | 'updatedAt'>): Promise<void> {
  await callAdminPublic('submitTeamShirtProposal', { proposal });
}

export async function submitETSOrderApi(order: Omit<ETSOrder, 'id' | 'createdAt'>): Promise<void> {
  await callAdminPublic('submitETSOrder', { order });
}

async function callAdminPublic<T>(name: string, data: object): Promise<T> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Backend ETS non configurato.');
  const callable = httpsCallable<object, T>(firebase.functions, name);
  return (await callable(data)).data;
}

export async function createETSProductApi(product: ETSProduct): Promise<void> {
  await callAdmin('createETSProduct', { product });
}
export async function listAdminETSProductsApi(): Promise<ETSProduct[]> {
  const result = await callAdmin<{ products: ETSProduct[] }>('listAdminETSProducts', {});
  return result.products;
}
export async function updateETSProductApi(product: ETSProduct): Promise<void> {
  await callAdmin('updateETSProduct', { product });
}
export async function deleteETSProductApi(productId: string): Promise<void> {
  await callAdmin('deleteETSProduct', { productId });
}
export async function listAdminTeamProposalsApi(): Promise<TeamShirtProposal[]> {
  const result = await callAdmin<{ proposals: TeamShirtProposal[] }>('listAdminTeamProposals', {});
  return result.proposals;
}
export async function updateTeamProposalApi(proposal: TeamShirtProposal): Promise<void> {
  await callAdmin('updateTeamShirtProposal', {
    proposal: {
      id: proposal.id,
      teamName: proposal.teamName,
      description: proposal.description,
      contactEmail: proposal.contactEmail,
      variants: proposal.variants,
      priceLabel: proposal.priceLabel,
      status: proposal.status,
      orderable: proposal.orderable,
      updatedAt: proposal.updatedAt,
    },
  });
}
export async function listAdminETSOrdersApi(): Promise<ETSOrder[]> {
  const result = await callAdmin<{ orders: ETSOrder[] }>('listAdminETSOrders', {});
  return result.orders;
}
