import { useSyncExternalStore } from 'react'

function detect() {
  const { innerWidth: width, innerHeight: height } = window
  const touchLandscape = matchMedia('(pointer: coarse) and (orientation: landscape)').matches
  if (width < 768 || (touchLandscape && height < 540)) return 'mobile'
  if (touchLandscape && height >= 768 && height <= 1024 && width <= 1440) return 'tablet'
  if (width === 1024 && height > width && matchMedia('(pointer: coarse)').matches) return 'tablet'
  return width < 1024 ? 'tablet' : 'desktop'
}

function subscribe(update: () => void) {
  const pointer = matchMedia('(pointer: coarse)')
  pointer.addEventListener('change', update)
  window.addEventListener('resize', update)
  return () => {
    pointer.removeEventListener('change', update)
    window.removeEventListener('resize', update)
  }
}

export const useDevice = () => useSyncExternalStore(subscribe, detect)
