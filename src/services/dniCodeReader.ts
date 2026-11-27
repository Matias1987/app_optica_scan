import type { ComponentType } from 'react';

export interface DniCode {
  type: 'qr' | 'pdf-417';
  value: string;
}

export interface DniCodeReaderProps {
  onCodes: (codes: readonly DniCode[]) => void;
  onCancel: () => void;
}

export type DniCodeReader = ComponentType<DniCodeReaderProps>;
