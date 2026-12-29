import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

const start = (saved = {}) => createRoot(document.getElementById('root')).render(<App saved={saved} />)
// Inside a Claude artifact, `claude.hot` gives back what a visitor typed after an update. Elsewhere it does not exist.
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start()
