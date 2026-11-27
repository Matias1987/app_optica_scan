import { useRef, useState } from 'react';
import type { DniCode } from '../services/dniCodeReader';
import type { DniData } from '../types/domain';
import { decodeDniCode } from '../useCases/decodeDniCode';

export function useDniScan(onDetected: (data: DniData) => void) {
  const [scanning, setScanning] = useState(true);
  const active = useRef(true);
  const [error, setError] = useState('');

  function start() {
    active.current = true;
    setError('');
    setScanning(true);
  }

  function stop() {
    active.current = false;
    setScanning(false);
  }

  function readCodes(codes: readonly DniCode[]) {
    if (!active.current) return;
    const data = decodeDniCode(codes);
    if (!data) {
      setError('El código no contiene datos de DNI que se puedan leer. Probá con otro código del documento.');
      return;
    }
    stop();
    onDetected(data);
  }

  return { scanning, error, start, stop, readCodes };
}
