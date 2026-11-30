
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { applicationIds, applications, getAppPresentation, type Application } from '../../data/registry'
import { isApp, useLayout, type Bounds, type Device, type WindowEntry } from '../../state/layout'
import { AppIcon } from '../desktop/AppIcon'
import '../../styles/windows.css'
import { usePreferences } from '../../state/preferences'

const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(n,b))
function fit(rect:Bounds,w:number,h:number):Bounds {
  const width=clamp(rect.width,Math.min(w,300),w),height=clamp(rect.height,Math.min(h,180),h)
  return {width,height,x:clamp(rect.x,0,w-width),y:clamp(rect.y,0,h-height)}
}

export function WindowPreview({id,device='desktop'}:{id:Application;device?:Device}) {
  const ref=useRef<HTMLSpanElement>(null)
  useLayoutEffect(()=>{
    const source=document.querySelector<HTMLElement>(`[data-window-id="${id}"] .window-body`)
    if(!source||!ref.current)return
    const copy=source.cloneNode(true) as HTMLElement
    copy.removeAttribute('id');copy.inert=true
    copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
    copy.querySelectorAll('button,input,select,textarea,a').forEach(el=>{el.setAttribute('tabindex','-1');el.setAttribute('aria-hidden','true')})
    copy.dataset.previewContent=id
    ref.current.replaceChildren(copy)
    const frame = ref.current
    const width = source.clientWidth, height = source.clientHeight
    if (!width || !height) return
    Object.assign(copy.style,{width:width+'px',height:height+'px',minWidth:'0',minHeight:'0',overflow:'hidden',inset:'auto',left:'50%',top:'50%',transformOrigin:'center'})
    const resize = () => {
      const scale = Math.min(frame.clientWidth/width,frame.clientHeight/height)
      copy.style.transform = `translate(-50%,-50%) scale(${scale})`
    }
    resize()
    copy.scrollTop=source.scrollTop
    const descendants=copy.querySelectorAll('*')
    source.querySelectorAll('*').forEach((node,index)=>{
      if(node.scrollTop || node.scrollLeft) descendants[index]?.scrollTo(node.scrollLeft,node.scrollTop)
    })
    const observer=new ResizeObserver(resize)
    observer.observe(frame)
    return ()=>observer.disconnect()
  },[id,device])
  return <span ref={ref} className={`window-preview ${device==='desktop'?'preview-desktop':'preview-handheld'}`} aria-hidden="true"/>
}

