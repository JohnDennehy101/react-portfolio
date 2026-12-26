import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './scss/index.scss'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error("Root element '#root' not found in index.html")
}

createRoot(rootElement).render(
  import.meta.env.DEV ? (
    <StrictMode>
      <App />
    </StrictMode>
  ) : (
    <App />
  )
)
