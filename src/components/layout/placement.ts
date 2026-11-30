import { applicationIds, type Application } from '../../data/registry'
import { projectPages, type Cell, type Layout, type Point } from '../../state/layout'

export const clamp=(n:number,low:number,high:number)=>Math.min(high,Math.max(low,n))
export const intersects=(a:DOMRect,b:DOMRect)=>a.left<b.right-1 && a.right>b.left+1 && a.top<b.bottom-1 && a.bottom>b.top+1
export function desktopPoints(layout:Layout,w:number,h:number,obstacles:DOMRect[],width:number,height:number) {
  const step=Math.max(height,Math.min(140,h/4))
  const rows=Math.max(1,1+Math.floor((h-height)/step))
  const columnStep=Math.max(width,Math.min(150,w*.08))
  const placed:DOMRect[]=[]
  const result={} as Record<Application,Point>
  for(const id of [...applicationIds].sort((a,b)=>Number(!!layout.points[b])-Number(!!layout.points[a]))) {
    const saved=layout.points[id]
    let x=saved?saved.x*(w-width):0
    let y=saved?saved.y*(h-height):0
    const clear=(x:number,y:number)=>![...placed,...obstacles].some(r=>intersects(r,new DOMRect(x,y,width,height)))
    if(!clear(x,y)) {
      let nearest=Infinity
      for(let xx=0; xx<=w-width; xx+=columnStep)
        for(let row=0;row<rows;row++) {
          const yy=row*step
          const distance=saved?(xx-x)**2+(yy-y)**2:xx*(rows+1)+row
          if(distance<nearest && clear(xx,yy)) {nearest=distance;result[id]={x:xx,y:yy}}
        }
      if(result[id]) ({x,y}=result[id])
    }
    result[id]={x,y}
    placed.push(new DOMRect(x,y,width,height))
  }
  return result
}

export function moveCell(layout:Layout,id:Application,target:Cell,cols:number,rows:number,fromDock=!Object.values(projectPages(layout,cols,rows)).some(page=>page.includes(id))) {
  const pages=projectPages(layout,cols,rows)
  // Materialize current slots on intentional edits so moving one icon leaves a hole.
  const cells={...layout.cells}
  pages.forEach((page,p)=>page.forEach((app,slot)=>{if(app) cells[app]={page:p,slot}}))
  const other=pages[target.page]?.[target.slot]
  const pins=[...layout.pins]
  const pinIndex=pins.indexOf(id)
  if(pinIndex!==-1 && fromDock) {
    if(other && other!==id) return layout
    pins.splice(pinIndex,1)
  } else if(other && other!==id) cells[other]=cells[id]
  cells[id]=target
  const occupied=[...new Set([0,...Object.values(cells).map(c=>c.page)])].sort((a,b)=>a-b)
  for(const app of applicationIds) {
    const c=cells[app]
    if(c&&!pins.includes(app)) cells[app]={...c,page:occupied.indexOf(c.page)}
  }
  return {...layout,cells,pins}
}
