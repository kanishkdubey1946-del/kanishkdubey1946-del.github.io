import Link from 'next/link';
import { notFound } from 'next/navigation';
import { events, getEvent } from '@/lib/events';
import { getProject } from '@/lib/content';
import { EventGallery } from '@/components/portfolio/event-gallery';

type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const event=getEvent((await params).slug);return {title:event?.diaryPublished?`${event.title} | HACKE DIARIES`:'Album not found',description:event?.diaryPublished?event.summary:undefined};}
export default async function AlbumPage({params}:Props){
 const event=getEvent((await params).slug);
 if(!event?.diaryPublished)notFound();
 const diaryEvents=events.filter(item=>item.diaryPublished),index=diaryEvents.findIndex(item=>item.slug===event.slug);
 const project=getProject(event.projectSlug);
 return <main id="main"><header className="section-pad page-intro event-intro"><Link className="text-link" href="/hacke-diaries">← HACKE DIARIES</Link><div className="project-meta"><span>{event.date}</span><span>{event.location||event.organizer}</span></div><span className="event-result">{event.result}</span><h1>{event.title}</h1><p>{event.summary}</p></header><section className="section-pad event-detail"><div><div className="eyebrow">FIELD NOTES</div><h2>What <em>happened.</em></h2></div><div><p className="event-story">{event.story}</p>{event.reflection&&<p className="event-story">{event.reflection}</p>}<div className="case-actions">{project&&<Link className="pill-button" href={`/projects/${project.slug}`}>Explore {project.title} ↗</Link>}<Link className="text-link" href={`/achievements/${event.slug}`}>View recognition ↗</Link></div></div></section><section className="section-pad"><div className="section-heading"><h2>{event.media.length?'The camera roll.':'Photographs to follow.'}</h2></div><EventGallery media={event.media.filter(item=>item.published!==false).sort((a,b)=>(a.order||0)-(b.order||0))} title={event.title}/></section><nav className="section-pad" aria-label="Other diary stories">{diaryEvents[index-1]&&<Link className="text-link" href={`/hacke-diaries/${diaryEvents[index-1].slug}`}>← {diaryEvents[index-1].title}</Link>}{diaryEvents[index+1]&&<Link className="text-link" href={`/hacke-diaries/${diaryEvents[index+1].slug}`}>{diaryEvents[index+1].title} →</Link>}</nav></main>;
}
