import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'system' | 'light' | 'dark'

export const usePreferences = create(persist<{
  brightness: number
  setBrightness: (level:number)=>void
  reduceMotion: boolean
  setReduceMotion: (enabled:boolean)=>void
  theme: Theme
  setTheme: (theme: Theme) => void
}>((set) => ({
  brightness:100, setBrightness:level=>set({brightness:Math.max(0,Math.min(100,level))}),
  reduceMotion:false, setReduceMotion:enabled=>set({reduceMotion:enabled}),
  theme: 'system',
  setTheme: (theme) => set({ theme }),
}), { name: 'hariprasath-preferences' }))

