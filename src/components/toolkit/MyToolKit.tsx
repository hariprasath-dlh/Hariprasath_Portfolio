import { ArrowUpRight } from 'lucide-react'
import data from '../../data/toolkit.json'
import '../../styles/toolkit.css'

type Tool = typeof data.tools[number]

function ToolRow({ tool }: { tool: Tool }) {
  return <a className="tool-row" href={tool.url} target="_blank" rel="noopener noreferrer" aria-label={`${tool.name}. ${tool.description} Opens website in a new tab`}>
    <span className="tool-identity"><span className="tool-logos">{tool.logos.map((logo,index)=><img key={logo} src={`/tool-logos/${logo}`} alt={index===0?`${tool.name} logo`:''} />)}</span><strong>{tool.name}</strong></span>
    <span className="tool-description">{tool.description}</span>
    <ArrowUpRight className="tool-external" size={18} aria-hidden="true"/>
  </a>
}

export function MyToolKit() {
  return <main className="toolkit-page"><header className="toolkit-intro"><p className="toolkit-eyebrow">THE DEVELOPER'S TOOLBOX</p><h1>MY TOOLKIT — Tools I've Worked With</h1><p>{data.introduction}</p></header>
    <section className="toolkit-list" aria-label="Tools I've worked with">{data.tools.map(tool=><ToolRow key={tool.name} tool={tool}/>)}</section>
  </main>
}
