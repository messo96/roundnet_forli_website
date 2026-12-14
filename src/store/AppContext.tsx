import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_EVENTS,
  SEED_NEWSLETTER_POSTS,
  SEED_PHOTO_COLLECTIONS,
  SEED_SUBSCRIBERS,
} from '@/data/seedData';
import {
  EventItem,
  GalleryDisplayItem,
  MediaItem,
  NewsletterPost,
  PhotoCollection,
  Subscriber,
} from '@/types';
import { createId, getTodayIsoDate, isValidEmail } from '@/utils/formatters';
import {
  subscribeThroughApi,
  isNewsletterApiConfigured,
  loginAdminWithGoogle,
  logoutAdminThroughApi,
  loadAdminSubscribers,
  loadPublicFirebasePosts,
  loadPublicFirebaseEvents,
  loadPublicFirebaseCollections,
  createEventInFirebase,
  updateEventInFirebase,
  deleteEventInFirebase,
  createPostInFirebase,
  updatePostInFirebase,
  deletePostInFirebase,
  deleteSubscriberInFirebase,
  saveCollectionInFirebase,
  updateCollectionMetaInFirebase,
  deleteCollectionInFirebase,
} from '@/utils/newsletterApi';

const STORAGE_KEYS = {
  events: 'rf_events_v2',
  posts: 'rf_newsletter_posts_v3',
  subscribers: 'rf_subscribers_v1',
  collections: 'rf_photo_collections_v1',
} as const;

interface StoreState {
  events: EventItem[];
  posts: NewsletterPost[];
  subscribers: Subscriber[];
  collections: PhotoCollection[];
  isAdminAuthenticated: boolean;
  adminSessionToken: string | null;
}

export interface EventInput {
  title: string;
  date: string;
  time?: string;
  location?: string;
  category: EventItem['category'];
  description: string;
  logoUrl: string;
  media: MediaItem[];
  translations?: EventItem['translations'];
}

export interface NewsletterPostInput {
  title: string;
  publishedAt?: string;
  author?: string;
  tag?: string;
  content: string;
  media: MediaItem[];
  translations?: NewsletterPost['translations'];
}

export interface PhotoCollectionInput {
  title: string;
  photos: MediaItem[];
  showOnHome: boolean;
}

interface SubscribeResult {
  ok: boolean;
  alreadySubscribed?: boolean;
  message: string;
}

