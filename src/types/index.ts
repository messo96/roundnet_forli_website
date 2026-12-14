export type MediaType = 'image' | 'video';

export type EventCategory = 'tornei' | 'allenamenti';

export type GalleryFilter = 'tutti' | 'tornei' | 'allenamenti' | 'video';

export interface MediaItem {
  id: string;
  type: MediaType;
  url: string;
  posterUrl?: string;
  caption?: string;
  category?: EventCategory;
  createdAt: string;
}

export type TargetTranslationLang = 'en' | 'fr' | 'de';

export interface EventTranslation {
  title: string;
  description: string;
}

export interface PostTranslation {
  title: string;
  content: string;
  tag?: string;
}

export interface EventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  location?: string;
  category: EventCategory;
  description: string;
  logoUrl: string;
  media: MediaItem[];
  translations?: Partial<Record<TargetTranslationLang, EventTranslation>>;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterPost {
  id: string;
  title: string;
  publishedAt: string; // YYYY-MM-DD
  author?: string;
  tag?: string;
  content: string;
  media: MediaItem[];
  translations?: Partial<Record<TargetTranslationLang, PostTranslation>>;
  createdAt: string;
  updatedAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  name?: string;
  subscribedAt: string;
  source: 'home' | 'newsletter' | 'community';
}

export interface GalleryDisplayItem extends MediaItem {
  sourceType: 'event' | 'newsletter';
  eventId?: string;
  eventTitle?: string;
  postId?: string;
  postTitle?: string;
  resolvedCategory: EventCategory;
}

export interface PhotoCollection {
  id: string;
  title: string;
  photos: MediaItem[];
  showOnHome: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ETSProduct {
  id: string;
  name: string;
  description: string;
  variants: string[];
  priceLabel?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeamShirtProposal {
  id: string;
  teamName: string;
  description: string;
  contactEmail: string;
  variants: string[];
  priceLabel?: string;
  photos?: string[];
  imageUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  orderable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeamShirtListing {
  id: string;
  teamName: string;
  description: string;
  variants: string[];
  priceLabel?: string;
  photos?: string[];
  status: 'approved';
  orderable: true;
  createdAt: string;
  updatedAt: string;
}

export interface ETSOrder {
  id: string;
  kind: 'club' | 'team';
  itemId: string;
  itemName: string;
  name: string;
  email: string;
  variant: string;
  quantity: number;
  note?: string;
  consent: boolean;
  createdAt: string;
}
