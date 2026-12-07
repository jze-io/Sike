import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// No StrictMode: the hero runs a one-shot intro timeline and autoplay,
// which is not idempotent under StrictMode's double effect invocation in dev.
createRoot(document.getElementById('root')!).render(<App />)
