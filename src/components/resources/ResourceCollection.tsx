import { ArrowUpRight } from 'lucide-react'
import data from '../../data/resources.json'
import '../../styles/resources.css'

type Resource = typeof data.resources[number]

function ResourceCard({ resource }: { resource: Resource }) {
  return <a className="resource-card" href={resource.url} target="_blank" rel="noopener noreferrer" aria-label={`${resource.name}. ${resource.description} Opens website in a new tab`}>
    <span className="resource-cover" style={{'--cover-color':resource.coverColor} as React.CSSProperties}>
      <span className="resource-logo-disc"><img src={`/tool-logos/${resource.logo}`} alt={`${resource.name} logo`}/></span>
    </span>
    <span className="resource-title-line"><strong>{resource.name}</strong><ArrowUpRight size={18} aria-hidden="true"/></span>
    <span className="resource-description">{resource.description}</span>
  </a>
}

export function ResourceCollection() {
  return <main className="resources-page"><header className="resources-intro"><p className="resources-eyebrow">THE CURIOSITY LIBRARY</p><h1>RESOURCE COLLECTION — Where Curiosity Takes Me</h1><p>{data.introduction}</p></header>
    <section className="resources-grid" aria-label="Resource collection">{data.resources.map(resource=><ResourceCard key={resource.name} resource={resource}/>)}</section>
  </main>
}
