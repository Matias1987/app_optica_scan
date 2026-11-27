import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { errorMessage } from '../api/client';
import { getVendedores } from '../services/backend';
import type { Vendedor } from '../types/domain';

export function useVendedores(enabled = true) {
  const [items, setItems] = useState<Vendedor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(useCallback(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getVendedores(controller.signal)
      .then(data => { if (!controller.signal.aborted) setItems(data); })
      .catch((err: unknown) => { if (!controller.signal.aborted) setError(errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt, enabled]));

  return { items, loading, error, refresh: () => setAttempt(value => value + 1) };
}
