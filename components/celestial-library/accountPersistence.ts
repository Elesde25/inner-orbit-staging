import { defaults, type LibrarySnapshot } from './data/persistence';
export const emptySnapshot = (): LibrarySnapshot => ({ version: 2, library: structuredClone(defaults), highlights: [], ledger: [] });
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

interface KeyedRecord { id?: string; bookId?: string; [key: string]: unknown; }

/** Three-way, record-granular reconciliation. Absence is a deletion, not an invitation to resurrect it. */
export function mergeSnapshots(base: LibrarySnapshot, local: LibrarySnapshot, remote: LibrarySnapshot): LibrarySnapshot {
  const merge = (b: unknown, l: unknown, r: unknown, path: string): unknown => {
    if (equal(l, b)) return r;
    if (equal(r, b) || equal(l, r)) return l;
    const keyed = ['highlights', 'ledger', 'bookmarks', 'recent'].includes(path.split('.').pop()!);
    if (keyed && Array.isArray(b) && Array.isArray(l) && Array.isArray(r)) {
      const key = (v: KeyedRecord) => v.id || v.bookId;
      const map = (a: KeyedRecord[]) => Object.fromEntries(a.map(v => [key(v), v]));
      return Object.values(merge(map(b), map(l), map(r), path + '.records') as Record<string, unknown>);
    }
    if (b && l && r && !Array.isArray(b) && typeof b === 'object' && typeof l === 'object' && typeof r === 'object') {
      const out: Record<string, unknown> = {};
      for (const k of new Set([...Object.keys(b as object), ...Object.keys(l as object), ...Object.keys(r as object)])) {
        const v = merge((b as Record<string, unknown>)[k], (l as Record<string, unknown>)[k], (r as Record<string, unknown>)[k], path + '.' + k);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }
    throw Error('Conflicting edits to ' + path + '. Export your local copy before loading the account version.');
  };
  return merge(base, local, remote, 'snapshot') as LibrarySnapshot;
}

interface LibraryRequestResponse<T = unknown> { res: Response; data: T; }
export async function libraryRequest<T = unknown>(method = 'GET', body?: unknown): Promise<LibraryRequestResponse<T>> {
  const res = await fetch('/api/library', { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await res.json() as T;
  return { res, data };
}