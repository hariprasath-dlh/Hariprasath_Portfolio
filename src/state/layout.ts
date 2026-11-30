import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Application } from '../data/registry'
import { registeredAppIds } from '../data/applicationIds'
import { defaultPinned, phonePinned } from '../data/layoutDefaults'

export type Device = 'desktop' | 'mobile' | 'tablet'
export type Point = { x: number; y: number }
export type Cell = { page: number; slot: number }
type ByApp<T> = Partial<Record<Application,T>>
export type Layout = {
  locked: boolean
  pins: Application[]
  recent: Application[]
  widgets: Partial<Record<"clock"|"calendar"|"identity",Point>>
  points: ByApp<Point>
  cells: ByApp<Cell>
}
const applicationIds = registeredAppIds as unknown as Application[]
export const isApp = (id: unknown): id is Application => applicationIds.includes(id as Application)
const ids = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter(isApp))] : []
const object = (v: unknown): v is Record<string,unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
export function defaults(d: Device): Layout {
  return { locked:d==='desktop', pins:[...(d === 'mobile' ? phonePinned : defaultPinned)], recent:[], widgets:{}, points:{}, cells:{} }
}
function validate(d: Device, value: unknown) {
  const layout = defaults(d)
  if (!object(value)) return layout
  if (Array.isArray(value.pins)) layout.pins = ids(value.pins).slice(0,d==='mobile'?4:d==='tablet'?10:applicationIds.length)
  layout.locked = d==='desktop' || value.locked === true
  layout.recent = ids(value.recent).filter(id=>id!=='resume'&&!layout.pins.includes(id)).slice(0,3)
  if (d === 'desktop') return layout
  const used = new Set<string>()
  for (const id of applicationIds) {
    const p = object(value.points) && value.points[id]
    if (object(p) && typeof p.x==='number' && p.x>=0 && p.x<=1 && typeof p.y==='number' && p.y>=0 && p.y<=1)
      layout.points[id] = {x:p.x,y:p.y}
    const c = object(value.cells) && value.cells[id]
    if (!object(c) || typeof c.page!=='number' || typeof c.slot!=='number' || !Number.isInteger(c.page) ||
      !Number.isInteger(c.slot) || c.page<0 || c.page>24 || c.slot<0 || c.slot>99) continue
    const key = c.page+'-'+c.slot
    if (!used.has(key)) { layout.cells[id] = {page:c.page,slot:c.slot}; used.add(key) }
  }
  return layout
}
type Layouts = Record<Device,Layout>
export type Bounds = { x:number; y:number; width:number; height:number }
export type WindowEntry = { minimized:boolean; preview?:string; bounds?:Bounds; maximized?:boolean; z:number }
function highest(windows:ByApp<WindowEntry>, exclude?:Application) {
  return applicationIds.filter(id=>id!==exclude && windows[id] && !windows[id]?.minimized)
    .sort((a,b)=>windows[b]!.z-windows[a]!.z)[0] ?? null
}
const nextZ=(windows:ByApp<WindowEntry>)=>1+Math.max(0,...Object.values(windows).map(w=>w.z))
type State = {
  layouts: Layouts
  editing: Device | null
  page: number
  windows: ByApp<WindowEntry>
  active: Application | null
  updateWindow:(id:Application,patch:Partial<Pick<WindowEntry,"bounds"|"maximized">>)=>void
  selectPage: (page:number)=>void
  edit: (device:Device|null)=>void
  lock: (device:Device)=>void
  reset: (device:Device)=>void
  change: (device:Device, apply:(l:Layout)=>Layout)=>void
  opened: (device:Device,id:Application,preview?:string)=>void
  focus: (id:Application)=>void
  minimize: (id:Application)=>void
  home: ()=>void
  close: (id:Application)=>void
}
export const useLayout = create<State>()(persist((set)=>({
  layouts:{desktop:defaults('desktop'),mobile:defaults('mobile'),tablet:defaults('tablet')},
  page:0, editing:null, windows:{}, active:null,
  updateWindow:(id,patch)=>set(s=>s.windows[id]?{windows:{...s.windows,[id]:{...s.windows[id],...patch}}}:s),
  selectPage:page=>set({page}),
  edit:editing=>set(s=>({editing:editing && s.layouts[editing].locked ? null : editing})),
  lock:d=>set(s=>d==='desktop'?s:({editing:null,layouts:{...s.layouts,[d]:{...s.layouts[d],locked:!s.layouts[d].locked}}})),
  reset:d=>set(s=>({editing:null,page:0,layouts:{...s.layouts,[d]:defaults(d)}})),
  change:(d,apply)=>set(s=>{
    const previous=s.layouts[d]
    if(d!=='desktop' && previous.locked)return s
    const next=apply(previous)
    return {layouts:{...s.layouts,[d]:d==='desktop'?{...previous,pins:next.pins,recent:next.recent}:next}}
  }),
  opened:(d,id,preview)=>set(s=>{
    if(id==='resume')return s
    const l=s.layouts[d]
    const recent=l.pins.includes(id)?l.recent:[id,...l.recent.filter(a=>a!==id)].slice(0,3)
    return {active:id,windows:{...s.windows,[id]:{...s.windows[id],minimized:false,preview,z:nextZ(s.windows),maximized:s.windows[id]?.maximized ?? d==='desktop'}},layouts:{...s.layouts,[d]:{...l,recent}}}
  }),
  focus:id=>set(s=>s.windows[id]?{active:id,windows:{...s.windows,[id]:{...s.windows[id],minimized:false,z:nextZ(s.windows)}}}:s),
  home:()=>set(s=>({active:null,windows:Object.fromEntries(Object.entries(s.windows).map(([id,w])=>[id,{...w,minimized:true}]))})),
  minimize:id=>set(s=>s.windows[id]?{active:s.active===id?highest(s.windows,id):s.active,windows:{...s.windows,[id]:{...s.windows[id],minimized:true}}}:s),
  close:id=>set(s=>{const windows={...s.windows};delete windows[id];return {windows,active:s.active===id?highest(s.windows,id):s.active}}),
}),{
  name:'hariprasath-layouts',version:2,
  partialize:s=>({layouts:s.layouts}),
  migrate:(stored)=>{
    const source=object(stored)&&object(stored.layouts)?stored.layouts:{}
    const mobile=validate('mobile',source.mobile)
    // Older absolute slots could retain holes from pin changes and obsolete pages.
    for(const page of [0,1]){
      Object.values(mobile.cells).filter(c=>c.page===page).sort((a,b)=>a.slot-b.slot)
        .forEach((cell,index)=>{cell.slot=index})
    }
    for(const id of applicationIds)if((mobile.cells[id]?.page??0)>1 || mobile.pins.includes(id))delete mobile.cells[id]
    return {layouts:{desktop:validate('desktop',source.desktop),tablet:validate('tablet',source.tablet),mobile}}
  },
  merge:(stored,current)=>{
    const source=object(stored)&&object(stored.layouts)?stored.layouts:{}
    return {...current,layouts:{desktop:validate('desktop',source.desktop),mobile:validate('mobile',source.mobile),tablet:validate('tablet',source.tablet)}}
  },
}))

