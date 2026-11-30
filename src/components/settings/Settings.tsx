import { useEffect, useState } from 'react'
import { Accessibility, AppWindow, ArrowLeft, Check, ChevronRight, CircleHelp, House, Moon, Monitor, Palette, RotateCcw, Settings2, Sun, UserRound, Warehouse } from 'lucide-react'
import { applicationIds, getAppPresentation, type Application } from '../../data/registry'
import { profile } from '../../data/profile'
import { useLayout, type Device } from '../../state/layout'
import { usePreferences } from '../../state/preferences'
import { dockLimit, putInDock, unpin } from '../layout/move'
import { useHome } from '../layout/HomeContext'
import { AppIcon } from '../desktop/AppIcon'
import portrait from '../../data/blazer.webp'
import '../../styles/settings.css'

const categories = [
  { id:'profile', name:'Profile', Icon:UserRound, color:'#3478f6' },
  { id:'appearance', name:'Appearance', Icon:Palette, color:'#a25be0' },
  { id:'brightness', name:'Brightness', Icon:Sun, color:'#f1a91b' },
  { id:'apps', name:'Installed Apps', Icon:AppWindow, color:'#5b8def' },
  { id:'home', name:'Home Screen', Icon:House, color:'#30a46c' },
  { id:'dock', name:'Dock Settings', Icon:Warehouse, color:'#8b72cd' },
  { id:'accessibility', name:'Accessibility', Icon:Accessibility, color:'#ed6a5a' },
  { id:'about', name:'About System', Icon:CircleHelp, color:'#77808d' },
] as const
type Category = typeof categories[number]['id']
const deviceLabels: Record<Device,string> = { desktop:'Mac', tablet:'iPad', mobile:'iPhone' }

function useNarrowTablet() {
  const [narrow,setNarrow]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width: 760px)').matches)
  useEffect(()=>{const q=window.matchMedia('(max-width: 760px)'),sync=()=>setNarrow(q.matches);sync();q.addEventListener('change',sync);return()=>q.removeEventListener('change',sync)},[])
  return narrow
}

function CategoryIcon({category}:{category:Category}) {
  const item=categories.find(entry=>entry.id===category)!
  const Icon=item.Icon
  return <span className="settings-category-icon" style={{'--category-color':item.color} as React.CSSProperties}><Icon size={17} aria-hidden="true"/></span>
}

function DevicePicker({value,onChange}:{value:Device;onChange:(device:Device)=>void}) {
  return <label className="settings-device-picker">Layout for<select value={value} onChange={e=>onChange(e.target.value as Device)} aria-label="Choose device layout">
    {(['desktop','tablet','mobile'] as const).map(id=><option value={id} key={id}>{deviceLabels[id]}</option>)}
  </select></label>
}

function ProfileAvatar({className,alt}:{className:string;alt:string}) {
  const [failed,setFailed]=useState(false)
  return failed
    ? <span className={`${className} settings-avatar-fallback`} role="img" aria-label={alt}><UserRound aria-hidden="true"/></span>
    : <img className={className} src={portrait} alt={alt} onError={()=>setFailed(true)}/>
}

