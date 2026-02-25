import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const Main = () => {
  const [route, setRoute] = React.useState('landing')

  return (
    <React.StrictMode>
      {route === 'landing' && <App.LandingPage onNavigate={setRoute} />}
      {route === 'candidate' && <App.CandidatePortal onNavigate={setRoute} />}
      {route === 'evaluator' && <App.EvaluatorDashboard onNavigate={setRoute} />}
      {route !== 'landing' && route !== 'candidate' && route !== 'evaluator' && <App.LandingPage onNavigate={setRoute} />}
    </React.StrictMode>
  )
}

// Ensure we handle the default export of App.jsx properly
// The App.jsx provided seems to have LandingPage, CandidatePortal, EvaluatorDashboard as independent components.
// We will need to slightly modify App.jsx later, or assume they are exported. 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
