import {useEffect,useRef,useState,type ReactNode} from 'react'
import {create} from 'zustand'
import {Wifi,Bluetooth,Radio,Moon,MonitorSmartphone,Sun,Volume2,Contrast,SlidersHorizontal,X} from 'lucide-react'
import {usePreferences} from '../state/preferences'
import '../styles/control-center.css'

const tiles=[['Wi-Fi',Wifi],['Bluetooth',Bluetooth],['AirDrop',Radio],['Focus',Moon],['Screen Mirroring',MonitorSmartphone]] as const
const useSimulation=create<{enabled:string[];volume:number;toggle:(key:string)=>void;sound:(n:number)=>void}>(set=>({
  enabled:['Wi-Fi'],volume:60,toggle:key=>set(s=>({enabled:s.enabled.includes(key)?s.enabled.filter(x=>x!==key):[...s.enabled,key]})),sound:volume=>set({volume})
}))

export function ControlCenter({desktop=false,children,className=''}:{desktop?:boolean;children?:ReactNode;className?:string}) {
  const [open,setOpen]=useState(false)
  const panel=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null)
  const start=useRef<{x:number;y:number}|null>(null)
  const {theme,setTheme,brightness,setBrightness}=usePreferences()
  const {enabled,volume,toggle,sound}=useSimulation()
  const [systemDark,setSystemDark]=useState(()=>matchMedia('(prefers-color-scheme:dark)').matches)
  useEffect(()=>{const q=matchMedia('(prefers-color-scheme:dark)'),sync=()=>setSystemDark(q.matches);q.addEventListener('change',sync);return()=>q.removeEventListener('change',sync)},[])
  const dark=theme==='dark'||(theme==='system'&&systemDark)
  useEffect(()=>{
    if(!open)return
    const el=panel.current!
    function align(){
      const anchor=trigger.current!.getBoundingClientRect()
      el.style.top=anchor.bottom+6+'px'
      el.style.right=Math.max(8,Math.min(window.innerWidth-el.offsetWidth-8,window.innerWidth-anchor.right))+'px'
    }
    if(desktop){el.showPopover();align();window.addEventListener('resize',align)}else el.showModal()
    const close=()=>setOpen(false)
    const toggled=(e:Event)=>{if((e as ToggleEvent).newState==='closed')close()}
    el.addEventListener('toggle',toggled)
    el.querySelector('button')?.focus()
    return ()=>{window.removeEventListener('resize',align);el.removeEventListener('toggle',toggled);if(desktop)el.hidePopover();else el.close();trigger.current?.focus({preventScroll:true})}
  },[open,desktop])
  return <><button ref={trigger} type="button" className={'cc-trigger '+className} aria-label="Control Center" aria-haspopup="dialog" aria-expanded={open}
    onClick={desktop?()=>setOpen(true):undefined} onPointerCancel={()=>{start.current=null}} onPointerDown={e=>{start.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerUp={e=>{if(!desktop&&start.current&&e.clientY-start.current.y>40&&e.clientY-start.current.y>1.4*Math.abs(e.clientX-start.current.x))setOpen(true);start.current=null}}>
    {children??<SlidersHorizontal size={17}/>}</button>
    {open&&<dialog ref={panel} popover={desktop?'auto':undefined} aria-label="Control Center" className={'cc-panel '+(desktop?'cc-mac':'cc-touch')}
      onCancel={()=>setOpen(false)} onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}
      onPointerCancel={()=>{start.current=null}}
      onPointerDown={e=>{start.current=(e.target as HTMLElement).closest('input')?null:{x:e.clientX,y:e.clientY}}}
      onPointerUp={e=>{const p=start.current;if(!desktop&&p&&p.y-e.clientY>48&&p.y-e.clientY>Math.abs(p.x-e.clientX))setOpen(false);start.current=null}}>
      <section><header><strong>Control Center</strong><button aria-label="Dismiss Control Center" onClick={()=>setOpen(false)}><X size={18}/></button></header>
      <div className="cc-connectivity cc-tiles">{tiles.slice(0,3).map(([name,Icon])=><button key={name} aria-pressed={enabled.includes(name)} onClick={()=>toggle(name)}><Icon/><span>{name}</span></button>)}
      </div><div className="cc-actions cc-tiles">{tiles.slice(3).map(([name,Icon])=><button key={name} aria-pressed={enabled.includes(name)} onClick={()=>toggle(name)}><Icon/><span>{name}</span></button>)}<button aria-label="Dark mode" aria-pressed={dark} onClick={()=>setTheme(dark?'light':'dark')}><Contrast/><span>{dark?'Dark mode':'Light mode'}</span></button></div>
      <div className="cc-levels">{([{label:'Brightness',Icon:Sun,value:brightness,change:setBrightness},{label:'Volume',Icon:Volume2,value:volume,change:sound}]).map(({label,Icon,value,change})=><label key={label} style={{"--level":value+"%"} as React.CSSProperties}><Icon/><span>{label} · {value}%</span><input aria-label={label} type="range" min="0" max="100" value={value} onChange={e=>change(+e.target.value)}/></label>)}</div>
      <small>Brightness and appearance apply to the portfolio. Other controls are simulated.</small></section>
    </dialog>}</>
}