function SettingDetail({category,device}:{category:Category;device:Device}) {
  const {activate}=useHome()
  const theme=usePreferences(s=>s.theme)
  const setTheme=usePreferences(s=>s.setTheme)
  const brightness=usePreferences(s=>s.brightness)
  const setBrightness=usePreferences(s=>s.setBrightness)
  const reduceMotion=usePreferences(s=>s.reduceMotion)
  const setReduceMotion=usePreferences(s=>s.setReduceMotion)
  const [targetDevice,setTargetDevice]=useState<Device>(device)
  const targetLayout=useLayout(s=>s.layouts[targetDevice])
  const [confirmReset,setConfirmReset]=useState(false)
  const [dockMessage,setDockMessage]=useState('')
  const [viewportWidth,setViewportWidth]=useState(()=>typeof window==='undefined'?1024:window.innerWidth)
  const [systemDark,setSystemDark]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(()=>{const q=window.matchMedia('(prefers-color-scheme: dark)'),sync=()=>setSystemDark(q.matches);q.addEventListener('change',sync);return()=>q.removeEventListener('change',sync)},[])
  useEffect(()=>{const resize=()=>setViewportWidth(window.innerWidth);window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)},[])
  useEffect(()=>{setTargetDevice(device)},[device])
  useEffect(()=>{setConfirmReset(false);setDockMessage('')},[category])
  const dockCapacity=targetDevice==='tablet'?Math.min(10,Math.max(6,Math.floor((viewportWidth-70)/88))):dockLimit(targetDevice)

  if(category==='profile')return <section className="settings-panel-section">
    <div className="settings-profile-card"><ProfileAvatar className="settings-profile-avatar" alt="Hariprasath LV wearing a blazer"/><div><h3>{profile.name}</h3><p>{profile.role}</p></div></div>
    <div className="settings-group"><InfoRow label="Location" value={profile.location}/><InfoRow label="Email" value={profile.email}/><InfoRow label="Phone" value={'+91 '+profile.phone}/></div>
    <p className="settings-note">Profile information is read-only.</p>
  </section>

  if(category==='appearance')return <section className="settings-panel-section">
    <p className="settings-lead">Choose how the portfolio looks.</p>
    <div className="settings-choice-grid">
      <button className="settings-choice" aria-pressed={theme==='light'||(theme==='system'&&!systemDark)} onClick={()=>setTheme('light')}><Sun/><strong>Light</strong><small>Bright surfaces</small>{(theme==='light'||theme==='system'&&!systemDark)&&<Check className="settings-choice-check"/>}</button>
      <button className="settings-choice" aria-pressed={theme==='dark'||(theme==='system'&&systemDark)} onClick={()=>setTheme('dark')}><Moon/><strong>Dark</strong><small>Dark surfaces</small>{(theme==='dark'||theme==='system'&&systemDark)&&<Check className="settings-choice-check"/>}</button>
    </div>
    {theme==='system'&&<p className="settings-note">Currently following your system appearance.</p>}
  </section>

  if(category==='brightness')return <section className="settings-panel-section">
    <p className="settings-lead">Adjust the brightness of this portfolio. This does not change your device display.</p>
    <div className="settings-brightness"><div className="settings-brightness-label"><Sun size={20}/><strong>Brightness</strong><output htmlFor="settings-brightness">{brightness}%</output></div>
      <input id="settings-brightness" type="range" min="0" max="100" value={brightness} onChange={e=>setBrightness(Number(e.target.value))} aria-label="Website brightness"/>
      <div className="settings-range-ends"><span>0%</span><span>100%</span></div>
    </div>
  </section>

  if(category==='apps')return <section className="settings-panel-section">
    <p className="settings-lead">Open an installed application.</p><div className="settings-app-list">
      {applicationIds.map(id=><button className="settings-app-row" key={id} onClick={()=>activate(id)}><AppIcon id={id} handheld={device!=='desktop'}/><span>{getAppPresentation(id,device!=='desktop').name}</span><ChevronRight size={16}/></button>)}
    </div>
  </section>

  if(category==='home')return <section className="settings-panel-section">
    <p className="settings-lead">Restore the original portfolio layout for a device. This resets icon and widget positions, Dock pins, and layout lock state for that device only.</p>
    <DevicePicker value={targetDevice} onChange={setTargetDevice}/>
    <div className="settings-layout-summary"><Monitor size={20}/><div><strong>{deviceLabels[targetDevice]} Home Screen</strong><small>{targetDevice==='desktop'?`${Object.keys(targetLayout.points).length} custom icon positions · ${Object.keys(targetLayout.widgets).length} widget positions · `:`${Object.keys(targetLayout.cells).length} custom icon positions · `}{targetLayout.pins.length} Dock apps</small></div></div>
    {!confirmReset?<button className="settings-danger-action" onClick={()=>setConfirmReset(true)}><RotateCcw size={17}/>Restore Original Layout</button>:
      <div className="settings-confirm" role="group" aria-label="Confirm layout reset"><strong>Restore the original {deviceLabels[targetDevice]} layout?</strong><p>Custom positions and Dock changes for this device will be reset.</p><div><button onClick={()=>setConfirmReset(false)}>Cancel</button><button className="confirm-primary" onClick={()=>{useLayout.getState().reset(targetDevice);setConfirmReset(false)}}>Restore Layout</button></div></div>}
  </section>

  if(category==='dock')return <section className="settings-panel-section">
    <p className="settings-lead">Manage which applications appear in each device's Dock.</p><DevicePicker value={targetDevice} onChange={device=>{setTargetDevice(device);setDockMessage('')}}/>
    <p className="settings-dock-count">{targetLayout.pins.length} of {dockCapacity} apps pinned to {deviceLabels[targetDevice]} Dock</p>
    {dockMessage&&<p className="settings-note" role="status">{dockMessage}</p>}
    {targetDevice!=='desktop'&&targetLayout.locked&&<div className="settings-lock-note"><span>This layout is locked. Unlock it to change Dock apps.</span><button onClick={()=>useLayout.getState().lock(targetDevice)}>Unlock Layout</button></div>}
    <h3 className="settings-subhead">Pinned</h3><div className="settings-app-list">
      {targetLayout.pins.map(id=><DockRow key={id} id={id} device={targetDevice} pinned onRemove={()=>{unpin(targetDevice,id);setDockMessage('')}}/>)}
    </div>
    <h3 className="settings-subhead">Not in Dock</h3><div className="settings-app-list">
      {applicationIds.filter(id=>!targetLayout.pins.includes(id)).map(id=><DockRow key={id} id={id} device={targetDevice} onAdd={()=>{const message=putInDock(targetDevice,id,targetLayout.pins.length);setDockMessage(message)}}/>)}
    </div>
  </section>

  if(category==='accessibility')return <section className="settings-panel-section">
    <p className="settings-lead">Reduce decorative movement throughout the portfolio.</p>
    <label className="settings-toggle-row"><span><strong>Reduce Motion</strong><small>Limit transitions, animations and Dock magnification.</small></span><input type="checkbox" checked={reduceMotion} onChange={e=>setReduceMotion(e.target.checked)} aria-label="Reduce Motion"/><i aria-hidden="true"/></label>
    <p className="settings-note">System-level Reduce Motion is always respected. This preference is saved on this device.</p>
  </section>

  return <section className="settings-panel-section">
    <div className="settings-about-mark"><Settings2 size={25}/></div><h3 className="settings-about-title">Hariprasath LV Portfolio</h3><p className="settings-about-copy">An interactive portfolio inspired by macOS, iPadOS and iOS.</p>
    <div className="settings-group"><InfoRow label="Framework" value="React 19 · TypeScript 7"/><InfoRow label="Build" value="Vite 8 · Tailwind CSS 4"/><InfoRow label="Motion" value="Motion 14"/><InfoRow label="State" value="Zustand 5"/><InfoRow label="Icons" value="Lucide React"/></div>
  </section>
}

