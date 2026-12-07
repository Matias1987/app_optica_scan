import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat, type ImageRef } from 'expo-image-manipulator';
import { deletePhoto, type CapturedPhoto } from './photo';

const MAX_FILE_SIZE = 1_000_000;
const MAX_LONG_EDGE = 1600;
const JPEG_MIME_TYPE = 'image/jpeg';
const JPEG_QUALITIES = [0.92, 0.85, 0.78];
const FALLBACK_LONG_EDGES = [1360, 1120, 960];

interface UploadImage extends CapturedPhoto {
  fileSize: number;
  mimeType: string;
}

function fitsUpload({ fileSize, width, height, mimeType }: UploadImage): boolean {
  return fileSize > 0 && fileSize <= MAX_FILE_SIZE &&
    width > 0 && height > 0 && Math.max(width, height) <= MAX_LONG_EDGE &&
    mimeType === JPEG_MIME_TYPE;
}

async function renderImage(source: string | ImageRef, maxEdge: number): Promise<ImageRef> {
  const context = ImageManipulator.manipulate(source, { maxWidth: maxEdge, maxHeight: maxEdge });
  try {
    return await context.renderAsync();
  } finally {
    context.release();
  }
}

async function saveUploadCandidate(image: ImageRef, signal?: AbortSignal): Promise<UploadImage | undefined> {
  for (const quality of JPEG_QUALITIES) {
    signal?.throwIfAborted();
    const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: quality });
    let keep = false;
    try {
      signal?.throwIfAborted();
      const candidate = {
        ...saved,
        fileSize: new File(saved.uri).size,
        mimeType: JPEG_MIME_TYPE,
      };
      if (fitsUpload(candidate)) {
        keep = true;
        return candidate;
      }
    } finally {
      if (!keep) deletePhoto(saved.uri);
    }
  }
}

async function normalizeImage(uri: string, signal?: AbortSignal): Promise<UploadImage> {
  const base = await renderImage(uri, MAX_LONG_EDGE);
  try {
    const initial = await saveUploadCandidate(base, signal);
    if (initial) return initial;

    // Encode each attempt from pixels, avoiding successive JPEG recompressions.
    for (const maxEdge of FALLBACK_LONG_EDGES) {
      if (maxEdge >= Math.max(base.width, base.height)) continue;
      signal?.throwIfAborted();
      const resized = await renderImage(base, maxEdge);
      try {
        const candidate = await saveUploadCandidate(resized, signal);
        if (candidate) return candidate;
      } finally {
        resized.release();
      }
    }
  } finally {
    base.release();
  }
  throw new Error('No se pudo generar una imagen dentro del límite de subida.');
}

/** The caller owns any temporary output whose URI differs from the source. */
export async function compressImageForUpload(image: CapturedPhoto, signal?: AbortSignal): Promise<UploadImage> {
  signal?.throwIfAborted();
  const file = new File(image.uri);
  const original = { ...image, fileSize: file.size, mimeType: file.type };
  if (__DEV__) {
    const { width, height, fileSize, mimeType } = original;
    console.info('[imagen.subida.original]', { width, height, fileSize, mimeType });
  }
  if (original.fileSize <= 0) throw new Error('No se pudo leer el archivo original.');

  const result = fitsUpload(original) ? original : await normalizeImage(image.uri, signal);
  if (__DEV__) {
    const { width, height, fileSize, mimeType } = result;
    console.info('[imagen.subida.final]', {
      width, height, fileSize, mimeType,
      compressionRatio: fileSize / original.fileSize,
    });
  }
  return result;
}
