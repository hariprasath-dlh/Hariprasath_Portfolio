import { useEffect, useState } from 'react'

interface Battery extends EventTarget { readonly level: number }
type BatteryNavigator = Navigator & { getBattery?: () => Promise<Battery> }

const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export function useLocalMinute() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer: number
    function sync() {
      clearTimeout(timer)
      const date = new Date()
      setNow(date)
      timer = window.setTimeout(sync, 60000 - date.getTime() % 60000)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return now
}

export function useSystemInfo() {
  const now = useLocalMinute()
  const [battery, setBattery] = useState<number | null>(null)
  useEffect(() => {
    let active = true
    let manager: Battery | undefined
    function update() {
      const level = manager?.level
      setBattery(level !== undefined && level >= 0 && level <= 1 ? Math.round(level * 100) : null)
    }
    void (navigator as BatteryNavigator).getBattery?.().then(result => {
      if (!active) return
      manager = result
      update()
      manager.addEventListener('levelchange', update)
    }).catch(() => {})
    return () => {
      active = false
      manager?.removeEventListener('levelchange', update)
    }
  }, [])
  const parts = timeFormat.formatToParts(now)
  return { now, time: parts.filter(p => p.type !== 'dayPeriod').map(p => p.value).join('').trim(),
    period: parts.find(p => p.type === 'dayPeriod')?.value, date: dateFormat.format(now), battery }
}