type Props={id:Application;device:Device;entry:WindowEntry;area:DOMRect;origin?:DOMRect;children:ReactNode}
export function SafariWindow({id,device,entry,area,origin,children}:Props) {
  const active=useLayout(s=>s.active)
  const store=useLayout.getState()
  const systemReduced=useReducedMotion()
  const preferenceReduced=usePreferences(s=>s.reduceMotion)
  const reduced=systemReduced || preferenceReduced
  const ref=useRef<HTMLElement>(null)
  const gesture=useRef<{rect:Bounds;x:number;y:number;edge:string;pointer:number}|null>(null)
  const fullscreen=device==='mobile'||(device==='tablet'&&window.innerWidth<820)
  const offset=applicationIds.indexOf(id)%5*18
  const rect=fit(entry.bounds??{width:680,height:440,x:(area.width-680)/2+offset,y:(area.height-440)/2+offset},area.width,area.height)
  const box=fullscreen||entry.maximized?{x:0,y:0,width:area.width,height:area.height}:rect
  const name=getAppPresentation(id,device!=='desktop').name
  const hidden=entry.minimized
  useEffect(()=>{if(active===id&&!hidden)ref.current?.focus({preventScroll:true})},[active,id,hidden])
  function down(e:PointerEvent<HTMLElement>,edge:string){
    if(fullscreen||entry.maximized||e.button!==0||(e.target as Element).closest('button'))return
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current={rect,x:e.clientX,y:e.clientY,edge,pointer:e.pointerId}
  }
  function move(e:PointerEvent){
    const g=gesture.current
    if(!g||e.pointerId!==g.pointer)return
    const dx=e.clientX-g.x,dy=e.clientY-g.y,r=g.rect
    let next:Bounds
    if(g.edge==='move')next={...r,x:r.x+dx,y:r.y+dy}
    else {
      const right=r.x+r.width,bottom=r.y+r.height
      const x=g.edge.includes('w')?clamp(r.x+dx,0,right-Math.min(area.width,300)):r.x
      const y=g.edge.includes('n')?clamp(r.y+dy,0,bottom-Math.min(area.height,180)):r.y
      next={x,y,width:(g.edge.includes('e')?clamp(right+dx,x+Math.min(area.width,300),area.width):right)-x,
        height:(g.edge.includes('s')?clamp(bottom+dy,y+Math.min(area.height,180),area.height):bottom)-y}
    }
    store.updateWindow(id,{bounds:fit(next,area.width,area.height)})
  }
  const dock=document.querySelector(`[data-dock] [data-app="${id}"]`)?.getBoundingClientRect()
  function toward(r?:DOMRect){return {x:(r?r.left+r.width/2:area.left+area.width/2)-(area.left+box.x+box.width/2),
    y:(r?r.top+r.height/2:area.bottom)-(area.top+box.y+box.height/2),scale:r?Math.max(.02,Math.min(r.width/box.width,r.height/box.height)):.12,opacity:0,borderRadius:30}}
  const controls=[
    ['Close','×',()=>store.close(id)],['Minimize','−',()=>store.minimize(id)],
    [entry.maximized?'Restore size':'Maximize',entry.maximized?'↙':'↗',()=>store.updateWindow(id,{maximized:!entry.maximized})],
  ] as const
  return <motion.section ref={ref} tabIndex={-1} role="dialog" aria-label={name} data-window-id={id}
    inert={hidden} aria-hidden={hidden} className={'safari-window'+(fullscreen?' full-view':'')}
    style={{left:box.x,top:box.y,width:box.width,height:box.height,zIndex:entry.z,pointerEvents:hidden?'none':'auto',visibility:fullscreen&&active!==id?'hidden':undefined}}
    layout={!gesture.current&&!reduced} initial={reduced?false:toward(origin)} animate={hidden?toward(dock):{x:0,y:0,scale:1,opacity:1,borderRadius:entry.maximized||fullscreen?0:14}}
    exit={{...(reduced?{opacity:0}:toward(origin)),transition:{type:'spring',duration:reduced?0:.35,bounce:0}}} transition={{type:'spring',duration:reduced?0:hidden?.3:.4,bounce:0,layout:{type:'spring',duration:reduced?0:.3,bounce:0}}}
    onPointerDownCapture={()=>{if(active!==id)store.focus(id)}} onPointerMove={move}
    onPointerUp={()=>gesture.current=null} onPointerCancel={()=>gesture.current=null}>
    <header className="window-title" onPointerDown={e=>down(e,'move')}>
      {device==='desktop'?<div className="traffic">{controls.map(([label,symbol,action])=><button key={symbol} aria-label={label} title={label} onClick={action}><span>{symbol}</span></button>)}</div>:
      null}
      <strong><AppIcon id={id} handheld={device!=='desktop'}/>{name}</strong>
      {device==='desktop'&&<div className="window-actions">{[controls[1],controls[2],controls[0]].map(([label,,action],i)=>
        <button key={i} title={label} aria-label={label+' window'} onClick={action}>{['−',entry.maximized?'❐':'□','×'][i]}</button>)}</div>}

      {device==='tablet'&&!fullscreen&&<button onClick={controls[2][2]}>{controls[2][0]}</button>}
    </header>
    <div className="window-body">{children}</div>

    {!fullscreen&&!entry.maximized&&['n','s','w','e','nw','ne','sw','se'].map(edge=><div key={edge} className={'resize-edge '+edge} onPointerDown={e=>down(e,edge)}/>)}
  </motion.section>
}

export function WindowLayer({device}:{device:Device}) {
  const windows=useLayout(s=>s.windows)
  const active=useLayout(s=>s.active)
  const root=useRef<HTMLDivElement>(null)
  const origins=useRef<Partial<Record<Application,DOMRect>>>({})
  const [area,setArea]=useState<DOMRect|null>(null)
  useLayoutEffect(()=>{
    const el=root.current!
    const measure=()=>setArea(el.getBoundingClientRect())
    const observer=new ResizeObserver(measure);observer.observe(el);measure()
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    function open(e:Event){
      const id=(e as CustomEvent).detail?.id
      if(!isApp(id)||['resume','linkedin','instagram','email','github'].includes(id))return
      const focused=document.activeElement
      const source=focused?.closest(`[data-app="${id}"]`)??document.querySelector(`[data-app="${id}"]`)
      origins.current[id]=source?.getBoundingClientRect()
      useLayout.getState().opened(device,id)
    }
    window.addEventListener('portfolio:open-application',open)
    return ()=>window.removeEventListener('portfolio:open-application',open)
  },[device])
  const hasMaximizedWindow=device==='desktop'&&applicationIds.some(id=>windows[id]?.maximized&&!windows[id]?.minimized)
  return <div className={'window-layer '+device} ref={root} data-active-window={active??undefined} data-maximized={hasMaximizedWindow||undefined}><AnimatePresence>
    {area&&applicationIds.filter(id=>windows[id]).map(id=>{
      const Content=applications[id].component
      return <SafariWindow key={id} id={id} entry={windows[id]!} device={device} area={area} origin={origins.current[id]}>
        {Content?<Content/>:<p>Application content is in development.</p>}
      </SafariWindow>
    })}
  </AnimatePresence></div>
}




