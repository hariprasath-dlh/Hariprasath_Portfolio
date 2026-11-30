import resumeUrl from '../../resume.pdf'

/** Open the bundled resume directly in the browser's native PDF viewer. */
export function openResume() {
  window.open(resumeUrl, '_blank', 'noopener,noreferrer')
}

export { resumeUrl }
