import { EventItem, NewsletterPost, Subscriber } from '@/types';
import { initializeApp, getApps } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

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
  const functions = getFunctions(app);
  return { app, auth, functions };
}

async function callAdmin<T>(name: string, data: object): Promise<T> {
  const firebase = getFirebase();
  if (!firebase) throw new Error('Backend amministrazione non configurato.');
  try {
    const callable = httpsCallable<object, T>(firebase.functions, name);
    const result = await callable(data);
    return result.data;
  } catch {
    throw new Error('Operazione Firebase non riuscita. Verifica la connessione e i privilegi admin.');
  }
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
  try {
    const subscribe = httpsCallable(firebase.functions, 'subscribeNewsletter');
    await subscribe({ email, source });
    return { ok: true, message: 'Iscrizione confermata! Benvenuto nella community.' };
  } catch {
    return { ok: false, message: 'Servizio newsletter temporaneamente non disponibile.' };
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
  await callAdmin('createAdminPost', { post });
}

export async function updatePostInFirebase(post: NewsletterPost): Promise<void> {
  await callAdmin('updateAdminPost', { post });
}

export async function deletePostInFirebase(postId: string): Promise<void> {
  await callAdmin('deleteAdminPost', { postId });
}

export async function createEventInFirebase(event: EventItem): Promise<void> {
  await callAdmin('createAdminEvent', { event });
}

export async function updateEventInFirebase(event: EventItem): Promise<void> {
  await callAdmin('updateAdminEvent', { event });
}

export async function deleteEventInFirebase(eventId: string): Promise<void> {
  await callAdmin('deleteAdminEvent', { eventId });
}

export async function loadAdminSubscribers(): Promise<Subscriber[]> {
  const result = await callAdmin<{ subscribers: Subscriber[] }>('listAdminSubscribers', {});
  return result.subscribers;
}

export async function deleteSubscriberInFirebase(subscriberId: string): Promise<void> {
  await callAdmin('deleteAdminSubscriber', { subscriberId });
}

export async function loadPublicFirebasePosts(): Promise<NewsletterPost[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const db = getFirestore(firebase.app);
  const snapshot = await getDocs(collection(db, 'posts'));
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      ...data,
      id: doc.id,
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    } as NewsletterPost;
  });
}

export async function loadPublicFirebaseEvents(): Promise<EventItem[]> {
  const firebase = getFirebase();
  if (!firebase) return [];
  const db = getFirestore(firebase.app);
  const snapshot = await getDocs(collection(db, 'events'));
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      ...data,
      id: doc.id,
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
  post: NewsletterPost,
  adminToken: string,
): Promise<{ ok: boolean; alreadySent?: boolean; sent?: number; failed?: number; message: string }> {
  const firebase = getFirebase();
  if (!firebase) return { ok: false, message: 'Backend newsletter non configurato.' };
  if (!adminToken.trim()) return { ok: false, message: 'Sessione amministratore non disponibile.' };
  try {
    const send = httpsCallable(firebase.functions, 'sendAdminNewsletter');
    const result = await send({ post });
    const data = result.data as { alreadySent?: boolean; sent?: number; failed?: number; dryRun?: boolean };
    if (data.alreadySent) return { ok: true, alreadySent: true, message: 'Newsletter già inviata: nessun invio duplicato.' };
    return {
      ok: true,
      sent: data.sent,
      failed: data.failed,
      message: data.dryRun
        ? `Test completato senza invio reale: ${data.sent ?? 0} destinatari simulati.`
        : `Invio completato: ${data.sent ?? 0} inviati, ${data.failed ?? 0} errori.`,
    };
  } catch {
    return { ok: false, message: 'Errore di connessione al backend newsletter.' };
  }
}
