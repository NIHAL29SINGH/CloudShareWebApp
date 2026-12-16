import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import {ClerkProvider} from "@clerk/clerk-react";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

ReactDOM.createRoot(document.getElementById('root')).render(
  <ClerkProvider
    publishableKey={clerkPubKey}
    appearance={{
      variables: {
        colorPrimary: '#6657e8',
        colorBackground: '#ffffff',
        colorText: '#1d1b32',
        colorInputBackground: '#f7f6fc',
        colorInputText: '#1d1b32',
        borderRadius: '1rem',
        fontFamily: 'Urbanist, sans-serif',
      },
      elements: {
        card: 'shadow-2xl border border-violet-100 rounded-3xl',
        headerTitle: 'font-bold tracking-tight',
        headerSubtitle: 'text-slate-500',
        formFieldInput: 'rounded-xl border-slate-200 focus:border-violet-400 focus:ring-violet-200',
        formButtonPrimary: 'rounded-xl shadow-lg shadow-violet-500/20 hover:bg-violet-700',
        socialButtonsBlockButton: 'rounded-xl border-slate-200 hover:bg-violet-50',
        footerActionLink: 'text-violet-700 hover:text-violet-900',
      },
    }}
  >
    <App />
  </ClerkProvider>
)
