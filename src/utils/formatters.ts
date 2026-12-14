export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isUpcomingEvent(dateStr: string): boolean {
  if (!dateStr) return false;
  return dateStr >= getTodayIsoDate();
}

export function formatItalianDate(dateStr: string, options?: Intl.DateTimeFormatOptions): string {
  if (!dateStr) return '';
  const parsed = dateStr.length === 10 ? new Date(`${dateStr}T12:00:00`) : new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(
    'it-IT',
    options ?? {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    },
  ).format(parsed);
}

export function formatShortItalianDate(dateStr: string): { day: string; month: string; year: string } {
  if (!dateStr) return { day: '--', month: '---', year: '----' };
  const parsed = dateStr.length === 10 ? new Date(`${dateStr}T12:00:00`) : new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return { day: '--', month: '---', year: '----' };
  }
  const day = new Intl.DateTimeFormat('it-IT', { day: '2-digit' }).format(parsed);
  const month = new Intl.DateTimeFormat('it-IT', { month: 'short' })
    .format(parsed)
    .replace('.', '')
    .toUpperCase();
  const year = String(parsed.getFullYear());
  return { day, month, year };
}

export interface ParsedVideoSource {
  kind: 'iframe' | 'native';
  src: string;
  platform?: 'youtube' | 'vimeo';
}

export function parseVideoSource(url: string): ParsedVideoSource {
  const trimmed = url.trim();
  if (!trimmed) {
    return { kind: 'native', src: '' };
  }

  // YouTube watch, short, youtu.be, or embed
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  if (ytMatch?.[1]) {
    return {
      kind: 'iframe',
      platform: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return {
      kind: 'iframe',
      platform: 'vimeo',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  return { kind: 'native', src: trimmed };
}

export function extractYouTubePoster(url: string): string | undefined {
  const ytMatch = url
    .trim()
    .match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch?.[1]) {
    return `https://i.ytimg.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  }
  return undefined;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}
