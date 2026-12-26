import { REPO } from '../../data/source.js';

export const API = 'https://api.github.com';
export const RAW = 'application/vnd.github.raw+json';
export const REPO_PATH = `/repos/${REPO.owner}/${REPO.name}`;

export class GitHubError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// A tiny authenticated fetch for the GitHub REST API. The token lives only in this closure
// and in the Authorization header of requests to api.github.com — never logged, never sent elsewhere.
export function createClient(token) {
  return async function gh(path, { method = 'GET', body, accept, signal } = {}) {
    const res = await fetch(`${API}${path}`, {
      method,
      signal,
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: accept || 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      let message = res.statusText;
      try {
        message = (await res.json()).message || message;
      } catch {
        /* non-JSON error body */
      }
      throw new GitHubError(res.status, message);
    }
    if (accept === RAW) return res.text();
    if (res.status === 204) return null;
    const data = await res.json();
    // classic tokens report their scopes; fine-grained ones don't send this header
    Object.defineProperty(data, '__scopes', { value: res.headers.get('x-oauth-scopes'), enumerable: false });
    return data;
  };
}

// Who is this, and may they push to the blog repo? Anything less than push is refused.
export async function verifyToken(token) {
  const gh = createClient(token.trim());
  let user;
  try {
    user = await gh('/user');
  } catch (e) {
    if (e.status === 401)
      throw new Error('Password ok, but GitHub rejected the GH_TOKEN in this build (expired or revoked). Update the secret and redeploy.');
    throw new Error(`Could not reach GitHub (${e.message}).`);
  }
  let repo;
  try {
    repo = await gh(REPO_PATH);
  } catch (e) {
    if (e.status === 404 || e.status === 403)
      throw new Error(`The GH_TOKEN in this build can't see ${REPO.owner}/${REPO.name}. Give it access to that repository.`);
    throw e;
  }
  if (!repo.permissions?.push) {
    throw new Error('The GH_TOKEN in this build can read the repo but not write to it. It needs Contents: Read and write.');
  }
  const scopes = user.__scopes;
  const classic = !token.startsWith('github_pat_');
  return {
    login: user.login,
    name: user.name || user.login,
    avatar: user.avatar_url,
    branch: repo.default_branch || REPO.branch,
    // A classic token with `repo` scope can write to every repository you own.
    warning: classic
      ? `GH_TOKEN is a classic token${scopes ? ` (scopes: ${scopes})` : ''}. It can reach far more than this blog — a fine-grained token limited to ${REPO.name} is safer.`
      : null,
  };
}
