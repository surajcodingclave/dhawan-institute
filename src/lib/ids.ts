export function nextPrefixedId(prefix: string, existing: string[]): string {
  const nums = existing
    .map((id) => {
      const match = id.match(/(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  const width = existing[0]?.match(/(\d+)$/)?.[1]?.length ?? 3;
  return `${prefix}${String(next).padStart(width, '0')}`;
}

export function nextApplicationNo(existing: string[]): string {
  const year = new Date().getFullYear();
  const nums = existing
    .map((no) => {
      const match = no.match(/\/(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `DPA/${year}/${String(next).padStart(4, '0')}`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function uid(prefix = 'ID'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
