import Link from 'next/link';
import raw from '@/content/research.json';

export const metadata = {
  title: 'Research | Kanishk Dubey',
  description: 'Public research overviews for the ARD Propaganda Model and Drishti examination evaluation work.',
};

export default function ResearchPage() {
  const entries = raw.filter(entry => entry.published);
  return <main id="main" className="section-pad">
    <header className="section-heading"><div><div className="eyebrow">RESEARCH & SCHOLARLY WORK</div><h1>Beyond building. <em>Investigating.</em></h1></div><p>Public research context and manuscript work, with unverified paper details left unlisted.</p></header>
    <div className="portfolio-paths">{entries.map(entry => <Link href={`/research/${entry.slug}`} key={entry.slug}>
      <span className="eyebrow">{entry.category} · {entry.status}</span><h2>{entry.title}</h2><p>{entry.publicSummary}</p>
    </Link>)}</div>
  </main>;
}
