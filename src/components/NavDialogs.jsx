import { setSetting, useSettings } from '../settings/useSettings.js'
import Dialog from './Dialog.jsx'

const KEYS = [
  ['Space', 'Play, pause or replay'],
  ['Left / Right', 'Previous or next step'],
  ['R', 'Reset playback'],
  ['E', 'Edit input'],
  ['Esc', 'Close a dialog, or leave full screen'],
]
const SETTINGS = [
  ['solidBars', 'Solid bars'],
  ['showValues', 'Show bar values'],
  ['reduceMotion', 'Reduce motion'],
]

/** The Keys list or the Settings, as a dialog. `open` is 'keys', 'settings' or null. */
export default function NavDialogs({ open, onClose }) {
  const settings = useSettings()
  const checked = { ...settings, reduceMotion: settings.reducedMotion }
  if (open === 'keys') {
    return (
      <Dialog title="Keys" onClose={onClose}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {KEYS.map(([key, action]) => (
            <div key={key} className="contents">
              <dt className="font-mono">{key}</dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      </Dialog>
    )
  }
  if (open === 'settings') {
    return (
      <Dialog title="Settings" onClose={onClose}>
        {SETTINGS.map(([name, label]) => (
          <label key={name} className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={checked[name]}
              onChange={(event) => setSetting(name, event.target.checked)}
              className="size-5 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
            {label}
          </label>
        ))}
      </Dialog>
    )
  }
  return null
}
