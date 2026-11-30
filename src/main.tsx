import { createRoot } from 'react-dom/client'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-400.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import './styles/global.css'
import { Startup } from './components/Startup'
import { usePreferences } from './state/preferences'

function App() {
  const theme = usePreferences(state => state.theme)
  const brightness=usePreferences(state=>state.brightness)
  const reduceMotion=usePreferences(state=>state.reduceMotion)
  return <div data-theme={theme} data-reduce-motion={reduceMotion||undefined} style={{"--dim":(100-brightness)*0.0065} as React.CSSProperties}><Startup /><div className="screen-dim" aria-hidden="true"/></div>
}

createRoot(document.getElementById('root')!).render(<App />)

