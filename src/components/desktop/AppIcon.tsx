import { getAppPresentation, type Application } from '../../data/registry'
import gearsIcon from '../../assets/icons/gears.svg'

const artwork = import.meta.glob<string>('../../assets/icons/*.svg', {
  eager: true, query: '?url', import: 'default',
})

export function AppIcon({ id, handheld = false }: { id: Application; handheld?: boolean }) {
  const { icon } = getAppPresentation(id, handheld)
  const src = icon === 'gears' ? gearsIcon : artwork[`../../assets/icons/${icon}.svg`]
  return <span className="app-art"><img draggable={false} alt="" src={src} /></span>
}
