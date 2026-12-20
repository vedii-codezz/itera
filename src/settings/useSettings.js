// Display settings of the inner screens, kept in localStorage.
import { useSyncExternalStore } from 'react'

const KEY = 'itera-settings'
/** `reduceMotion: null` means: as the device says. */
const DEFAULTS = Object.freeze({ solidBars: false, showValues: true, reduceMotion: null })
const listeners = new Set()

let memory = null // what was chosen, when storage is unavailable
let raw
let parsed = DEFAULTS

// The same object until the stored text changes, as useSyncExternalStore needs.
function read() {
  let text = memory
  try {
    text = localStorage.getItem(KEY) ?? memory
  } catch {
    // Storage is unavailable: the choice in memory stands.
  }
  if (text !== raw) {
    raw = text
    try {
      parsed = { ...DEFAULTS, ...JSON.parse(text ?? '{}') }
    } catch {
      parsed = DEFAULTS
    }
  }
  return parsed
}

export function setSetting(name, value) {
  memory = JSON.stringify({ ...read(), [name]: value })
  try {
    localStorage.setItem(KEY, memory)
  } catch {
    // Kept in memory only.
  }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const query = '(prefers-reduced-motion: reduce)'
const subscribeDevice = (listener) => {
  const media = window.matchMedia?.(query)
  media?.addEventListener('change', listener)
  return () => media?.removeEventListener('change', listener)
}
const deviceReduces = () => Boolean(window.matchMedia?.(query).matches)

/** @returns {{solidBars: boolean, showValues: boolean, reducedMotion: boolean}} */
export function useSettings() {
  const { solidBars, showValues, reduceMotion } = useSyncExternalStore(subscribe, read)
  const device = useSyncExternalStore(subscribeDevice, deviceReduces)
  return { solidBars, showValues, reducedMotion: reduceMotion ?? device }
}
