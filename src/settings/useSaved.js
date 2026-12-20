// The Library's bookmarks: an array of catalog IDs in localStorage.
import { useSyncExternalStore } from 'react'

const KEY = 'itera-v2-saved'
const listeners = new Set()

let memory = null // what was saved, when storage is unavailable
let raw
let parsed = []

// The same array until the stored text changes, as useSyncExternalStore needs.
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
      const stored = JSON.parse(text ?? '[]')
      parsed = Array.isArray(stored) ? stored : []
    } catch {
      parsed = []
    }
  }
  return parsed
}

export function toggleSaved(id) {
  const ids = read()
  memory = JSON.stringify(ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id])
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

/** @returns {string[]} the bookmarked IDs */
export const useSaved = () => useSyncExternalStore(subscribe, read)
