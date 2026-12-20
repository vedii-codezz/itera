import { useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router'
import AppShell from './components/AppShell.jsx'
import InputStudio from './components/InputStudio.jsx'
import ParticleOrb from './components/ParticleOrb.jsx'
import ParticleStage from './components/ParticleStage.jsx'
import StructureInput from './components/StructureInput.jsx'
import { presets } from './data/presets.js'
import { defaultInputs } from './data/structureInputs.js'
import { MAX_LANES, racers } from './engine/raceSession.js'
import { algorithms } from './engine/registry.js'
import AlgorithmLibrary, { AlgorithmDetail } from './views/AlgorithmLibrary.jsx'
import Landing from './views/Landing.jsx'
import NotFound from './views/NotFound.jsx'
import RaceMode from './views/RaceMode.jsx'
import Sketch from './views/Sketch.jsx'
import Splash from './views/Splash.jsx'
import Visualizer from './views/Visualizer.jsx'

export default function App() {
  // Held here, so that both survive moving between the Visualizer and Input Studio.
  const [algorithmId, setAlgorithmId] = useState(algorithms[0].id)
  const [input, setInput] = useState(presets[0])
  // One applied input for each kind that is not an array.
  const [structures, setStructures] = useState(defaultInputs)
  const setStructure = (kind, next) => setStructures((all) => ({ ...all, [kind]: next }))
  const [raceIds, setRaceIds] = useState(['bubble', 'merge', 'quick'])
  const navigate = useNavigate()

  const entry = algorithms.find((a) => a.id === algorithmId)
  const applied = () => {
    navigate('/visualizer')
    // The submit button is about to go: keep keyboard focus on the page.
    document.getElementById('main').focus()
  }
  const studio = (
    <div className="lab-width lab-page">
      <h1>Input Studio</h1>
      {entry.input ? (
        <StructureInput
          key={entry.input}
          kind={entry.input}
          applied={structures[entry.input]}
          onApply={(next) => {
            setStructure(entry.input, next)
            applied()
          }}
        />
      ) : (
        <InputStudio
          applied={input}
          entry={entry}
          onApply={(next) => {
            setInput(next)
            applied()
          }}
        />
      )}
    </div>
  )

  const openInVisualizer = (id) => {
    navigate(`/visualizer/${id}`)
    document.getElementById('main').focus()
  }
  // Adds a lane, in registry order, and opens Race Mode. With every lane taken, the last one gives way.
  const addToRace = (id) => {
    setRaceIds((ids) => {
      const next = ids.includes(id) ? ids : [...ids.slice(0, MAX_LANES - 1), id]
      return racers.map((a) => a.id).filter((other) => next.includes(other))
    })
    navigate('/race')
    document.getElementById('main').focus()
  }

  return (
    <>
      {/* Before the routes, so that the Splash page is drawn over it. */}
      <ParticleOrb />
      <Routes>
        {/* Outside the shell: nothing but the name is on the first screen. */}
        <Route path="/" element={<Splash />} />
        <Route element={<AppShell />}>
          <Route path="/home" element={<Landing />} />
          {['/visualizer', '/visualizer/:id'].map((path) => (
            <Route
              key={path}
              path={path}
              element={<Visualizer {...{ algorithmId, setAlgorithmId, input, setInput, structures, setStructure }} />}
            />
          ))}
          <Route path="/input" element={studio} />
          <Route
            path="/race"
            element={<RaceMode input={input} setInput={setInput} ids={raceIds} setIds={setRaceIds} />}
          />
          <Route path="/sketch" element={<Sketch />} />
          <Route path="/library" element={<AlgorithmLibrary />} />
          <Route
            path="/library/:id"
            element={<AlgorithmDetail onVisualize={openInVisualizer} onRace={addToRace} />}
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      {/* One canvas for the Splash and Landing pages. After the routes, so that their elements exist. */}
      <ParticleStage />
    </>
  )
}
