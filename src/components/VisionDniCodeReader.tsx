import { Text } from 'react-native-paper';
import { useCodeScanner } from 'react-native-vision-camera';
import type { DniCode, DniCodeReader } from '../services/dniCodeReader';
import { CameraCapture } from './CameraCapture';

export const VisionDniCodeReader: DniCodeReader = ({ onCodes, onCancel }) => {
  const scanner = useCodeScanner({
    codeTypes: ['qr', 'pdf-417'],
    onCodeScanned: codes => {
      const supported: DniCode[] = [];
      for (const { type, value } of codes) {
        if (value && (type === 'qr' || type === 'pdf-417')) supported.push({ type, value });
      }
      if (supported.length) onCodes(supported);
    },
  });

  return (
    <>
      <Text>Apuntá al QR o al código PDF417 de tu DNI.</Text>
      <CameraCapture scanner={scanner} onCancel={onCancel} />
    </>
  );
};
