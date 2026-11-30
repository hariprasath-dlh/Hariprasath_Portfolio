import { Wifi, ToggleLeft, ToggleRight } from 'lucide-react'
import { MacMenus } from '../desktop/MacMenus'
import { LayoutTools } from '../layout/LayoutShell'
import { ControlCenter } from '../ControlCenter'
import { useSystemInfo } from '../../hooks/useSystemInfo'

const shortDate = new Intl.DateTimeFormat('en-US', {weekday:'short', month:'short', day:'numeric'})

export default function MacOSMenuBar() {
  const { now, time, period, battery } = useSystemInfo()
  return <header className="mac-menu glass">
    <MacMenus/>
    <div className="menu-status">
      <LayoutTools/>
      <Wifi size={16} role="img" aria-label="Wi-Fi"/>
      <span className="menu-battery" role="img" aria-label={battery === null ? 'Battery level unavailable' : 'Battery '+battery+'%'}>
        {battery !== null && <span>{battery}%</span>}
        <i>{battery !== null && <b style={{width:battery+'%'}}/>}</i>
      </span>
      <ControlCenter desktop className="control-center"><ToggleRight/><ToggleLeft/></ControlCenter>
      <button aria-label="Notifications" popoverTarget="desktop-notifications">
        <time dateTime={now.toISOString()}>{shortDate.format(now)}　{time} {period}</time>
      </button>
      <aside id="desktop-notifications" popover="auto" aria-label="Notifications">
        <strong>Notifications</strong><p>No notifications</p>
      </aside>
    </div>
  </header>
}