export function pin(layout:Layout,id:Application,index:number):Layout {
  const pins=layout.pins.filter(a=>a!==id)
  pins.splice(index,0,id)
  return {...layout,pins,recent:layout.recent.filter(a=>a!==id)}
}

// Slot numbers count usable cells, excluding the photograph on page zero.
export function projectPages(layout:Layout, columns:number, rows:number) {
  const capacity=(page:number)=>columns*rows-(page===0?4:0)
  const phone = columns === 4
  const pages: (Application | undefined)[][] = phone ? [[],[]] : [[]]
  const pending:Application[]=[]
  const professional: Application[] = ['about','skills','works','experiences','contact','resume','activities','toolkit']
  const personal: Application[] = ['resources','music','movies','linkedin','instagram','email','github','terminal']
  const order = phone ? [...professional,...personal,...applicationIds.filter(id=>!professional.includes(id)&&!personal.includes(id))] : applicationIds
  const available = order.filter(id=>!layout.pins.includes(id) || (phone && personal.includes(id)))
  if(phone){
    const ordered=available.slice().sort((a,b)=>{
      const left=layout.cells[a],right=layout.cells[b]
      const page=(id:Application)=>layout.cells[id]?.page ?? (professional.includes(id)?0:1)
      return page(a)-page(b) || (left?.slot??Infinity)-(right?.slot??Infinity)
    })
    const firstCount=Math.min(capacity(0),Math.max(ordered.length-capacity(1),
      ordered.filter(id=>(layout.cells[id]?.page??(professional.includes(id)?0:1))===0).length,Math.min(4,ordered.length)))
    return [ordered.slice(0,firstCount),ordered.slice(firstCount)]
  }
  for(const id of available) {
    const cell=layout.cells[id]
    if(cell && cell.slot<capacity(cell.page)) {
      while(pages.length<=cell.page) pages.push([])
      if(!pages[cell.page][cell.slot]) {pages[cell.page][cell.slot]=id;continue}
    }
    pending.push(id)
  }

  for(const id of pending) {
    let p=layout.cells[id]?.page ?? (phone && !professional.includes(id) ? 1 : 0)
    let slot=0
    while(true) {
      while(pages.length<=p) pages.push([])
      if(slot>=capacity(p)) {p++;slot=0;continue}
      if(!pages[p][slot]) {pages[p][slot]=id;break}
      slot++
    }
  }
  return pages
}



