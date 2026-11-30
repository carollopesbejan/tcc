/**
 * Converte "AAAA-MM-DD" em uma data no fuso LOCAL.
 * (`new Date("2026-12-05")` interpreta como meia-noite UTC, o que no Brasil
 * vira o dia anterior às 21h.)
 */
export function parseLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

/** Formata uma data local como "AAAA-MM-DD" (sem passar por UTC). */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Dias até vencer: 0 = vence hoje, negativo = vencido. */
export function getDaysUntilExpiry(dateString: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = parseLocalDate(dateString);
  return Math.round((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function addDays(base: Date, days: number): Date {
  const result = new Date(base);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() + days);
  return result;
}
