import Link from 'next/link';
import { notFound } from 'next/navigation';
import raw from '@/content/research.json';

export function generateStaticParams() {
  return raw.filter(entry => entry.published).map(entry => ({ slug: entry.slug }));
}

export default async function ResearchDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = raw.find(item => item.slug === slug && item.published);
  if (!entry) notFound();
  return <main id="main" className="section-pad">
    <Link href="/research" className="text-link">← Research</Link>
    <div className="eyebrow">{entry.category} · {entry.status}</div>
    <h1>{entry.title}</h1>
    <p>{entry.publicSummary}</p>
    <h2>My work</h2><p>{entry.personalContribution}</p>
    <div className="portfolio-paths"><Link href={`/projects/${entry.relatedProject}`}><h2>Related project</h2><p>Explore the project case study.</p></Link><Link href={`/achievements/${entry.relatedAchievement}`}><h2>Related milestone</h2><p>Explore the achievement.</p></Link></div>
  </main>;
}
