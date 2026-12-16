import ReactDOM from 'react-dom/client'
import CloudShareApp from './components/CloudShareApp.jsx'
import './index.css'
import ThemeProvider from './context/ThemeProvider.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <CloudShareApp />
  </ThemeProvider>
)
