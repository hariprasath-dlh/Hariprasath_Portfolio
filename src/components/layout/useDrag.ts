import {useEffect,type RefObject} from 'react'
import {isApp} from '../../state/layout'
import {useLayout,type Device} from '../../state/layout'
import {drop} from './move'

export function useDrag(root:RefObject<HTMLDivElement|null>,device:Device,notify:(msg:string)=>void) {
  useEffect(()=>{
    const host=root.current!
    let cleanup=()=>{}
    function down(e:PointerEvent) {
      const button=(e.target as HTMLElement).closest<HTMLElement>('button[data-app]')
      const id=button?.dataset.app
      const state=useLayout.getState()
      if(!button||!isApp(id)||!e.isPrimary||e.button!==0||(state.layouts[device].locked && !(device==='desktop' && button.closest('[data-dock]')))||button.closest('dialog'))return
      cleanup()
      const appId=id
      const start=button.getBoundingClientRect()
      const fromDock=!!button.closest('[data-dock]')
      const offsetX=e.clientX-start.left,offsetY=e.clientY-start.top
      let armed=device==='desktop'||state.editing===device
      let consumed=false, ghost:HTMLElement|null=null,edge=0,edgeTimer=0
      const hold=window.setTimeout(()=>{
        if(device!=='desktop') {useLayout.getState().edit(device);armed=true;consumed=true}
      },450)
      function blockClick(event:Event){event.preventDefault();event.stopImmediatePropagation()}
      function move(ev:PointerEvent) {
        if(ev.pointerId!==e.pointerId)return
        const moved=Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)>6
        if(!moved&&!ghost)return
        clearTimeout(hold)
        if(!armed)return
        consumed=true
        if(!ghost){
          ghost=button!.cloneNode(true) as HTMLElement
          ghost.removeAttribute('data-app');ghost.removeAttribute('aria-label');ghost.setAttribute('aria-hidden','true')
          ghost.className='drag-ghost'
          const tile=button!.querySelector('.app-art')!.getBoundingClientRect()
          ghost.style.setProperty('--ghost-size',tile.width+'px');ghost.style.width=start.width+'px'
          document.body.appendChild(ghost);host.classList.add('dragging')
        }
        ghost.style.transform=`translate3d(${ev.clientX-offsetX}px,${ev.clientY-offsetY}px,0)`
        const dir=device==='desktop'?0:ev.clientX<36?-1:ev.clientX>innerWidth-36?1:0
        if(dir!==edge){
          edge=dir;clearTimeout(edgeTimer)
          if(dir)edgeTimer=window.setTimeout(()=>{
            const view=host.querySelector<HTMLElement>('.page-view')
            if(view)useLayout.getState().selectPage(Math.max(0,Math.min(Number(view.dataset.count)-1,Number(view.dataset.page)+dir)))
          },480)
        }
      }
      function end(ev:PointerEvent) {
        if(ev.pointerId!==e.pointerId)return
        if(ev.type==='pointerup'&&ghost)notify(drop(device,appId,fromDock,ev.clientX,ev.clientY,offsetX,offsetY))
        if(consumed){
          window.addEventListener('click',blockClick,true)
          setTimeout(()=>window.removeEventListener('click',blockClick,true),100)
        }
        cleanup()
      }
      cleanup=()=>{
        clearTimeout(hold);clearTimeout(edgeTimer);ghost?.remove();host.classList.remove('dragging')
        window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end,true)
        window.removeEventListener('pointercancel',end,true);window.removeEventListener('blur',cleanup)
      }
      window.addEventListener('pointermove',move);window.addEventListener('pointerup',end,true)
      window.addEventListener('pointercancel',end,true);window.addEventListener('blur',cleanup)
    }
    host.addEventListener('pointerdown',down)
    return ()=>{cleanup();host.removeEventListener('pointerdown',down)}
  },[root,device,notify])
}

