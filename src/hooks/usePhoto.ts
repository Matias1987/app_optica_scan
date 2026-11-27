import { useEffect, useRef, useState } from 'react';
import { deletePhoto } from '../utils/photo';

export function usePhoto() {
  const [uri, setUri] = useState<string | null>(null);
  const current = useRef<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (current.current) deletePhoto(current.current);
      current.current = null;
    };
  }, []);

  function replacePhoto(next: string | null) {
    if (!mounted.current) {
      if (next) deletePhoto(next);
      return;
    }
    if (current.current && current.current !== next) deletePhoto(current.current);
    current.current = next;
    setUri(next);
  }

  return { uri, replacePhoto };
}
