import {createContext,useContext} from 'react'
import type {Application} from '../../data/registry'
import type {Device} from '../../state/layout'

export type HomeTools = {
  device:Device; editing:boolean; selected:Application|null
  activate:(id:Application)=>void; actions:(id?:Application)=>void
  overview:()=>void; notify:(message:string)=>void
}
export const HomeContext=createContext<HomeTools|null>(null)
export const useHome=()=>useContext(HomeContext)!
