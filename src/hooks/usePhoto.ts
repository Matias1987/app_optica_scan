import { useEffect, useRef, useState } from 'react';
import { deletePhoto, type CapturedPhoto } from '../utils/photo';

export function usePhoto() {
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null);
  const current = useRef<CapturedPhoto | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (current.current) deletePhoto(current.current.uri);
      current.current = null;
    };
  }, []);

  function replacePhoto(next: CapturedPhoto | null) {
    if (!mounted.current) {
      if (next) deletePhoto(next.uri);
      return;
    }
    if (current.current && current.current.uri !== next?.uri) deletePhoto(current.current.uri);
    current.current = next;
    setPhoto(next);
  }

  return { photo, replacePhoto };
}
