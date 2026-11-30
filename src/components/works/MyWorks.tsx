import { useMemo, useState, type CSSProperties } from 'react'
import { Activity, BriefcaseBusiness, ChartNoAxesColumn, FileSearch, Link2, ListFilter, MessagesSquare, ParkingMeter, Presentation, Route, SearchCheck, SendHorizontal, ShieldCheck, LayoutTemplate, TextSearch } from 'lucide-react'
import source from '../../data/projects.json'
import '../../styles/works.css'

type Project = typeof source.projects[number]
const filters = ['All Projects','AI & Machine Learning','Full-Stack Development','Cybersecurity','Data Science & Analytics','UI/UX Design','Automation & Developer Tools']
const icons = { 'shield-check': ShieldCheck, 'search-check': SearchCheck, activity: Activity, 'list-filter': ListFilter, 'file-search': FileSearch, 'parking-meter': ParkingMeter, presentation: Presentation, 'send-horizontal': SendHorizontal, 'link-2': Link2, route: Route, 'layout-template': LayoutTemplate, 'chart-no-axes-column': ChartNoAxesColumn, 'text-search': TextSearch, 'briefcase-business': BriefcaseBusiness, 'messages-square': MessagesSquare }
const patterns: Record<string,string> = {
  'Fine Grid':'linear-gradient(#ffffff12 1px,transparent 1px),linear-gradient(90deg,#ffffff12 1px,transparent 1px)',
  'Fine Grid — subtle, low-contrast, and stationary':'linear-gradient(#ffffff10 1px,transparent 1px),linear-gradient(90deg,#ffffff10 1px,transparent 1px)',
  'Concentric Rings':'repeating-radial-gradient(circle at center,transparent 0 19px,#ffffff18 20px 21px)',
  'Micro Dots':'radial-gradient(#ffffff27 .8px,transparent .9px)',
  'Micro Dots — subtle, low-contrast, and stationary':'radial-gradient(#ffffff20 .8px,transparent .9px)',
  'Diagonal Stripes':'repeating-linear-gradient(135deg,#ffffff12 0 1px,transparent 1px 11px)',
  'Fine Ruled Lines':'repeating-linear-gradient(0deg,#ffffff18 0 1px,transparent 1px 16px)',
  'Subtle diagonal stripes, low-contrast and stationary':'repeating-linear-gradient(135deg,#ffffff10 0 1px,transparent 1px 12px)',
  'Offset Grid':'linear-gradient(#ffffff18 1px,transparent 1px),linear-gradient(90deg,#ffffff18 1px,transparent 1px)'
}
function Symbol({name}:{name:string}) {
  const Icon=icons[name as keyof typeof icons]
  return Icon?<Icon strokeWidth={1.35}/>:<span>{name}</span>
}
function ProjectCard({project}:{project:Project}) {
  return <a className="project-card" href={project.repository} target="_blank" rel="noopener noreferrer" aria-label={`${project.name}, ${project.filterCategory}. Opens GitHub repository in a new tab`}>
    <div className="project-art" style={{'--art-bg':project.background,'--art-fg':project.symbolColor,'--art-pattern':patterns[project.pattern]??'none','--art-ratio':project.aspectRatio} as CSSProperties}>
      <div className="project-symbol"><Symbol name={project.symbol}/></div>
    </div>
    <div className="project-copy"><div className="project-meta"><span>{project.filterCategory}</span>{project.timeline!=='Not verified'&&<time>{project.timeline}</time>}</div>
      <h2>{project.name}</h2><p>{project.description}</p><div className="project-tech">{project.technologies}</div>
    </div>
  </a>
}
export function MyWorks() {
  const [filter,setFilter]=useState(filters[0])
  const projects=useMemo(()=>source.projects.filter(p=>filter==='All Projects'||p.filterCategory===filter),[filter])
  const desktopColumns=useMemo(()=>Array.from({length:4},(_,i)=>projects.filter((_,index)=>index%4===i)),[projects])
  const mobileColumns=useMemo(()=>Array.from({length:2},(_,i)=>projects.filter((_,index)=>index%2===i)),[projects])
  return <main className="works-page"><header className="works-intro"><p className="works-eyebrow">SELECTED PROJECTS</p><h1>{'MY WORKS — Where Ideas Meet Reality'}</h1><p>{source.introduction}</p></header>
    <nav className="works-filters" aria-label="Project categories">{filters.map(item=><button key={item} aria-pressed={filter===item} onClick={()=>setFilter(item)}>{item}</button>)}</nav>
    <div className="works-masonry" aria-live="polite"><div className="works-desktop-columns">{desktopColumns.map((column,index)=><div className="works-column" key={`desktop-${filter}-${index}`}>{column.map(project=><ProjectCard key={project.id} project={project}/>)}</div>)}</div><div className="works-mobile-columns">{mobileColumns.map((column,index)=><div className="works-column" key={`mobile-${filter}-${index}`}>{column.map(project=><ProjectCard key={project.id} project={project}/>)}</div>)}</div></div>
  </main>
}
