import { File } from 'expo-file-system';

export interface CapturedPhoto {
  uri: string;
  width: number;
  height: number;
}

export function deletePhoto(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The temporary file may already have been evicted by Android.
  }
}
