import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { createApi } from './api/index.js'
import App from './App.jsx'
import { PlannerProvider } from './context/PlannerProvider.jsx'
import './styles/index.css'

const api = createApi()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <PlannerProvider api={api}>
        <App />
      </PlannerProvider>
    </BrowserRouter>
  </StrictMode>,
)
