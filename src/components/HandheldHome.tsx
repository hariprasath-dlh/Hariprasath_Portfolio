import {Notifications} from './MobileNavigation'
import { ControlCenter } from './ControlCenter'
import { Wifi } from 'lucide-react'
import { useSystemInfo } from '../hooks/useSystemInfo'
import { Dock } from './layout/Dock'
import { Pages } from './layout/Pages'
import { LayoutTools } from './layout/LayoutShell'
import '../styles/handheld.css'

const shortDate = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

function StatusBar({ tablet }: { tablet: boolean }) {
  const { now, time, period, battery } = useSystemInfo()
  return <header className="handheld-status">
    <Notifications><time dateTime={now.toISOString()}>{time} {period}{tablet && <span>{shortDate.format(now)}</span>}</time></Notifications>
    {!tablet && <span className="home-island" aria-hidden="true" />}
    <ControlCenter className="radios">
      {!tablet && <svg width="17" height="13" viewBox="0 0 17 13" fill="currentColor" aria-hidden="true">
        {[4,6,9,12].map((h,i) => <rect key={h} x={i*4.3} y={13-h} width="3" height={h} rx=".8"/>)}
      </svg>}
      <Wifi size={16} strokeWidth={2.6} aria-hidden="true"/>
      <span className="menu-battery" role="img" aria-label={battery === null ? 'Battery level unavailable' : `Battery ${battery}%`}>
        {battery !== null && <span>{battery}%</span>}<i>{battery !== null && <b style={{width: battery+'%'}}/>}</i>
      </span>
    </ControlCenter>
  </header>
}

export function HandheldHome({ device }: { device: 'mobile' | 'tablet' }) {
  const tablet = device === 'tablet'
  return <section className="handheld-home" aria-label={tablet ? 'iPad home screen' : 'iPhone home screen'}>
    <StatusBar tablet={tablet}/>
    <Pages/>
    <LayoutTools/>
    <Dock/>

  </section>
}


