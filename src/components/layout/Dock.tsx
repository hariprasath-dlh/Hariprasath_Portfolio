import {applications,type Application} from '../../data/registry'
import {useLayout} from '../../state/layout'
import {useHome} from './HomeContext'
import {Shortcut} from './Shortcut'
import {DockIcon,DockTabs} from '../ui/dock-tabs'

function DockSlot({id}:{id:Application}) {
  const running=useLayout(s=>!!s.windows[id])
  return <DockIcon><Shortcut id={id} dock/>
    {running&&<button className="dock-close" title={'Close '+applications[id].name} aria-label={'Close '+applications[id].name}
      onClick={e=>{e.stopPropagation();useLayout.getState().close(id)}}>×</button>}
  </DockIcon>
}

export function Dock() {
  const {device}=useHome()
  const {pins,recent}=useLayout(s=>s.layouts[device])
  const pinned = pins.map(id=><Shortcut key={id} id={id} dock/>)
  if(device==='mobile') return <div data-dock="" className="handheld-dock" role="group" aria-label="Dock">{pinned}</div>
  if(device==='tablet') return <DockTabs tablet>{pins.map(id=><DockIcon key={id}><Shortcut id={id} dock/></DockIcon>)}</DockTabs>
  return <DockTabs tablet={false}>
    {pins.map(id=><DockSlot key={id} id={id}/>)}
    {recent.length>0 && <span className="dock-divider"/>}
    {recent.map(id=><DockSlot key={id} id={id}/>)}
  </DockTabs>
}


