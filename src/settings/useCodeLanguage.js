// The language chosen in the code panel, in localStorage.
import { useSyncExternalStore } from 'react'
import { LANGUAGES } from '../data/codeLanguages.js'

const KEY = 'itera-code-language'
const listeners = new Set()

let memory = null // what was chosen, when storage is unavailable

// A stored id that is no longer a language reads as the default.
function read() {
  let id = memory
  try {
    id = localStorage.getItem(KEY) ?? memory
  } catch {
    // Storage is unavailable: the choice in memory stands.
  }
  return LANGUAGES.some((language) => language.id === id) ? id : LANGUAGES[0].id
}

export function setCodeLanguage(id) {
  memory = id
  try {
    localStorage.setItem(KEY, id)
  } catch {
    // Kept in memory only.
  }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** @returns {[string, (id: string) => void]} */
export function useCodeLanguage() {
  return [useSyncExternalStore(subscribe, read, () => LANGUAGES[0].id), setCodeLanguage]
}
