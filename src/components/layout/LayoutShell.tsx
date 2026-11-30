import { MobileNavigation } from '../MobileNavigation'
import { WindowLayer, WindowPreview } from '../ui/SafariWindow'
import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react'
import type {CSSProperties} from 'react'
import { animate, AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { usePreferences } from '../../state/preferences'
import {PanelsTopLeft,SlidersHorizontal,X} from 'lucide-react'
import {applicationIds,applications,getAppPresentation,type Application} from '../../data/registry'
import {projectPages,useLayout,type Device} from '../../state/layout'
import {useApplicationLauncher} from '../../hooks/useApplicationLauncher'
import {HomeContext,useHome} from './HomeContext'
import {placeDesktop,putInDock,unpin} from './move'
import {moveCell} from './placement'
import {AppIcon} from '../desktop/AppIcon'
import {useDrag} from './useDrag'
import '../../styles/layout.css'
import macWallpaper from '../../../mac desktop wallpaper 1.jpg'
import phoneWallpaper from '../../../iphone wallpaper.jpg'

export function LayoutTools() {
  const home=useHome()
  if(home.device==="mobile"&&!home.editing)return null
  return <div className="layout-tools">
    {home.editing && <button onClick={()=>useLayout.getState().edit(null)}>Done</button>}
    {home.device==="tablet"&&<button aria-label="Layout options" title="Layout options" onClick={()=>home.actions()}><SlidersHorizontal size={16}/></button>}
    {home.device==='desktop'&&<button aria-label="Recent apps" title="Recent apps" onClick={home.overview}><PanelsTopLeft size={16}/></button>}
  </div>
}

function Modal({title,close,children,wide=false}:{title:string;close:()=>void;children:ReactNode;wide?:boolean}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
  return <dialog ref={ref} className={wide?'layout-dialog overview':'layout-dialog'} aria-label={title}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}>
    <section><header><strong>{title}</strong><button onClick={close} aria-label="Close panel">×</button></header>{children}</section>
  </dialog>
}

function WindowOverview({device,close}:{device:Device;close:()=>void}) {
  const windows=useLayout(s=>s.windows)
  const ids=applicationIds.filter(id=>windows[id])
  if(device!=='desktop')ids.sort((a,b)=>windows[b]!.z-windows[a]!.z)
  const desktop = device === 'desktop'
  const systemReduced = useReducedMotion()
  const preferenceReduced = usePreferences(s => s.reduceMotion)
  const reduced = systemReduced || preferenceReduced
  const [closing, setClosing] = useState<Application[]>([])
  const empty = ids.length === 0
  const [dismissEmpty, setDismissEmpty] = useState(false)
  useEffect(() => {
    if (!empty) {
      setDismissEmpty(false)
      return
    }
    const timer = window.setTimeout(() => setDismissEmpty(true), 1500)
    return () => window.clearTimeout(timer)
  }, [empty])
  const leavingEmpty = empty && dismissEmpty
  const busy = useRef(false)
  const dragged = useRef<Application | null>(null)
  const all = useRef(false)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => { panel.current?.focus() }, [])
  const visible = ids.filter(id => !closing.includes(id))

  function finishExit() {
    closing.forEach(id => useLayout.getState().close(id))
    setClosing([])
    if (all.current || Object.keys(useLayout.getState().windows).length === 0) {
      useLayout.getState().home()
      close()
    }
  }

  async function restore(id: Application, button: HTMLButtonElement) {
    if (busy.current || closing.length || dragged.current === id) return
    busy.current = true
    const frame = button.querySelector<HTMLElement>('.window-preview')!
    const start = frame.getBoundingClientRect()
    useLayout.getState().focus(id)
    const destination = document.querySelector<HTMLElement>(`[data-window-id="${id}"]`)
    if (destination && !reduced) {
      const layer = destination.offsetParent!.getBoundingClientRect()
      button.closest('article')!.style.zIndex = '5'
      frame.style.transformOrigin = 'top left'
      await animate(frame, {
        x: layer.left + destination.offsetLeft - start.left,
        y: layer.top + destination.offsetTop - start.top,
        scaleX: destination.offsetWidth / start.width,
        scaleY: destination.offsetHeight / start.height,
      }, { type: 'spring', duration: .35, bounce: 0 })
    }
    close()
  }

  return <motion.div ref={panel} initial={reduced ? false : { opacity: 0, scale: 1.06 }}
    animate={{ opacity: leavingEmpty ? 0 : 1, scale: 1 }}
    transition={{type:'spring',duration:reduced ? 0 : leavingEmpty ? .18 : .4,bounce:0}}
    onAnimationComplete={()=>{
      if(leavingEmpty && !Object.keys(useLayout.getState().windows).length){
        useLayout.getState().home()
        close()
      }
    }}
    className={'app-switcher '+(desktop?'mission-control':'ios-switcher')} role="dialog"
    aria-label={desktop?'Mission Control':'App Switcher'} tabIndex={-1}
    onKeyDown={e=>{if(e.key==='Escape'&&!busy.current&&!closing.length)close()}}>
    {empty && <span role="status" className="absolute inset-0 grid place-items-center pointer-events-none">No Recent Apps</span>}
    <div className="switcher-cards" data-count={visible.length}>
      <AnimatePresence mode="popLayout" onExitComplete={finishExit}>
        {visible.map((id,index)=><motion.article key={id} layout={!reduced}
          drag={desktop || busy.current ? false : 'y'} dragConstraints={{top:0,bottom:0}}
          dragElastic={{top:1,bottom:.04}} dragMomentum={false}
          onPointerDownCapture={()=>{dragged.current=null}}
          onDragStart={()=>{dragged.current=id}}
          onDragEnd={(event,info)=>{if(event.type!=='pointercancel' && info.offset.y < -65 && !busy.current)setClosing(current=>[...current,id])}}
          exit="gone"
          variants={{gone:()=>({y:reduced?0:desktop?-18:-window.innerHeight*1.2,
            scale:reduced||!desktop?1:.9,opacity:desktop?0:1,
            transition:{duration:reduced?0:.3,delay:all.current&&!reduced?index*.15/Math.max(1,ids.length-1):0}})}}
          transition={{type:'spring',duration:reduced?0:.3,bounce:0}}>
          <button className="switcher-preview" aria-label={'Open '+applications[id].name} onClick={e=>void restore(id,e.currentTarget)}>
            <span className="switcher-label"><AppIcon id={id} handheld={!desktop}/>{getAppPresentation(id,!desktop).name}</span>
            <WindowPreview id={id} device={device}/>
          </button>
          {desktop&&<button className="mission-close" aria-label={'Close '+applications[id].name} onClick={()=>{if(!busy.current)setClosing(current=>[...current,id])}}><X size={14}/></button>}
        </motion.article>)}
      </AnimatePresence>
    </div>
    <button className="close-all-apps" aria-label="Close All Apps" onClick={()=>{
      if(busy.current||closing.length)return
      if(!ids.length){close();return}
      busy.current=true;all.current=true;setClosing(ids)
    }}><X size={20}/><span>Close All Apps</span></button>
  </motion.div>
}

