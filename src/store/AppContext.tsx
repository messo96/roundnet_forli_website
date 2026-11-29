import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_EVENTS,
  SEED_NEWSLETTER_POSTS,
  SEED_STANDALONE_GALLERY,
  SEED_SUBSCRIBERS,
} from '@/data/seedData';
import {
  EventItem,
  GalleryDisplayItem,
  MediaItem,
  NewsletterPost,
  Subscriber,
} from '@/types';
import { createId, getTodayIsoDate, isValidEmail } from '@/utils/formatters';

const STORAGE_KEYS = {
  events: 'rf_events_v2',
  posts: 'rf_newsletter_posts_v3',
  subscribers: 'rf_subscribers_v1',
  standaloneGallery: 'rf_standalone_gallery_v2',
  adminSession: 'rf_admin_auth_v1',
} as const;

type StandaloneItem = MediaItem & { eventTitle?: string };

interface StoreState {
  events: EventItem[];
  posts: NewsletterPost[];
  subscribers: Subscriber[];
  standaloneGallery: StandaloneItem[];
  isAdminAuthenticated: boolean;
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

interface SubscribeResult {
  ok: boolean;
  alreadySubscribed?: boolean;
  message: string;
}

interface AppContextValue {
  events: EventItem[];
  posts: NewsletterPost[];
  subscribers: Subscriber[];
  galleryItems: GalleryDisplayItem[];
  isAdminAuthenticated: boolean;
  storageWarning: string | null;
  clearStorageWarning: () => void;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;
  createEvent: (input: EventInput) => EventItem;
  updateEvent: (id: string, input: EventInput) => EventItem | null;
  deleteEvent: (id: string) => void;
  createPost: (input: NewsletterPostInput) => NewsletterPost;
  updatePost: (id: string, input: NewsletterPostInput) => NewsletterPost | null;
  deletePost: (id: string) => void;
  subscribeEmail: (email: string, source?: Subscriber['source']) => SubscribeResult;
  removeSubscriber: (id: string) => void;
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
  const standaloneGallery = readJsonStorage<StandaloneItem[]>(
    STORAGE_KEYS.standaloneGallery,
    SEED_STANDALONE_GALLERY,
  );

  let isAdminAuthenticated = false;
  if (typeof window !== 'undefined') {
    try {
      isAdminAuthenticated = window.localStorage.getItem(STORAGE_KEYS.adminSession) === 'true';
    } catch {
      isAdminAuthenticated = false;
    }
  }

  return {
    events: Array.isArray(events) ? events : SEED_EVENTS,
    posts: Array.isArray(posts) ? posts : SEED_NEWSLETTER_POSTS,
    subscribers: Array.isArray(subscribers) ? subscribers : SEED_SUBSCRIBERS,
    standaloneGallery: Array.isArray(standaloneGallery)
      ? standaloneGallery
      : SEED_STANDALONE_GALLERY,
    isAdminAuthenticated,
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
    persistKey(STORAGE_KEYS.subscribers, state.subscribers);
  }, [state.subscribers, persistKey]);

  useEffect(() => {
    persistKey(STORAGE_KEYS.standaloneGallery, state.standaloneGallery);
  }, [state.standaloneGallery, persistKey]);

  // Cross-tab synchronization so editing in /admin updates any open public tab live
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key || !Object.values(STORAGE_KEYS).includes(e.key as never)) return;
      setState(loadInitialState());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const clearStorageWarning = useCallback(() => setStorageWarning(null), []);

  const loginAdmin = useCallback((username: string, password: string) => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();
    const isValid =
      (cleanUser === 'admin@roundnetforli.it' || cleanUser === 'admin') &&
      cleanPass === 'forli2026';

    if (isValid) {
      try {
        window.localStorage.setItem(STORAGE_KEYS.adminSession, 'true');
      } catch {
        // Ignore storage errors for auth flag
      }
      setState((prev) => ({ ...prev, isAdminAuthenticated: true }));
    }
    return isValid;
  }, []);

  const logoutAdmin = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.adminSession);
    } catch {
      // Ignore storage errors
    }
    setState((prev) => ({ ...prev, isAdminAuthenticated: false }));
  }, []);

  const createEvent = useCallback((input: EventInput): EventItem => {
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

    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
    }));

    return newEvent;
  }, []);

  const updateEvent = useCallback((id: string, input: EventInput): EventItem | null => {
    let updatedItem: EventItem | null = null;
    const now = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.id !== id) return ev;
        updatedItem = {
          ...ev,
          title: input.title.trim(),
          date: input.date,
          time: input.time?.trim() || undefined,
          location: input.location?.trim() || ev.location,
          category: input.category,
          description: input.description.trim(),
          logoUrl: input.logoUrl || ev.logoUrl,
          media: input.media,
          translations: input.translations ?? ev.translations,
          updatedAt: now,
        };
        return updatedItem;
      }),
    }));

    return updatedItem;
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== id),
    }));
  }, []);

  const createPost = useCallback((input: NewsletterPostInput): NewsletterPost => {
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

    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));

    return newPost;
  }, []);

  const updatePost = useCallback(
    (id: string, input: NewsletterPostInput): NewsletterPost | null => {
      let updated: NewsletterPost | null = null;
      const now = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) => {
          if (post.id !== id) return post;
          updated = {
            ...post,
            title: input.title.trim(),
            publishedAt: input.publishedAt || post.publishedAt,
            author: input.author?.trim() || post.author,
            tag: input.tag?.trim() || post.tag,
            content: input.content.trim(),
            media: input.media,
            translations: input.translations ?? post.translations,
            updatedAt: now,
          };
          return updated;
        }),
      }));

      return updated;
    },
    [],
  );

  const deletePost = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== id),
    }));
  }, []);

  const subscribeEmail = useCallback(
    (email: string, source: Subscriber['source'] = 'home'): SubscribeResult => {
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
        return {
          ok: true,
          alreadySubscribed: true,
          message: 'Sei già iscritto alla community Roundnet Forlì! Ti teniamo aggiornato.',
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
    [state.subscribers],
  );

  const removeSubscriber = useCallback((id: string) => {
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
      standaloneGallery: SEED_STANDALONE_GALLERY,
    }));
    setStorageWarning(null);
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
      galleryItems,
      isAdminAuthenticated: state.isAdminAuthenticated,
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
