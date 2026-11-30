import { useEffect, useState } from 'react'

export function useBootProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    let completed = 0
    let frame = 0
    const fonts = ['700 1em "Space Grotesk"', '800 1em "Barlow Condensed"']
    for (const font of fonts) {
      // A failed face settles onto the local fallback stack.
      document.fonts.load(font).then(() => completed++, () => completed++)
    }
    let start: number | undefined
    let shown = 0
    let previous = 0
    function tick(now: number) {
      if (start === undefined) {
        start = now
        previous = now
      }
      const elapsed = Math.min(1, (now - start) / 2200)
      const target = Math.min(completed / fonts.length, elapsed) * 100
      shown = Math.min(target, shown + (now - previous) * 0.07)
      previous = now
      setProgress(Math.floor(shown))
      if (shown < 100) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])
  return progress
}
