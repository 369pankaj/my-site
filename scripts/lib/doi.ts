export function normalizeDoi(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let cleaned = raw.trim().toLowerCase();
  cleaned = cleaned.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
  cleaned = cleaned.replace(/^doi:\s*/i, '');
  cleaned = cleaned.trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function deduplicateByDoi<T extends { doi?: string | null }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const norm = normalizeDoi(item.doi);
    if (!norm) {
      out.push(item);
      continue;
    }
    if (!seen.has(norm)) {
      seen.add(norm);
      out.push(item);
    }
  }
  return out;
}
