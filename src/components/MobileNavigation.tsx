import {useEffect,useRef,useState} from 'react'
import {useSystemInfo} from '../hooks/useSystemInfo'
import {createPortal} from 'react-dom'
import {useHome} from './layout/HomeContext'
import {useLayout} from '../state/layout'

export function MobileNavigation(){
  const {overview}=useHome()
  const [dialog,setDialog]=useState<HTMLDialogElement|null>(null)
  useEffect(()=>{
    const update=()=>setDialog(document.querySelector<HTMLDialogElement>('dialog[open]'))
    const obs=new MutationObserver(update);obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});update()
    return ()=>obs.disconnect()
  },[])
  function dismiss(){dialog?.dispatchEvent(new Event('cancel',{cancelable:true}))}
  const nav=<nav className="mobile-navigation" aria-label="System navigation">
    <button aria-label="Recent Apps" onClick={()=>{dismiss();if(!dialog?.classList.contains('overview'))overview()}}><i className="square"/></button>
    <button aria-label="Home" onClick={()=>{dismiss();useLayout.getState().home()}}><i className="circle"/></button>
    <button aria-label="Back" onClick={()=>{if(dialog){dismiss();return}
      const id=useLayout.getState().active
      const view=id&&document.querySelector(`[data-window-id="${id}"]`)
      if(!view||view.dispatchEvent(new Event('portfolio:back',{cancelable:true,bubbles:true})))useLayout.getState().home()
    }}><i className="triangle"/></button>
  </nav>
  if(dialog?.matches('.notifications,.cc-touch'))return null
  return dialog?createPortal(nav,dialog):nav
}

export function Notifications({children}:{children:React.ReactNode}){
  const [amount,setAmount]=useState(0),[open,setOpen]=useState(false)
  const {time,date}=useSystemInfo()
  const start=useRef<{x:number;y:number}|null>(null)
  const panel=useRef<HTMLDialogElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  function close(){setAmount(0);setOpen(false)}
  useEffect(()=>{
    const el=panel.current!
    if(open&&!el.open)el.showModal()
    if(!open&&el.open){el.close();trigger.current?.focus()}
  },[open])
  const gesture={
    onPointerDown:(e:React.PointerEvent<HTMLElement>)=>{if(!e.isPrimary||e.button!==0)return;start.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)},
    onPointerMove:(e:React.PointerEvent)=>{if(start.current===null)return;const dy=e.clientY-start.current.y;if(Math.abs(dy)<1.4*Math.abs(e.clientX-start.current.x))return;setAmount(open?Math.min(0,dy):Math.max(0,dy))},
    onPointerUp:(e:React.PointerEvent)=>{if(start.current===null)return;const dy=e.clientY-start.current.y;const dx=e.clientX-start.current.x;start.current=null;if(Math.abs(dy)<1.4*Math.abs(dx)){setAmount(0);return};setAmount(0);if(open&&dy< -40)close();else if(!open&&dy>40)setOpen(true)},
    onPointerCancel:()=>{start.current=null;setAmount(0)}
  }
  return <><button className="notification-trigger" ref={trigger} aria-label="Notifications" {...gesture}>{children}</button>
    <dialog ref={panel} className="notifications" aria-label="Notifications" onCancel={close}
      style={{display:open||amount>0?'block':'none',transform:`translateY(${open?amount+'px':'calc(-100% + '+amount+'px)'})`}}>
      <section {...gesture}><header><time>{time}</time><p>{date}</p><strong>Notifications</strong></header><p>No notifications</p></section>
      <button aria-label="Dismiss notifications" onClick={close}>×</button>
    </dialog></>
}
