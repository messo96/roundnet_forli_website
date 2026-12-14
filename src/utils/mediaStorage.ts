const DB_NAME = 'roundnet_forli_media_v1';
const STORE_NAME = 'blobs';
const IDB_PREFIX = 'idb://';

const objectUrlCache = new Map<string, string>();
const inflightResolvers = new Map<string, Promise<string>>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB non disponibile'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Errore apertura IndexedDB'));
  });
}

async function saveBlobToIdb(key: string, blob: Blob): Promise<string> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => {
      const refUrl = `${IDB_PREFIX}${key}`;
      const objectUrl = URL.createObjectURL(blob);
      objectUrlCache.set(refUrl, objectUrl);
      resolve(refUrl);
    };
    tx.onerror = () => reject(tx.error ?? new Error('Errore salvataggio media'));
  });
}

async function getBlobFromIdb(key: string): Promise<Blob | null> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error('Errore lettura media'));
  });
}

export function isIdbMediaUrl(url: string): boolean {
  return url.startsWith(IDB_PREFIX);
}

export async function resolveMediaUrl(url: string): Promise<string> {
  if (!url || !isIdbMediaUrl(url)) {
    return url;
  }

  const cached = objectUrlCache.get(url);
  if (cached) {
    return cached;
  }

  const inflight = inflightResolvers.get(url);
  if (inflight) {
    return inflight;
  }

  const key = url.slice(IDB_PREFIX.length);
  const promise = getBlobFromIdb(key)
    .then((blob) => {
      if (!blob) return '';
      const objectUrl = URL.createObjectURL(blob);
      objectUrlCache.set(url, objectUrl);
      return objectUrl;
    })
    .catch(() => '')
    .finally(() => {
      inflightResolvers.delete(url);
    });

  inflightResolvers.set(url, promise);
  return promise;
}

/**
 * Compresses an uploaded image file to a lightweight Data URL so localStorage
 * stays snappy and reliable even when uploading multiple smartphone photos.
 */
export async function processUploadedImage(
  file: File,
  maxDimension = 1280,
  quality = 0.84,
): Promise<string> {
  // SVG files can be read directly as text/data-url without rasterizing
  if (file.type === 'image/svg+xml') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Errore lettura SVG'));
      reader.readAsDataURL(file);
    });
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Impossibile decodificare immagine'));
      image.src = bitmapUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contesto canvas non disponibile');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(outputType, quality);

    // If PNG is very heavy (> 450KB), convert to JPEG or store in IndexedDB
    if (dataUrl.length > 550_000) {
      const jpegFallback = canvas.toDataURL('image/jpeg', 0.82);
      if (jpegFallback.length <= 550_000) {
        return jpegFallback;
      }
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, 'image/jpeg', 0.82),
      );
      if (blob) {
        const key = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        return saveBlobToIdb(key, blob);
      }
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

/**
 * Stores uploaded video files in IndexedDB (or Data URL for tiny clips)
 * so large smartphone clips persist cleanly across reloads without exceeding localStorage.
 */
export async function processUploadedVideo(file: File): Promise<string> {
  if (file.size <= 450_000) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Errore lettura video'));
      reader.readAsDataURL(file);
    });
  }

  const key = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    return await saveBlobToIdb(key, file);
  } catch {
    throw new Error('Impossibile salvare il file video nel browser. Prova un clip più leggero o un link YouTube/Vimeo.');
  }
}

/**
 * Comprime una foto per le Collezioni in Data URL JPEG/WebP compatto (così funziona
 * sia in localStorage che su Firestore per tutti i visitatori senza dipendere da IndexedDB locale).
 */
export async function processCollectionPhoto(
  file: File,
  maxDimension = 1100,
  quality = 0.78,
): Promise<string> {
  if (file.type === 'image/svg+xml') {
    return processUploadedImage(file, maxDimension, quality);
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Impossibile decodificare immagine'));
      image.src = bitmapUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contesto canvas non disponibile');
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/webp', quality);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }
    if (dataUrl.length > 380_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.68);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
