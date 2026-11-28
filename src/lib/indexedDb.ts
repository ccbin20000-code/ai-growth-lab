const DB_NAME = 'ai-growth-lab-media';
const DB_VERSION = 1;
const STORE_NAME = 'attachments';

export interface StoredAttachmentBlob {
  id: string;
  dataUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_RAW_SIZE_BYTES = 10 * 1024 * 1024; // 10MB raw limit

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('이 브라우저는 IndexedDB 사진 저장을 지원하지 않습니다.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('사진 저장소를 열 수 없습니다.'));
  });
}

/**
 * Compresses an uploaded image using HTML5 Canvas.
 * Re-encoding through Canvas automatically strips EXIF GPS/location metadata for child safety.
 */
export async function compressAndStripImage(file: File): Promise<{
  dataUrl: string;
  sizeBytes: number;
  mimeType: string;
}> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('JPG, PNG, WEBP 형식의 이미지 파일만 첨부할 수 있습니다.');
  }
  if (file.size > MAX_RAW_SIZE_BYTES) {
    throw new Error('이미지 파일 크기는 10MB 이하만 첨부할 수 있습니다.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('이미지 파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('이미지 형식을 확인할 수 없습니다.'));
    el.src = rawDataUrl;
  });

  const maxDim = 1080;
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    const scale = Math.min(maxDim / width, maxDim / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('이미지 압축 컨텍스트를 초기화할 수 없습니다.');
  ctx.drawImage(img, 0, 0, width, height);

  const mimeType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, 0.78);
  const sizeBytes = Math.round((dataUrl.length * 3) / 4);
  return { dataUrl, sizeBytes, mimeType };
}

export async function saveAttachmentToIdb(item: StoredAttachmentBlob): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAttachmentFromIdb(id: string): Promise<StoredAttachmentBlob | null> {
  try {
    const db = await openDb();
    return await new Promise<StoredAttachmentBlob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as StoredAttachmentBlob) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function getAttachmentsByIds(ids: string[]): Promise<StoredAttachmentBlob[]> {
  if (!ids.length) return [];
  const results = await Promise.all(ids.map((id) => getAttachmentFromIdb(id)));
  return results.filter((r): r is StoredAttachmentBlob => r !== null);
}

export async function deleteAttachmentFromIdb(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cleanup error
  }
}

export async function clearAllAttachmentsFromIdb(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cleanup error
  }
}
