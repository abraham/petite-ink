type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

const GITHUB_ARCHIVE = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/archive\/([0-9a-f]{7,40})\.tar\.gz$/i;

async function getJson(fetchFn: Fetch, url: string): Promise<unknown> {
  const response = await fetchFn(url, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`${url} responded ${response.status}`);
  }
  return response.json();
}

/**
 * Looks up when the installed version was published: the npm registry for registry installs,
 * or the commit date for GitHub archive tarballs (`resolved` from package-lock.json).
 * Returns YYYY-MM-DD.
 */
export async function fetchReleaseDate(
  packageName: string,
  version: string,
  resolved: string | undefined,
  fetchFn: Fetch = fetch,
): Promise<string> {
  const archive = resolved ? GITHUB_ARCHIVE.exec(resolved) : null;
  let date: unknown;
  if (archive) {
    const [, owner, repo, sha] = archive;
    const commit = (await getJson(fetchFn, `https://api.github.com/repos/${owner}/${repo}/commits/${sha}`)) as {
      commit?: { committer?: { date?: unknown } };
    };
    date = commit.commit?.committer?.date;
  } else {
    const packument = (await getJson(fetchFn, `https://registry.npmjs.org/${packageName.replace('/', '%2F')}`)) as {
      time?: Record<string, unknown>;
    };
    date = packument.time?.[version];
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(date)) {
    throw new Error(`No release date found for ${packageName}@${version}`);
  }
  return date.slice(0, 10);
}
