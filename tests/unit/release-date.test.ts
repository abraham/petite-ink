import { describe, expect, it } from 'vitest';
import { fetchReleaseDate } from '../../scripts/lib/release-date.ts';

function fakeFetch(responses: Record<string, unknown>): (url: string) => Promise<Response> {
  return async (url) => (url in responses ? Response.json(responses[url]) : new Response('Not found', { status: 404 }));
}

describe('fetchReleaseDate', () => {
  it('reads the installed version from the npm registry, encoding scoped names', async () => {
    const fetchFn = fakeFetch({
      'https://registry.npmjs.org/@picocss%2Fpico': {
        time: { '2.1.0': '2025-01-01T00:00:00.000Z', '2.1.1': '2025-03-15T06:47:19.156Z' },
      },
    });
    await expect(fetchReleaseDate('@picocss/pico', '2.1.1', undefined, fetchFn)).resolves.toBe('2025-03-15');
  });

  it('uses the commit date for GitHub archive installs', async () => {
    const fetchFn = fakeFetch({
      'https://api.github.com/repos/Kimeiga/bahunya/commits/4c92348': {
        commit: { committer: { date: '2026-10-02T12:00:00Z' } },
      },
    });
    const resolved = 'https://github.com/Kimeiga/bahunya/archive/4c92348.tar.gz';
    await expect(fetchReleaseDate('bahunya', '2.0.0', resolved, fetchFn)).resolves.toBe('2026-10-02');
  });

  it('rejects when the version or package is unknown', async () => {
    const fetchFn = fakeFetch({ 'https://registry.npmjs.org/water.css': { time: {} } });
    await expect(fetchReleaseDate('water.css', '9.9.9', undefined, fetchFn)).rejects.toThrow(/No release date/);
    await expect(fetchReleaseDate('missing-pkg', '1.0.0', undefined, fetchFn)).rejects.toThrow(/404/);
  });
});
