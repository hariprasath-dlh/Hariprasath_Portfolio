import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useLayout, type Point } from '../../state/layout'

export function MovableWidget({id,children}:{id:'clock'|'calendar'|'identity';children:ReactNode}) {
  const layout=useLayout(s=>s.layouts.desktop)
  const start=useRef<{pointer:number;x:number;y:number}|null>(null)
  const [draft,setDraft]=useState<Point|null>(null)
  const dragged=useRef(false)
  const point=draft??layout.widgets[id]
  function position(e:PointerEvent<HTMLDivElement>) {
    const el=e.currentTarget, box=el.getBoundingClientRect(), parent=el.parentElement!.getBoundingClientRect()
    const clamp=(v:number)=>Math.max(0,Math.min(1,v))
    return {x:clamp((e.clientX-parent.left-start.current!.x)/Math.max(1,parent.width-box.width)),
      y:clamp((e.clientY-parent.top-start.current!.y)/Math.max(1,parent.height-box.height))}
  }
  return <div data-widget={id} className="movable-widget" style={point?{left:point.x*100+'%',top:point.y*100+'%',transform:`translate(${-point.x*100}%,${-point.y*100}%)`}:undefined}
    onPointerDown={e=>{
      dragged.current=false
      if(layout.locked||e.button!==0||!e.isPrimary||(id!=='identity' && (e.target as Element).closest('button,input,select,label')))return
      const box=e.currentTarget.getBoundingClientRect()
      start.current={pointer:e.pointerId,x:e.clientX-box.left,y:e.clientY-box.top}
      if(id!=='identity')e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{const down=start.current
      if(!down || down.pointer!==e.pointerId)return
      const box=e.currentTarget.getBoundingClientRect()
      if(!dragged.current && Math.hypot(e.clientX-box.left-down.x,e.clientY-box.top-down.y)<5)return
      dragged.current=true
      e.currentTarget.setPointerCapture(e.pointerId)
      setDraft(position(e))}}
    onPointerUp={e=>{
      if(start.current?.pointer!==e.pointerId)return
      if(draft){const p=position(e);useLayout.getState().change('desktop',s=>({...s,widgets:{...s.widgets,[id]:p}}))}
      start.current=null;setDraft(null)
    }}
    onClickCapture={e=>{if(dragged.current && e.detail){e.preventDefault();e.stopPropagation()}dragged.current=false}}
    onPointerLeave={()=>{if(!dragged.current)start.current=null}}
    onLostPointerCapture={()=>{start.current=null;setDraft(null)}}>{children}</div>
}