function LayoutOptions({device,initial,close}:{device:Device;initial:Application|null;close:()=>void}) {
  const l=useLayout(s=>s.layouts[device]),store=useLayout.getState()
  const [id,select]=useState<Application>(initial??applicationIds[0])
  const [message,setMessage]=useState('')
  const [position,setPosition]=useState(1),[page,setPage]=useState(store.page+1)
  const [x,setX]=useState(50),[y,setY]=useState(50)
  const handheld=device!=='desktop',index=l.pins.indexOf(id)
  const view=document.querySelector<HTMLElement>('.page-view')
  const cols=Number(view?.dataset.cols),rows=Number(view?.dataset.rows)
  const pages=handheld?projectPages(l,cols,rows):[]
  function togglePin() {
    if(index>=0)unpin(device,id)
    else setMessage(putInDock(device,id,l.pins.length))
  }
  function move() {
    if(handheld){
      if(page<1||page>pages.length+1||position<1||position>cols*rows-(page===1?4:0) || !Number.isInteger(page)||!Number.isInteger(position)) {setMessage('Choose an available page and space.');return}
      if(index>=0&&pages[page-1]?.[position-1]){setMessage('Choose an empty space for this Dock app.');return}
      store.change(device,layout=>moveCell(layout,id,{page:page-1,slot:position-1},cols,rows))
      store.selectPage(page-1);close()
    } else {
      const board=document.querySelector<HTMLElement>('.free-board')!,r=board.getBoundingClientRect()
      const msg=placeDesktop(id,r.x+(r.width-108)*x/100,r.y+(r.height-Number(board.dataset.height))*y/100)
      if(msg)setMessage(msg);else close()
    }
  }
  function exportLayout(){
    const layout=structuredClone(l)
    if(handheld)pages.forEach((p,i)=>p.forEach((a,slot)=>{if(a)layout.cells[a]={page:i,slot}}))
    else {
      const board=document.querySelector<HTMLElement>('.free-board')!
      document.querySelectorAll<HTMLElement>('[data-widget]').forEach(el=>{
        const id=el.dataset.widget as 'clock'|'calendar'|'identity', r=el.getBoundingClientRect(), area=el.parentElement!.getBoundingClientRect()
        layout.widgets[id]??={x:Math.max(0,Math.min(1,(r.left-area.left)/Math.max(1,area.width-r.width))),y:Math.max(0,Math.min(1,(r.top-area.top)/Math.max(1,area.height-r.height)))}
      })
      board.querySelectorAll<HTMLElement>('[data-app]').forEach(el=>{
        const id=el.dataset.app as Application
        layout.points[id]??={x:el.offsetLeft/Math.max(1,board.clientWidth-108),y:el.offsetTop/Math.max(1,board.clientHeight-Number(board.dataset.height))}
      })
    }
    const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,device,layout},null,2)],{type:'application/json'}))
    const link=document.createElement('a');link.href=url;link.download=device+'-layout.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  if(device==='desktop')return <Modal title="Dock options" close={close}>
    <button onClick={togglePin}>{index>=0?'Remove from Dock':'Pin to Dock'}</button>
    {message&&<p role="status">{message}</p>}
  </Modal>
  return <Modal title="Layout options" close={close}>
    <div className="layout-buttons">
      {!l.locked&&<button onClick={()=>{store.edit(device);close()}}>Edit layout</button>}
      <button onClick={()=>{store.lock(device);close()}}>{l.locked?'Unlock layout':'Lock layout'}</button>
      {import.meta.env.DEV&&<button onClick={exportLayout}>Export JSON</button>}
    </div>
    {!l.locked&&<>
      <label>Application<select aria-label="Application" value={id} onChange={e=>{select(e.target.value as Application);setMessage('')}}>
        {applicationIds.map(a=><option key={a} value={a}>{getAppPresentation(a,handheld).name}</option>)}
      </select></label>
      <div className="layout-buttons"><button onClick={togglePin}>{index>=0?'Remove from Dock':'Pin to Dock'}</button>
        {index>=0&&<><button disabled={index===0} onClick={()=>putInDock(device,id,index-1)}>Earlier in Dock</button>
          <button disabled={index===l.pins.length-1} onClick={()=>putInDock(device,id,index+1)}>Later in Dock</button></>}
        {l.recent.includes(id)&&<button onClick={()=>store.change(device,s=>({...s,recent:s.recent.filter(a=>a!==id)}))}>Remove from recent apps</button>}
      </div>
      <div className="move-fields">{handheld?<>
        <label>Page<input type="number" min="1" max={pages.length+1} value={page} onChange={e=>setPage(+e.target.value)}/></label>
        <label>Space<input type="number" min="1" max={cols*rows-(page===1?4:0)} value={position} onChange={e=>setPosition(+e.target.value)}/></label>
      </>:<>
        <label>Left (%)<input type="number" min="0" max="100" value={x} onChange={e=>setX(+e.target.value)}/></label>
        <label>Top (%)<input type="number" min="0" max="100" value={y} onChange={e=>setY(+e.target.value)}/></label>
      </>}<button onClick={move}>Move app</button></div>
      <button className="reset-layout" onClick={()=>{store.reset(device);close()}}>Reset layout</button>
    </>}
    {message&&<p role="status">{message}</p>}
  </Modal>
}

