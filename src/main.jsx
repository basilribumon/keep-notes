import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Add these two imports:
import { NotesProvider } from './context/NotesContext.jsx'
import 'react-toastify/dist/ReactToastify.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Wrap App inside NotesProvider */}
    <NotesProvider>
      <App />
    </NotesProvider>
  </StrictMode>,
)