import {type Application} from '../../data/registry'
import {pin,projectPages,useLayout,type Device,type Layout} from '../../state/layout'
import {clamp,intersects,moveCell} from './placement'

export const dockLimit=(device:Device)=>device==='mobile'?4:device==='tablet'?Math.min(10,Math.max(6,Math.floor((innerWidth-70)/88))):13
function preserveGrid(layout:Layout,device:Device) {
  const view=document.querySelector<HTMLElement>('.page-view')
  if(device==='desktop'||!view)return layout
  const cells={...layout.cells}
  projectPages(layout,Number(view.dataset.cols),Number(view.dataset.rows)).forEach((page,p)=>
    page.forEach((id,slot)=>{if(id)cells[id]={page:p,slot}}))
  return {...layout,cells}
}
export function unpin(device:Device,id:Application) {
  useLayout.getState().change(device,layout=>{
    const next=preserveGrid(layout,device)
    // Fill a free slot if the app's old home slot was claimed while pinned.
    if(device!=='desktop')delete next.cells[id]
    return {...next,pins:next.pins.filter(app=>app!==id)}
  })
}
export function putInDock(device:Device,id:Application,index:number) {
  const store=useLayout.getState(),l=store.layouts[device]
  if(!l.pins.includes(id)&&l.pins.length>=dockLimit(device))return 'Dock is full. Remove a pinned app to make room.'
  store.change(device,layout=>pin(layout.pins.includes(id)?layout:preserveGrid(layout,device),id,index))
  return ''
}
export function placeDesktop(id:Application,x:number,y:number) {
  const board=document.querySelector<HTMLElement>('.free-board')!
  const b=board.getBoundingClientRect(),height=Number(board.dataset.height)
  const left=clamp(x,b.left,b.right-108),top=clamp(y,b.top,b.bottom-height)
  const rect=new DOMRect(left,top,108,height)
  const obstacles=document.querySelectorAll<HTMLElement>('.widgets > *, .free-board [data-app]')
  if([...obstacles].some(e=>e.dataset.app!==id&&intersects(rect,e.getBoundingClientRect())))return 'Choose an open space on the desktop.'
  useLayout.getState().change('desktop',l=>({...l,points:{...l.points,[id]:{x:(left-b.left)/Math.max(1,b.width-108),y:(top-b.top)/Math.max(1,b.height-height)}}}))
  return ''
}
export function drop(device:Device,id:Application,fromDock:boolean,x:number,y:number,offsetX:number,offsetY:number) {
  const el=document.elementFromPoint(x,y),store=useLayout.getState()
  if(!el || (store.layouts[device].locked && !(device==='desktop' && fromDock)))return ''
  const dock=el.closest('[data-dock]')
  if(dock) {
    const items=[...dock.querySelectorAll<HTMLElement>('[data-app]')].filter(e=>e.dataset.app!==id&&store.layouts[device].pins.includes(e.dataset.app as Application))
    const index=items.findIndex(e=>{const r=e.getBoundingClientRect();return x<r.left+r.width/2})
    return putInDock(device,id,index<0?items.length:index)
  }
  if(device==='desktop') {
    if(!el.closest('.workspace'))return ''
    if(fromDock) {unpin(device,id);return ''}
    return placeDesktop(id,x-offsetX,y-offsetY)
  }
  const cell=el.closest<HTMLElement>('[data-slot]')
  if(!cell)return ''
  if(fromDock && cell.querySelector('[data-app]'))return 'Drop on an empty space to remove this app from the Dock.'
  const view=cell.closest<HTMLElement>('.page-view')!
  store.change(device,l=>moveCell(l,id,{page:Number(cell.dataset.p),slot:Number(cell.dataset.slot)},Number(view.dataset.cols),Number(view.dataset.rows),fromDock))
  return ''
}
