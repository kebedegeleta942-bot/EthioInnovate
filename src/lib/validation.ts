const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

export function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

export function isValidEntityId(id: string): boolean {
  return id.length > 0 && id.length <= 128 && ID_PATTERN.test(id);
}

export function clampString(value: string | undefined, maxLength: number): string {
  return (value ?? '').trim().slice(0, maxLength);
}

export function clampInt(value: number, min: number, max: number): number {
  const rounded = Math.round(Number.isFinite(value) ? value : min);
  return Math.max(min, Math.min(max, rounded));
}

export function sanitizeSkills(skills: string[]): string[] {
  return skills
    .map((s) => s.trim().slice(0, 60))
    .filter((s) => s.length > 0)
    .slice(0, 10);
}

export function formatShortDate(input: unknown): string {
  if (!input) return 'Recently updated';
  if (typeof input === 'string') return input;
  if (typeof input === 'object' && input !== null && 'toDate' in input) {
    const d = (input as { toDate: () => Date }).toDate();
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return '2026';
}
