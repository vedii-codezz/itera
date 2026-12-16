import { Route, Routes } from 'react-router'
import Landing from './views/Landing.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      {/* Placeholders until the Visualizer (M2) and Algorithm Library (M3) exist. */}
      <Route path="/visualizer" element={<p className="p-6">Visualizer: coming soon.</p>} />
      <Route path="/library" element={<p className="p-6">Algorithm Library: coming soon.</p>} />
    </Routes>
  )
}
