// Where the content lives. The admin panel writes posts into this repo, and the site
// reads them at runtime, so a new upload shows up without rebuilding the site.
export const REPO = { owner: 'Parasar33', name: 'blog', branch: 'main' };

const RAW = `https://raw.githubusercontent.com/${REPO.owner}/${REPO.name}/${REPO.branch}`;

export const METADATA_URL = `${RAW}/content/metadata.json`;
export const imageUrl = (path) => `${RAW}/${path}`;
export const githubFileUrl = (path) =>
  `https://github.com/${REPO.owner}/${REPO.name}/blob/${REPO.branch}/${path}`;

export const PROFILE = {
  name: 'Rishav Parasar',
  handle: 'rishav',
  repo: 'verses',
  portfolio: 'https://parasar33.github.io/',
  github: 'https://github.com/parasar33',
  linkedin: 'https://www.linkedin.com/in/rishav-parasar/',
};

// Web3Forms keys are public by design (they only allow sending mail to the owner).
// This is the same key the previous blog shipped with.
export const WEB3FORMS_KEY =
  import.meta.env.VITE_WEB3FORMS_KEY || '04967c76-a642-4d04-a468-d31c89fc36c8';
