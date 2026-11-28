import Link from 'next/link';
import { Download, ArrowUpRight } from 'lucide-react';
import { site } from '@/lib/content';

export const metadata = {
  title: 'About',
  description: 'Kanishk Dubey — Founder of Evrayn, agentic AI developer, designer and research-driven builder at IIT Patna.',
};

export default function About() {
  return <main id="main">
    <header className="section-pad page-intro about-page-intro">
      <div className="eyebrow"><span className="signal-cross">✳</span> THE PERSON BEHIND THE WORK</div>
      <h1>Always curious.<br/><em>Usually building.</em></h1>
      <p>{site.person.bio}</p>
      <a className="pill-button" href={site.person.resume} download>Download my résumé <Download size={17}/></a>
    </header>
    <section className="about-section section-pad">
      <div className="about-layout">
        <h2>Beyond the interface.<br/><em>Driven by curiosity.</em></h2>
        <div>
          <p className="about-lead">I work at the intersection of design, artificial intelligence, research and entrepreneurship. From expressive digital interfaces to intelligent agent-driven systems, I enjoy transforming complex ideas into meaningful experiences.</p>
          <p>As the founder of Evrayn, I explore technology through client solutions, experimental research and product development. My work spans creative frontend engineering, UI/UX design, agentic AI, robotics and connected systems.</p>
          <p>Currently, I am developing Tathya and MAHITI while pursuing research associated with the ARD Propaganda Model and Drishti. At IIT Patna, I also serve as Sub-Coordinator of the Mech-X Robotics Club.</p>
          <p>My journey began with scientific experimentation at Atal Tinkering Lab. Today, that same curiosity continues to shape everything I design, research and build.</p>
          <Link href="/projects" className="text-link">Explore my work <ArrowUpRight size={18}/></Link>
          <a href="https://evrayn.com/" className="text-link" target="_blank" rel="noopener noreferrer">Visit Evrayn <ArrowUpRight size={18}/></a>
        </div>
      </div>
      <div className="education-strip"><span>IIT PATNA</span><div>{site.education.title}<small>{site.education.period}<br/>{site.education.details}</small></div></div>
    </section>
    <section id="experience" className="section-pad">
      <div className="section-heading"><div><div className="eyebrow">THE EXPERIENCE</div><h2>Learning in <em>motion.</em></h2></div></div>
      <div className="experience-list">{site.experience.map(e=><article key={e.title}><span className="experience-period">{e.period}</span><div><h3>{e.title}</h3><p>{e.organization}</p></div><p>{e.body}</p></article>)}</div>
    </section>
    <section className="skills-section section-pad">
      <div className="section-heading"><div><div className="eyebrow">MY WORKING TOOLKIT</div><h2>Across <em>disciplines.</em></h2></div></div>
      <div className="skills-grid">{site.skills.map((s,i)=><article key={s.title}><span className="eyebrow">0{i+1}</span><h3>{s.title}</h3><ul>{s.items.map(t=><li key={t}>{t}</li>)}</ul></article>)}</div>
    </section>
    <section className="section-pad recognition-section">
      <div className="section-heading"><div><h2>Milestones <em>so far.</em></h2><Link className="text-link" href="/achievements">Explore achievements & event stories ↗</Link></div><a href={site.person.linkedin} className="text-link" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={18}/></a></div>
      <div className="recognition-list">{site.recognition.map((r,i)=><article key={r.title}><span className="recognition-index">0{i+1}</span><div><h3>{r.title}</h3><p>{r.body}</p></div><span className="award-result">{r.result}</span><span className="award-date">{r.date}</span></article>)}</div>
    </section>
  </main>;
}
