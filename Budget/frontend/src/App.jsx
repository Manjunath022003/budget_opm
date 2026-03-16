import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Landing from './components/Landing'
import BudgetApp from './components/BudgetApp'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<BudgetApp />} />
      </Routes>
    </Router>
  )
}

export default App