interface AppContextValue {
  events: EventItem[];
  posts: NewsletterPost[];
  subscribers: Subscriber[];
  collections: PhotoCollection[];
  galleryItems: GalleryDisplayItem[];
  isAdminAuthenticated: boolean;
  adminSessionToken: string | null;
  storageWarning: string | null;
  clearStorageWarning: () => void;
  loginAdmin: () => Promise<{ ok: boolean; message?: string }>;
  logoutAdmin: () => void;
  createEvent: (input: EventInput) => Promise<EventItem>;
  updateEvent: (id: string, input: EventInput) => Promise<EventItem | null>;
  deleteEvent: (id: string) => Promise<void>;
  createPost: (input: NewsletterPostInput) => Promise<NewsletterPost>;
  updatePost: (id: string, input: NewsletterPostInput) => Promise<NewsletterPost | null>;
  deletePost: (id: string) => Promise<void>;
  createCollection: (
    input: PhotoCollectionInput,
    onProgress?: (uploaded: number, total: number) => void,
  ) => Promise<PhotoCollection>;
  updateCollection: (
    id: string,
    input: Partial<PhotoCollectionInput>,
    onProgress?: (uploaded: number, total: number) => void,
  ) => Promise<PhotoCollection | null>;
  deleteCollection: (id: string) => Promise<void>;
  subscribeEmail: (email: string, source?: Subscriber['source']) => Promise<SubscribeResult>;
  removeSubscriber: (id: string) => Promise<void>;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadInitialState(): StoreState {
  const events = readJsonStorage<EventItem[]>(STORAGE_KEYS.events, SEED_EVENTS);
  const posts = readJsonStorage<NewsletterPost[]>(STORAGE_KEYS.posts, SEED_NEWSLETTER_POSTS);
  const subscribers = readJsonStorage<Subscriber[]>(
    STORAGE_KEYS.subscribers,
    SEED_SUBSCRIBERS,
  );
  const collections = readJsonStorage<PhotoCollection[]>(
    STORAGE_KEYS.collections,
    SEED_PHOTO_COLLECTIONS,
  );
  const firebaseConfigured = isNewsletterApiConfigured();
  return {
    events: Array.isArray(events) ? events : SEED_EVENTS,
    posts: Array.isArray(posts) ? posts : SEED_NEWSLETTER_POSTS,
    subscribers: firebaseConfigured
      ? []
      : Array.isArray(subscribers)
        ? subscribers
        : SEED_SUBSCRIBERS,
    collections: Array.isArray(collections) ? collections : SEED_PHOTO_COLLECTIONS,
    isAdminAuthenticated: false,
    adminSessionToken: null,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(loadInitialState);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const persistKey = useCallback((key: string, value: unknown) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'QuotaExceededError') {
        setStorageWarning(
          'Spazio localStorage quasi esaurito: prova a rimuovere media pesanti o usa link URL esterni.',
        );
      }
    }
  }, []);

  useEffect(() => {
    persistKey(STORAGE_KEYS.events, state.events);
  }, [state.events, persistKey]);

  useEffect(() => {
    persistKey(STORAGE_KEYS.posts, state.posts);
  }, [state.posts, persistKey]);

  useEffect(() => {
    persistKey(STORAGE_KEYS.collections, state.collections);
  }, [state.collections, persistKey]);

  useEffect(() => {
    if (!isNewsletterApiConfigured()) {
      persistKey(STORAGE_KEYS.subscribers, state.subscribers);
    }
  }, [state.subscribers, persistKey]);

  // Cross-tab synchronization so editing in /admin updates any open public tab live
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key || !Object.values(STORAGE_KEYS).includes(e.key as never)) return;
      setState(loadInitialState());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!isNewsletterApiConfigured()) return;
    let cancelled = false;
    Promise.all([
      loadPublicFirebasePosts(),
      loadPublicFirebaseEvents(),
      loadPublicFirebaseCollections().catch(() => null),
    ])
      .then(([remotePosts, remoteEvents, remoteCollections]) => {
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          posts: remotePosts,
          events: remoteEvents,
          ...(remoteCollections !== null ? { collections: remoteCollections } : {}),
        }));
      })
      .catch(() => {
        setStorageWarning('Impossibile caricare i contenuti da Firebase; mostrati i dati locali disponibili.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const clearStorageWarning = useCallback(() => setStorageWarning(null), []);

  const loginAdmin = useCallback(async (): Promise<{ ok: boolean; message?: string }> => {
    const result = await loginAdminWithGoogle();
    if (!result.ok || !result.token) {
      return { ok: false, message: result.message };
    }
    try {
      const remoteSubscribers = await loadAdminSubscribers();
      setState((prev) => ({
        ...prev,
        subscribers: remoteSubscribers,
        isAdminAuthenticated: true,
        adminSessionToken: result.token ?? null,
      }));
      return { ok: true };
    } catch {
      try {
        await logoutAdminThroughApi();
      } catch {
        setStorageWarning('Login annullato, ma la disconnessione Firebase non è stata completata.');
      }
      return {
        ok: false,
        message: 'Accesso rifiutato dal server o privilegi admin mancanti.',
      };
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      isAdminAuthenticated: false,
      adminSessionToken: null,
    }));
    try {
      await logoutAdminThroughApi();
    } catch {
      setStorageWarning('Disconnessione Firebase non riuscita; riprova a chiudere la sessione.');
    }
  }, []);

  const createEvent = useCallback(async (input: EventInput): Promise<EventItem> => {
    const now = new Date().toISOString();
    const newEvent: EventItem = {
      id: createId('evt'),
      title: input.title.trim(),
      date: input.date,
      time: input.time?.trim() || undefined,
      location: input.location?.trim() || 'Parco Otello Buscherini, Forlì',
      category: input.category,
      description: input.description.trim(),
      logoUrl: input.logoUrl || './logo-roundnet-forli.jpg',
      media: input.media,
      translations: input.translations,
      createdAt: now,
      updatedAt: now,
    };

    if (isNewsletterApiConfigured()) await createEventInFirebase(newEvent);
    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
    }));

    return newEvent;
  }, []);

  const updateEvent = useCallback(async (id: string, input: EventInput): Promise<EventItem | null> => {
    const existing = state.events.find((event) => event.id === id);
    if (!existing) return null;
    const now = new Date().toISOString();
    const updatedItem: EventItem = {
      ...existing,
      title: input.title.trim(),
      date: input.date,
      time: input.time?.trim() || undefined,
      location: input.location?.trim() || existing.location,
      category: input.category,
      description: input.description.trim(),
      logoUrl: input.logoUrl || existing.logoUrl,
      media: input.media,
      translations: input.translations ?? existing.translations,
      updatedAt: now,
    };
    if (isNewsletterApiConfigured()) await updateEventInFirebase(updatedItem);
    setState((prev) => ({
      ...prev,
      events: prev.events.map((event) => event.id === id ? updatedItem : event),
    }));
    return updatedItem;
  }, [state.events]);

  const deleteEvent = useCallback(async (id: string) => {
    if (isNewsletterApiConfigured()) await deleteEventInFirebase(id);
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== id),
    }));
  }, []);

  const createPost = useCallback(async (input: NewsletterPostInput): Promise<NewsletterPost> => {
    const now = new Date().toISOString();
    const newPost: NewsletterPost = {
      id: createId('post'),
      title: input.title.trim(),
      publishedAt: input.publishedAt || getTodayIsoDate(),
      author: input.author?.trim() || 'Redazione Roundnet Forlì',
      tag: input.tag?.trim() || 'Comunicato',
      content: input.content.trim(),
      media: input.media,
      translations: input.translations,
      createdAt: now,
      updatedAt: now,
    };

    if (isNewsletterApiConfigured()) await createPostInFirebase(newPost);
    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));

    return newPost;
  }, []);

  const updatePost = useCallback(
    async (id: string, input: NewsletterPostInput): Promise<NewsletterPost | null> => {
      const existing = state.posts.find((post) => post.id === id);
      if (!existing) return null;
      const now = new Date().toISOString();
      const updated: NewsletterPost = {
        ...existing,
        title: input.title.trim(),
        publishedAt: input.publishedAt || existing.publishedAt,
        author: input.author?.trim() || existing.author,
        tag: input.tag?.trim() || existing.tag,
        content: input.content.trim(),
        media: input.media,
        translations: input.translations ?? existing.translations,
        updatedAt: now,
      };
      if (isNewsletterApiConfigured()) await updatePostInFirebase(updated);
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) => post.id === id ? updated : post),
      }));
      return updated;
    },
    [state.posts],
  );

  const deletePost = useCallback(async (id: string) => {
    if (isNewsletterApiConfigured()) await deletePostInFirebase(id);
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== id),
    }));
  }, []);

  const subscribeEmail = useCallback(
    async (email: string, source: Subscriber['source'] = 'home'): Promise<SubscribeResult> => {
      const normalized = email.trim().toLowerCase();
      if (!isValidEmail(normalized)) {
        return {
          ok: false,
          message: 'Inserisci un indirizzo email valido (es. nome@dominio.it).',
        };
      }

      const exists = state.subscribers.some(
        (sub) => sub.email.toLowerCase() === normalized,
      );
      if (exists) {
        if (!isNewsletterApiConfigured()) {
          return {
            ok: true,
            alreadySubscribed: true,
            message: 'Sei già iscritto alla community Roundnet Forlì! Ti teniamo aggiornato.',
          };
        }
      }

      if (isNewsletterApiConfigured()) {
        const apiResult = await subscribeThroughApi(normalized, source);
        if (!apiResult.ok) return { ok: false, message: apiResult.message };
        if (state.isAdminAuthenticated) {
          try {
            const remoteSubscribers = await loadAdminSubscribers();
            setState((prev) => ({ ...prev, subscribers: remoteSubscribers }));
          } catch {
            setStorageWarning('Iscrizione ricevuta, ma non è stato possibile aggiornare la lista admin.');
          }
        }
        return {
          ok: true,
          message: 'Iscrizione confermata! Benvenuto nella community di Roundnet Forlì.',
        };
      }

      const newSub: Subscriber = {
        id: createId('sub'),
        email: normalized,
        subscribedAt: new Date().toISOString(),
        source,
      };

      setState((prev) => ({
        ...prev,
        subscribers: [newSub, ...prev.subscribers],
      }));

      return {
        ok: true,
        message: 'Iscrizione confermata! Benvenuto nella community di Roundnet Forlì.',
      };
    },
    [state.isAdminAuthenticated, state.subscribers],
  );

  const removeSubscriber = useCallback(async (id: string) => {
    if (isNewsletterApiConfigured()) await deleteSubscriberInFirebase(id);
    setState((prev) => ({
      ...prev,
      subscribers: prev.subscribers.filter((s) => s.id !== id),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      events: SEED_EVENTS,
      posts: SEED_NEWSLETTER_POSTS,
      subscribers: SEED_SUBSCRIBERS,
      collections: SEED_PHOTO_COLLECTIONS,
    }));
    setStorageWarning(null);
  }, []);

  const createCollection = useCallback(
    async (
      input: PhotoCollectionInput,
      onProgress?: (uploaded: number, total: number) => void,
    ): Promise<PhotoCollection> => {
      const now = new Date().toISOString();
      let newCol: PhotoCollection = {
        id: createId('col'),
        title: input.title.trim() || 'Nuova Collezione',
        photos: input.photos.filter((p) => p.type === 'image' || p.type === 'video'),
        showOnHome: input.showOnHome,
        createdAt: now,
        updatedAt: now,
      };
      if (isNewsletterApiConfigured()) {
        newCol = await saveCollectionInFirebase(newCol, onProgress);
      }
      setState((prev) => ({
        ...prev,
        collections: [newCol, ...prev.collections],
      }));
      return newCol;
    },
    [],
  );

  const updateCollection = useCallback(
    async (
      id: string,
      input: Partial<PhotoCollectionInput>,
      onProgress?: (uploaded: number, total: number) => void,
    ): Promise<PhotoCollection | null> => {
      const existing = state.collections.find((c) => c.id === id);
      if (!existing) return null;
      let updated: PhotoCollection = {
        ...existing,
        title:
          input.title !== undefined
            ? input.title.trim() || existing.title
            : existing.title,
        photos:
          input.photos !== undefined
            ? input.photos.filter((p) => p.type === 'image' || p.type === 'video')
            : existing.photos,
        showOnHome:
          input.showOnHome !== undefined ? input.showOnHome : existing.showOnHome,
        updatedAt: new Date().toISOString(),
      };
      if (isNewsletterApiConfigured()) {
        if (input.photos === undefined) {
          await updateCollectionMetaInFirebase(id, {
            title: updated.title,
            showOnHome: updated.showOnHome,
            updatedAt: updated.updatedAt,
          });
        } else {
          updated = await saveCollectionInFirebase(updated, onProgress);
        }
      }
      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((c) => (c.id === id ? updated : c)),
      }));
      return updated;
    },
    [state.collections],
  );

  const deleteCollection = useCallback(async (id: string) => {
    if (isNewsletterApiConfigured()) await deleteCollectionInFirebase(id);
    setState((prev) => ({
      ...prev,
      collections: prev.collections.filter((c) => c.id !== id),
    }));
  }, []);

  const galleryItems = useMemo<GalleryDisplayItem[]>(() => {
    const items: GalleryDisplayItem[] = [];
    const seen = new Set<string>();

    for (const event of state.events) {
      for (const media of event.media) {
        const dedupeKey = `${media.type}:${media.url}:${media.caption ?? ''}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        items.push({
          ...media,
          sourceType: 'event',
          eventId: event.id,
          eventTitle: event.title,
          resolvedCategory: media.category ?? event.category,
        });
      }
    }

    for (const post of state.posts) {
      for (const media of post.media) {
        const dedupeKey = `${media.type}:${media.url}:${media.caption ?? ''}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        items.push({
          ...media,
          sourceType: 'newsletter',
          postId: post.id,
          postTitle: post.title,
          resolvedCategory: media.category ?? 'allenamenti',
        });
      }
    }

    return items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [state.events, state.posts]);

  const value = useMemo<AppContextValue>(
    () => ({
      events: state.events,
      posts: state.posts,
      subscribers: state.subscribers,
      collections: state.collections,
      galleryItems,
      isAdminAuthenticated: state.isAdminAuthenticated,
      adminSessionToken: state.adminSessionToken,
      storageWarning,
      clearStorageWarning,
      loginAdmin,
      logoutAdmin,
      createEvent,
      updateEvent,
      deleteEvent,
      createPost,
      updatePost,
      deletePost,
      createCollection,
      updateCollection,
      deleteCollection,
      subscribeEmail,
      removeSubscriber,
      resetDemoData,
    }),
    [
      state,
      galleryItems,
      storageWarning,
      clearStorageWarning,
      loginAdmin,
      logoutAdmin,
      createEvent,
      updateEvent,
      deleteEvent,
      createPost,
      updatePost,
      deletePost,
      createCollection,
      updateCollection,
      deleteCollection,
      subscribeEmail,
      removeSubscriber,
      resetDemoData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppStore deve essere utilizzato dentro AppProvider');
  }
  return ctx;
}
