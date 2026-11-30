import { useLayoutEffect,useRef,useState,type CSSProperties } from 'react'
import { applicationIds,type Application } from '../../data/registry'
import { useLayout } from '../../state/layout'
import { desktopPoints } from './placement'
import { Shortcut } from './Shortcut'

export function DesktopBoard() {
  const area=useRef<HTMLDivElement>(null)
  const layout=useLayout(s=>s.layouts.desktop)
  const [size,setSize]=useState({w:0,h:0,blocks:[] as DOMRect[]})
  useLayoutEffect(()=>{
    const board=area.current!
    const widgets=Array.from(board.parentElement!.querySelectorAll('.widgets > *'))
    function measure() {
      const box=board.getBoundingClientRect()
      const blocks=widgets.map(e=>{const r=e.getBoundingClientRect();return new DOMRect(r.x-box.x-4,r.y-box.y-4,r.width+8,r.height+8)})
      setSize({w:box.width,h:box.height,blocks})
    }
    const observer=new ResizeObserver(measure)
    ;[board,...widgets].forEach(el=>observer.observe(el))
    measure()
    window.addEventListener('resize',measure)
    return ()=>{observer.disconnect();window.removeEventListener('resize',measure)}
  },[layout.widgets])
  const height=window.innerHeight<=650?85:100
  const positions=size.w?desktopPoints(layout,size.w,size.h,size.blocks,108,height):null
  return <div className="app-grid free-board" ref={area} role="group" aria-label="Desktop applications" data-height={height} data-width={size.w}>
    {positions && applicationIds.map((id:Application,i)=>{
      const {x,y}=positions[id]
      const left=x/Math.max(1,size.w-108),top=y/Math.max(1,size.h-height)
      return <Shortcut key={id} id={id} index={i} style={{left:`calc(${left*100}% - ${left*108}px)`,top:`calc(${top*100}% - ${top*height}px)`,width:108} as CSSProperties}/>
    })}
  </div>
}

