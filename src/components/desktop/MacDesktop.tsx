import MacOSMenuBar from '../ui/mac-os-menu-bar'
import { DeveloperIdentityWidget } from './DeveloperIdentityWidget'
import { MovableWidget } from './MovableWidget'
import { DesktopBoard } from '../layout/DesktopBoard'
import { useSystemInfo } from '../../hooks/useSystemInfo'
import { Dock } from '../layout/Dock'
import { Calendar, EclipseClock } from './Widgets'
import '../../styles/desktop.css'


export function MacDesktop() {
  const { now,time,period } = useSystemInfo()
  return <section className="mac-desktop" aria-label="Mac desktop">
    <MacOSMenuBar/>
    <div className="workspace">
      <aside className="widgets signature-stack" aria-label="Desktop widgets">
        <MovableWidget id="identity"><DeveloperIdentityWidget/></MovableWidget>
        <MovableWidget id="clock"><EclipseClock now={now} time={time} period={period}/></MovableWidget>
        <MovableWidget id="calendar"><Calendar today={now}/></MovableWidget>
      </aside>
      <DesktopBoard/>
    </div>
    <Dock/>
  </section>
}



