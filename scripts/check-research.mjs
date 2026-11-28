import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const research = JSON.parse(await readFile(new URL('content/research.json', root), 'utf8'));
const site = JSON.parse(await readFile(new URL('content/site.json', root), 'utf8'));
const manifest = JSON.parse(await readFile(new URL('.pages-manifest.json', root), 'utf8'));
const slugs = new Set();

for (const entry of research) {
  assert.match(entry.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert(!slugs.has(entry.slug), `Duplicate research slug: ${entry.slug}`);
  slugs.add(entry.slug);
  assert(entry.title && entry.category && entry.status && entry.publicSummary && entry.personalContribution);
  assert(site.projects.some(project => project.slug === entry.relatedProject), `Unknown project: ${entry.relatedProject}`);
  assert(site.events.some(event => event.slug === entry.relatedAchievement), `Unknown achievement: ${entry.relatedAchievement}`);
  assert.equal(manifest.includes(`research/${entry.slug}/index.html`), entry.published, `Research route: ${entry.slug}`);
  if (!entry.manuscriptVerified) {
    assert(!entry.approvedDocumentUrl && !entry.publicationUrl && !entry.doi && !entry.abstract && !entry.authors.length, `Unverified paper details: ${entry.slug}`);
  }
  if (entry.published) {
    const html = await readFile(new URL(`research/${entry.slug}/index.html`, root), 'utf8');
    assert(html.includes(entry.title) && html.includes(entry.status), `Research detail: ${entry.slug}`);
    assert(!html.includes('Read paper') && !html.includes('Download paper'), `Unverified paper link: ${entry.slug}`);
  }
}
assert(manifest.includes('research/index.html'));
console.log(`PASS: ${research.length} research overviews; verified route and manuscript boundaries.`);
