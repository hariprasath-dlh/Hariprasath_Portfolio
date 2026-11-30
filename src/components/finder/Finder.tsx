import { ArrowUpRight } from 'lucide-react'
import { applicationIds, getAppPresentation, type Application } from '../../data/registry'
import { AppIcon } from '../desktop/AppIcon'
import { useHome } from '../layout/HomeContext'
import '../../styles/finder.css'

export function Finder() {
  const { device, activate } = useHome()
  const handheld = device !== 'desktop'
  const apps = applicationIds.filter(id => id !== 'finder')

  return <main className="finder-page">
    <header className="finder-heading"><div><p>FINDER</p><h1>Applications</h1></div><span>{apps.length} apps</span></header>
    <section className="finder-app-grid" aria-label="Applications">
      {apps.map((id: Application) => {
        const item = getAppPresentation(id, handheld)
        return <button key={id} className="finder-app-item" onClick={() => activate(id)} aria-label={`Open ${item.name}`}>
          <AppIcon id={id} handheld={handheld}/><span>{item.name}</span><ArrowUpRight size={14} aria-hidden="true"/>
        </button>
      })}
    </section>
  </main>
}
