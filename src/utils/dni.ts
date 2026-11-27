import type { DniData } from '../types/domain';

const labels: [keyof DniData, RegExp][] = [
  ['numeroDocumento', /^(?:documento|dni|n[úu]mero de documento)\b/i],
  ['apellido', /^apellidos?\b/i],
  ['nombre', /^nombres?\b/i],
  ['sexo', /^sexo\b/i],
  ['fechaNacimiento', /^fecha de nacimiento\b/i],
  ['fechaEmision', /^fecha de emisi[óo]n\b/i],
];

export function extractDni(text: string): Partial<DniData> {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const result: Partial<DniData> = {};
  lines.forEach((line, index) => {
    for (const [key, label] of labels) {
      if (!label.test(line)) continue;
      const inline = line.replace(label, '').replace(/^\s*(?:\/\s*(?:date of (?:birth|issue)|surname[s]?|given name[s]?|name[s]?|sex|document(?: number)?))?\s*[:/-]?\s*/i, '');
      const next = lines[index + 1] ?? '';
      const candidate = inline || (labels.some(([, pattern]) => pattern.test(next)) ? '' : next);
      if (!candidate) break;
      if (key === 'numeroDocumento') {
        const number = candidate.replace(/\D/g, '');
        if (/^\d{7,8}$/.test(number)) result[key] = number;
      } else {
        result[key] = candidate;
      }
      break;
    }
  });
  if (!result.numeroDocumento) {
    const match = lines.find(line => /^(?:\d{1,2}\.\d{3}\.\d{3}|\d{7,8})$/.test(line));
    if (match) result.numeroDocumento = match.replace(/\D/g, '');
  }
  return result;
}