export function LayoutShell({device,children}:{device:Device;children:ReactNode}) {
  const root=useRef<HTMLDivElement>(null)
  const [panel,setPanel]=useState<'options'|'overview'|null>(null)
  const [target,setTarget]=useState<Application|null>(null)
  const [notice,setNotice]=useState('')
  const notify=useCallback((msg:string)=>setNotice(msg),[])
  const {selected,openApplication}=useApplicationLauncher(notify)
  const [dockPeek,setDockPeek]=useState(false)
  const editing=useLayout(s=>s.editing===device)
  const runningCount=useLayout(s=>Object.keys(s.windows).length)
  const hasMaximizedWindow=useLayout(s=>device==='desktop'&&Object.values(s.windows).some(w=>w.maximized&&!w.minimized))
  useDrag(root,device,notify)
  useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(''),3500);return ()=>clearTimeout(t)}},[notice])
  useEffect(()=>{
    function key(e:KeyboardEvent){if(e.altKey&&e.shiftKey&&e.code==='KeyM'){e.preventDefault();setPanel(p=>p==='overview'?null:'overview')}}
    window.addEventListener('keydown',key)
    return ()=>{window.removeEventListener('keydown',key);useLayout.getState().edit(null);useLayout.getState().selectPage(0)}
  },[])
  return <HomeContext.Provider value={{device,editing,selected,activate:openApplication,notify,
    actions:(id)=>{setTarget(id??null);setPanel('options')},overview:()=>setPanel('overview')}}>
    <div ref={root} className="layout-shell" style={{'--switcher-wallpaper':`url("${device==='desktop'||device==='tablet'?macWallpaper:phoneWallpaper}")`} as CSSProperties} data-editing={editing||undefined} data-mission-control={panel==='overview'||undefined} data-running={device==='desktop'&&runningCount>0||undefined} data-maximized={hasMaximizedWindow||undefined} data-dock-peek={dockPeek||undefined} onPointerMove={e=>{if(device==='desktop')setDockPeek(e.clientY>window.innerHeight-32||!!(e.target as Element).closest('[data-dock]'))}}>{children}<WindowLayer device={device}/>{device!=='desktop'&&<MobileNavigation/>}
      {panel==='options'&&<LayoutOptions device={device} initial={target} close={()=>setPanel(null)}/>}
      {panel==='overview'&&<WindowOverview device={device} close={()=>setPanel(null)}/>}
      {device==='desktop'&&runningCount>0&&panel!=='overview'&&<div className={'dock-hover-zone '+(dockPeek?'visible':'')} aria-hidden="true"/>}
      {notice&&<div className="layout-notice" role="status">{notice}</div>}
    </div>
  </HomeContext.Provider>
}






