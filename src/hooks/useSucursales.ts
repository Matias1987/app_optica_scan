import { useEffect, useState } from 'react';
import { errorMessage } from '../api/client';
import { getSucursales } from '../services/backend';
import type { Sucursal } from '../types/domain';

export function useSucursales() {
  const [items, setItems] = useState<Sucursal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getSucursales(controller.signal)
      .then(data => { if (!controller.signal.aborted) setItems(data); })
      .catch((failure: unknown) => { if (!controller.signal.aborted) setError(errorMessage(failure)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  return { items, loading, error, refresh: () => setAttempt(value => value + 1) };
}
