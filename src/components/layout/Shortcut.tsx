import type {CSSProperties} from 'react'
import {getAppPresentation,type Application} from '../../data/registry'
import {useLayout} from '../../state/layout'
import {AppIcon} from '../desktop/AppIcon'
import {useHome} from './HomeContext'

export function Shortcut({id,index=0,dock=false,style}:{id:Application;index?:number;dock?:boolean;style?:CSSProperties}) {
  const home=useHome()
  const handheld=home.device!=='desktop'
  const {name}=getAppPresentation(id,handheld)
  const win=useLayout(s=>s.windows[id])
  return <button type="button" data-app={id} data-selected={!dock && home.selected===id || undefined}
    className="shortcut" aria-label={name} data-tooltip={dock?name:undefined}
    data-window={dock && win?(win.minimized?'minimized':'running'):undefined}
    style={{'--index':index,...style} as CSSProperties}
    onContextMenu={e=>{e.preventDefault();if(!('pointerType' in e.nativeEvent) || e.nativeEvent.pointerType!=='touch')home.actions(id)}}
    onClick={()=>home.editing?home.actions(id):home.activate(id)}>
    <AppIcon id={id} handheld={handheld}/>
    {!dock && <span className="app-label">{handheld&&id==='movies'?'Movies & Series':name}</span>}
  </button>
}
