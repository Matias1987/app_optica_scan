import { requireNativeModule } from 'expo';
import { extractDni } from '../utils/dni';

interface DniOcrModule {
  recognize(uri: string): Promise<string>;
}

const ocr = requireNativeModule<DniOcrModule>('DniOcr');

export async function recognizeDni(uri: string) {
  return extractDni(await ocr.recognize(uri));
}