function InfoRow({label,value}:{label:string;value:string}) { return <div className="settings-info-row"><span>{label}</span><strong>{value}</strong></div> }

function DockRow({id,device,pinned,onRemove,onAdd}:{id:Application;device:Device;pinned?:boolean;onRemove?:()=>void;onAdd?:()=>void}) {
  const name=getAppPresentation(id,device!=='desktop').name
  return <div className="settings-app-row"><AppIcon id={id} handheld={device!=='desktop'}/><span>{name}</span>
    <button className="settings-inline-action" onClick={pinned?onRemove:onAdd} aria-label={pinned?'Remove '+name+' from Dock':'Add '+name+' to Dock'}>{pinned?'Remove':'Add'}</button>
  </div>
}

function CategoryList({onSelect,selected,compact=false}:{onSelect:(id:Category)=>void;selected?:Category;compact?:boolean}) {
  return <nav className="settings-category-list" aria-label="Settings categories">{categories.map(item=>{
    const Icon=item.Icon
    return <button key={item.id} className="settings-category-row" aria-current={selected===item.id?'page':undefined} onClick={()=>onSelect(item.id)}>
      <CategoryIcon category={item.id}/><span>{item.name}</span>{compact&&<ChevronRight size={16} aria-hidden="true"/>}
    </button>
  })}</nav>
}

export function Settings() {
  const {device}=useHome()
  const narrowTablet=useNarrowTablet()
  const compact=device==='mobile'||(device==='tablet'&&narrowTablet)
  const [selected,setSelected]=useState<Category>('profile')
  const [mobileDetail,setMobileDetail]=useState(false)

  useEffect(()=>{
    if(!compact||!mobileDetail)return
    const host=document.querySelector<HTMLElement>('[data-window-id="settings"]')
    const back=(event:Event)=>{event.preventDefault();setMobileDetail(false)}
    host?.addEventListener('portfolio:back',back)
    return()=>host?.removeEventListener('portfolio:back',back)
  },[compact,mobileDetail])

  function select(id:Category) { setSelected(id);if(compact)setMobileDetail(true) }
  const account=<button className="settings-account" onClick={()=>select('profile')}>
    <ProfileAvatar className="settings-account-avatar" alt=""/><span><strong>{profile.name}</strong><small>{profile.role}</small></span>
  </button>

  return <main className={'settings-page '+(compact?'settings-compact':'')}>
    {compact?mobileDetail?<>
      <header className="settings-mobile-header"><button onClick={()=>setMobileDetail(false)} aria-label="Back to Settings"><ArrowLeft size={20}/></button><h1>{categories.find(x=>x.id===selected)?.name}</h1></header>
      <SettingDetail category={selected} device={device}/>
    </>:<>
      <header className="settings-mobile-title"><h1>Settings</h1></header>
      {account}
      <CategoryList compact onSelect={select}/>
    </>:<div className="settings-layout">
      <aside className="settings-sidebar"><h1>Settings</h1>{account}<CategoryList selected={selected} onSelect={setSelected}/></aside>
      <section className="settings-content" aria-label={categories.find(x=>x.id===selected)?.name}>
        <header><CategoryIcon category={selected}/><h2>{categories.find(x=>x.id===selected)?.name}</h2></header>
        <SettingDetail category={selected} device={device}/>
      </section>
    </div>}
  </main>
}
