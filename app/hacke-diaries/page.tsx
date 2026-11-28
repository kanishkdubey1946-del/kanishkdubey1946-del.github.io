import { events } from '@/lib/events';
import { EventArchive } from '@/components/portfolio/event-archive';
export const metadata = { title: 'Hacke Diaries', description: 'Kanishk’s hackathon stories, build weekends, photos and videos.' };
export default function Diaries() {
  return <main id="main" className="section-pad archive-page"><header className="page-intro"><div className="eyebrow">THE HUMAN SIDE OF BUILDING</div><h1>HACKE <em>DIARIES.</em></h1><p>Behind the builds. Between the deadlines. Personal stories and reviewed photographs from the people and places around the work.</p></header><EventArchive events={events.filter(event => event.diaryPublished)} diaries/></main>;
}
