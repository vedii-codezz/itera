import { useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router'
import AppShell from './components/AppShell.jsx'
import InputStudio from './components/InputStudio.jsx'
import { presets } from './data/presets.js'
import { algorithms } from './engine/registry.js'
import Landing from './views/Landing.jsx'
import RaceMode from './views/RaceMode.jsx'
import Sketch from './views/Sketch.jsx'
import Splash from './views/Splash.jsx'
import Visualizer from './views/Visualizer.jsx'

export default function App() {
  // Held here, so that both survive moving between the Visualizer and Input Studio.
  const [algorithmId, setAlgorithmId] = useState(algorithms[0].id)
  const [input, setInput] = useState(presets[0])
  const navigate = useNavigate()

  const studio = (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4">
      <h1 className="text-2xl font-semibold">Input Studio</h1>
      <InputStudio
        applied={input}
        entry={algorithms.find((a) => a.id === algorithmId)}
        onApply={(next) => {
          setInput(next)
          navigate('/visualizer')
          // The submit button is about to go: keep keyboard focus on the page.
          document.getElementById('main').focus()
        }}
      />
    </div>
  )

  return (
    <Routes>
      {/* Outside the shell: nothing but the name is on the first screen. */}
      <Route path="/" element={<Splash />} />
      <Route element={<AppShell />}>
        <Route path="/home" element={<Landing />} />
        <Route
          path="/visualizer"
          element={<Visualizer {...{ algorithmId, setAlgorithmId, input, setInput }} />}
        />
        <Route path="/input" element={studio} />
        <Route path="/race" element={<RaceMode input={input} setInput={setInput} />} />
        <Route path="/sketch" element={<Sketch />} />
        {/* Placeholder until the Algorithm Library (M3) exists. */}
        <Route path="/library" element={<p className="p-6">Algorithm Library: coming soon.</p>} />
      </Route>
    </Routes>
  )
}
