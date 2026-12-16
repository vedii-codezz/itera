import { Route, Routes } from 'react-router'
import Landing from './views/Landing.jsx'
import Visualizer from './views/Visualizer.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/visualizer" element={<Visualizer />} />
      {/* Placeholder until the Algorithm Library (M3) exists. */}
      <Route path="/library" element={<p className="p-6">Algorithm Library: coming soon.</p>} />
    </Routes>
  )
}
