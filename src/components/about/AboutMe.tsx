import { useRef } from 'react'
import { useInView } from 'motion/react'
import { Mail,Phone,FileText,MapPin } from 'lucide-react'
import data from '../../data/about.json'
import portrait from '../../data/blazer.webp'
import { profile } from '../../data/profile'
import { openResume, resumeUrl } from '../../utils/resume'
import '../../styles/about.css'

const brands = {
  GitHub:'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.8 1.1.8 2.2v3.4c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z',
  GitLab:'m12 22-10-7.3a2.5 2.5 0 0 1-.9-2.8L4.3 2c.2-.6.9-.6 1.1 0l2.1 6.6h9L18.6 2c.2-.6.9-.6 1.1 0l3.2 9.9a2.5 2.5 0 0 1-.9 2.8Z',
  LinkedIn:'M2 2h20v20H2z M5 9v10h3V9zm1.5-4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z M10 9v10h3v-5.4c0-2.5 3.6-2.8 3.6 0V19h3v-6c0-4.7-4.9-5.2-6.6-2.8V9z',
  'Stack Overflow':'M3 16h2v5h14v-5h2v7H3zm4 1h10v2H7zm.4-4 10 2-.4 2-10-2zm1.5-4 9 4-.8 1.8-9-4zm2.5-4 8 6-1.2 1.6-8-6zm4-4 6 8-1.6 1.2-6-8z',
}
const links = [...profile.social.map(({name,url})=>[name,url] as const),['Email',`mailto:${profile.email}`] as const,['Phone',`tel:${profile.phone}`] as const,['Resume',resumeUrl] as const]

export function ProfileBanner(){
  return <div className="profile-banner">
    <span className="signature-kicker">INDEPENDENT SOFTWARE DEVELOPER</span>
    <div className="signature-headline">
      <svg viewBox="0 0 1000 180" role="img" aria-label="HARIPRASATH">
        <text x="0" y="160" textLength="1000" lengthAdjust="spacingAndGlyphs">
          {Array.from('HARIPRASATH',(letter,index)=><tspan key={index} style={{animationDelay:index*24+'ms'}}>{letter}</tspan>)}
        </text>
      </svg>
      <span className="signature-stamp">BUILD DIFFERENT.</span>
    </div>
    <div className="signature-tagline">Design.Develop.Maintainence</div>
  </div>
}

function PersonalManifesto(){
  const paper=useRef<HTMLDivElement>(null)
  const revealed=useInView(paper,{once:true,amount:'some'})
  return <section className="personal-manifesto" aria-label="Personal manifesto">
    <span className="manifesto-index">01 — PERSONAL MANIFESTO</span>
    <h2>MORE THAN<br/>JUST CODE.</h2>
    <div ref={paper} className="manifesto-paper" data-revealed={revealed}>
      <h3>THE PERSON BEHIND THE SCREEN</h3>
      <p>{data.intro.split('**').map((part,i)=>i%2?<strong key={i}>{part}</strong>:part)}</p>
      <span className="manifesto-stamp">ALWAYS EVOLVING.</span>
    </div>
  </section>
}

export function AboutMe(){
  return <article className="about-profile">
    <ProfileBanner/>
    <div className="profile-inset"><header className="profile-id">
      <img src={portrait} width="112" height="112" alt="Hariprasath LV wearing a blazer"/>
      <div><h1>{profile.name}</h1><b>{profile.role}</b><div className="location"><MapPin size={14}/>{profile.location}</div>
        <nav aria-label="Profile links">{links.map(([name,href])=><a key={name} href={href} aria-label={name} title={name}
          onClick={name==='Resume'?e=>{e.preventDefault();openResume()}:undefined}
          target={name==='Email'||name==='Phone'?undefined:'_blank'} rel="noopener noreferrer">
          {name==='Email'?<Mail/>:name==='Phone'?<Phone/>:name==='Resume'?<FileText/>:<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={brands[name]}/></svg>}
        </a>)}</nav></div>
    </header>
    <PersonalManifesto/>
    <section><h2>Q&amp;A — Beyond the Code</h2>{data.questions.map(([q,a])=><div className="qa-entry" key={q}><h3>{q}</h3><p>{a}</p></div>)}</section>
    </div></article>
}
