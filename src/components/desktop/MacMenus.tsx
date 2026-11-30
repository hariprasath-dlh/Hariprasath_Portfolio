import {appleEntries,referenceMenus,type MenuEntry} from '../../data/desktopMenus'
import {useEffect,useRef,useState} from 'react'
import {applications,applicationIds} from '../../data/registry'
import {useLayout} from '../../state/layout'
import {usePreferences} from '../../state/preferences'
import {SystemMark} from '../SystemMark'
import {useHome} from '../layout/HomeContext'

type Command = MenuEntry & {run?:()=>void}
export function MacMenus() {
  const [menu,setMenu]=useState<string|null>(null)
  const ref=useRef<HTMLDivElement>(null)
  const {active,windows,close,minimize,updateWindow}=useLayout()
  const {activate,overview}=useHome()
  const setTheme=usePreferences(s=>s.setTheme)
  const lock=()=>window.dispatchEvent(new Event('portfolio:lock'))
  const closeWindow=active?()=>close(active):undefined
  const zoom=active?()=>updateWindow(active,{maximized:!windows[active]?.maximized}):undefined
  const handlers:Record<string,(()=>void)|undefined>={
    about:()=>activate('about'),preferences:()=>activate('settings'),recent:overview,
    sleep:lock,lock,restart:()=>window.location.reload(),'close-window':closeWindow,
    minimize:active?()=>minimize(active):undefined,zoom
  }
  function bind(items:MenuEntry[]):Command[]{
    return items.map(item=>({...item,run:item.action?handlers[item.action]:undefined}))
  }
  const defaults=Object.fromEntries(referenceMenus.map(group=>[group.label,bind(group.items)]))
  const commands:Record<string,Command[]>={
    Apple:bind(appleEntries),
    Finder:[{label:'Open Finder',run:()=>activate('finder')}],
    File:defaults.File,
    Terminal:[{label:'Open Terminal',run:()=>activate('terminal')},...applicationIds.filter(id=>id!=='terminal').map(id=>({label:'open '+id,run:()=>activate(id)}))],
    Edit:defaults.Edit,
    View:[...defaults.View,{type:'separator'},{label:'Light appearance',run:()=>setTheme('light')},{label:'Dark appearance',run:()=>setTheme('dark')}],
    Go:applicationIds.map(id=>({label:applications[id].name,run:()=>activate(id)})),
    Window:[...defaults.Window,{type:'separator'},{label:active&&windows[active]?.maximized?'Restore size':'Maximize',run:zoom},{label:'Close Window',run:closeWindow},{label:'Mission Control',run:overview}],
    Help:defaults.Help.map(item=>item.action==='contact-support'?{...item,run:()=>activate('contact')}:item)
  }
  useEffect(()=>{
    if(!menu)return
    const outside=(e:PointerEvent)=>{if(!ref.current?.contains(e.target as Node))setMenu(null)}
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setMenu(null);ref.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus()}}
    document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',key)
    return()=>{document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',key)}
  },[menu])
  return <div ref={ref} className="menu-items mac-menus" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMenu(null)}}>
    {Object.entries(commands).map(([key,items])=><div key={key}><button aria-label={key} aria-expanded={menu===key}
      onPointerEnter={()=>{if(menu)setMenu(key)}} onClick={()=>setMenu(menu===key?null:key)} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();setMenu(key);requestAnimationFrame(()=>ref.current?.querySelector<HTMLButtonElement>('.menu-drop button:enabled')?.focus())}}}>
      {key==='Apple'?<SystemMark className="menu-apple"/>:key==='Finder'?<strong>Finder</strong>:key}</button>
      {menu===key&&<div className="menu-drop" onKeyDown={e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();const entries=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'));entries[(entries.indexOf(document.activeElement as HTMLButtonElement)+(e.key==='ArrowDown'?1:-1)+entries.length)%entries.length]?.focus()}}>
      {items.map((item,index)=>item.type==="separator"?<hr key={index}/>:<button key={item.label} disabled={!item.run} onClick={()=>{setMenu(null);item.run?.()}}><span>{item.label}</span><small aria-hidden="true">{item.shortcut}{item.hasSubmenu?" ▸":""}</small></button>)}</div>}</div>)}
  </div>
}

