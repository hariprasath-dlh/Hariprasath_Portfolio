import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import {usePreferences} from '../../state/preferences'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {wallpapers} from '../../data/wallpapers'
import {projectPages,useLayout} from '../../state/layout'
import {useHome} from './HomeContext'
import {Shortcut} from './Shortcut'

export function Pages() {
  const {device,editing}=useHome()
  const layout=useLayout(s=>s.layouts[device])
  const current=useLayout(s=>s.page)
  const setPage=useLayout(s=>s.selectPage)
  const view=useRef<HTMLDivElement>(null)
  const [metrics,measure]=useState({cols:4,rows:4})
  useLayoutEffect(()=>{
    const el=view.current!
    const update=()=>{
      const grid=el.querySelector('.handheld-grid')!
      const css=getComputedStyle(grid)
      const cols=parseInt(css.getPropertyValue('--cols'))
      const gap=parseFloat(css.rowGap)
      const rows=Math.max(device==='mobile'?3:2,Math.floor((el.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)+gap)/(parseFloat(css.gridAutoRows)+gap)))
      measure(old=>old.cols===cols&&old.rows===rows?old:{cols,rows})
    }
    const observer=new ResizeObserver(update);observer.observe(el);update()
    return ()=>observer.disconnect()
  },[device])
  const {cols,rows}=metrics
  const pages=projectPages(layout,cols,rows)
  if(editing && device==='tablet') pages.push([])
  const page=Math.min(current,pages.length-1)
  useEffect(()=>{if(current!==page)setPage(page)},[current,page,setPage])
  const swipe=useRef<{x:number;y:number}|null>(null)
  const [offset,setOffset]=useState(0)
  useEffect(()=>{if(editing){swipe.current=null;setOffset(0)}},[editing])
  const progress=useMotionValue(page)
  const systemReduced=useReducedMotion()
  const reduced=usePreferences(state=>state.reduceMotion) || systemReduced
  useLayoutEffect(()=>{
    const viewport=view.current
    const host=viewport?.closest<HTMLElement>('.handheld-home')
    if(!viewport || !host || device!=='mobile')return
    const strip=viewport.querySelector<HTMLElement>('.page-strip')!
    const panels=Array.from(strip.children) as HTMLElement[]
    function paint(value:number){
      strip.style.transform=`translate3d(${-100*value}%,0,0)`
      panels.forEach((panel,index)=>{
        const angle=reduced || editing ? 0 : Math.max(-1,Math.min(1,index-value))*12
        panel.style.transform=`perspective(850px) rotateY(${angle}deg)`
      })
    }
    function settle(target:number){
      progress.stop()
      if(reduced || editing)progress.set(target)
      else animate(progress,target,{type:'spring',duration:.43,bounce:.04})
    }
    const unsubscribe=progress.on('change',paint)
    paint(progress.get())
    settle(page)
    let start:PointerEvent|null=null
    let base=page,dragging=false
    function down(e:PointerEvent){
      if(editing || !e.isPrimary || e.button!==0 || (e.target as Element).closest('.handheld-status,dialog,[data-dock],.layout-tools'))return
      start=e;base=progress.get();dragging=false
    }
    function move(e:PointerEvent){
      if(!start || e.pointerId!==start.pointerId)return
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
      if(!dragging){
        if(Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx)){start=null;return}
        if(Math.abs(dx)<8 || Math.abs(dx)<1.4*Math.abs(dy))return
        dragging=true;progress.stop()
        host!.setPointerCapture(e.pointerId)
      }
      if(!reduced)progress.set(Math.max(0,Math.min(pages.length-1,base-dx/viewport!.clientWidth)))
    }
    function end(e:PointerEvent){
      if(!start || e.pointerId!==start.pointerId)return
      const dx=e.clientX-start.clientX
      start=null
      if(!dragging)return
      dragging=false
      const target=e.type==='pointerup' && Math.abs(dx)>42 ? Math.max(0,Math.min(pages.length-1,page+Math.sign(-dx))) : page
      if(target===page)settle(page)
      else setPage(target)
    }
    host.addEventListener('pointerdown',down)
    window.addEventListener('pointermove',move)
    window.addEventListener('pointerup',end)
    window.addEventListener('pointercancel',end)
    return ()=>{
      unsubscribe();progress.stop()
      host.removeEventListener('pointerdown',down)
      window.removeEventListener('pointermove',move)
      window.removeEventListener('pointerup',end)
      window.removeEventListener('pointercancel',end)
    }
  },[device,editing,page,pages.length,progress,reduced,setPage])
  function navigate(delta:number) {setPage(Math.max(0,Math.min(page+delta,pages.length-1)))}
  return <>
    <div className="handheld-scroll page-view" ref={view} data-page={page} data-cols={cols} data-rows={rows} data-count={pages.length}
      tabIndex={0} aria-label="Home screen pages"
      onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();navigate(e.key==='ArrowRight'?1:-1)}}}
      onPointerDown={e=>{swipe.current=device!=='mobile'&&!editing&&e.isPrimary?{x:e.clientX,y:e.clientY}:null}}
      onPointerMove={e=>{
        if(!swipe.current||editing||!e.buttons)return
        const dx=e.clientX-swipe.current.x,dy=e.clientY-swipe.current.y
        if(Math.abs(dx)>8&&Math.abs(dx)>1.4*Math.abs(dy)){
          setOffset((page===0&&dx>0)||(page===pages.length-1&&dx<0)?0:dx)
        }
      }}
      onPointerCancel={()=>{swipe.current=null;setOffset(0)}}
      onPointerUp={e=>{
        const start=swipe.current;swipe.current=null;setOffset(0)
        if(!start||editing)return
        const dx=e.clientX-start.x
        if(Math.abs(dx)>42&&Math.abs(dx)>1.4*Math.abs(e.clientY-start.y)){
          navigate(dx<0?1:-1)
          const stop=(click:Event)=>{click.preventDefault();click.stopPropagation()}
          window.addEventListener('click',stop,true)
          setTimeout(()=>window.removeEventListener('click',stop,true),0)
        }
      }}>
      <div className="page-strip" style={device==='mobile'?{transition:'none'}:{transition:offset?'none':undefined,transform:`translateX(calc(-${page*100}% + ${offset}px))`}}>
        {pages.map((slots,p)=>{
          let slot=-1
          return <div key={p} className="home-page" inert={p!==page}>
            <div className="handheld-grid" role="group" aria-label={`Applications page ${p+1}`}>
              {p===0&&<img className="photo-widget" alt="Hariprasath seated on a bench" src={wallpapers.mobile.lock} draggable={false}/>}
              {Array.from({length:cols*rows},(_,i)=>{
                const col=i%cols,row=Math.floor(i/cols)
                if(p===0 && row<2 && col>=cols-2)return null
                const id=slots[++slot]
                return <div className="home-cell" key={i} data-slot={slot} data-p={p} style={{gridColumn:col+1,gridRow:row+1}}>
                  {id&&<Shortcut id={id} index={slot}/>}
                </div>
              })}
            </div>
          </div>
        })}
      </div>
    </div>
    <nav className="page-dots" aria-label="Home pages">{pages.map((_,i)=><button key={i} aria-current={i===page?'page':undefined}
      aria-label={`Page ${i+1}`} onClick={()=>setPage(i)}><span/></button>)}</nav>
  </>
}

