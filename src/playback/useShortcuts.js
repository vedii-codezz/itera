import { useEffect } from 'react'

// Where a key already means something else: typing, or a control's own action.
function keyIsTaken(event) {
  const { target, key } = event
  if (!(target instanceof Element)) return false
  if (target.closest('select, textarea, [contenteditable], input:not([type="range"], [type="radio"], [type="checkbox"])')) return true
  // Space clicks a focused button or link. A slider and a radio keep their arrows.
  if (key === ' ') return Boolean(target.closest('button, a, input[type="checkbox"]'))
  return key.startsWith('Arrow') && target.matches('[type="radio"], [type="range"]')
}

/** Space plays, pauses or replays; Left and Right step; R resets; E edits the input. */
export function useShortcuts({ isPlaying, done, play, pause, stepBack, stepForward, restart }, { onEdit } = {}) {
  // On window, because after page load the focus is on the body.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || keyIsTaken(event)) return
      if (document.querySelector('dialog[open]')) return
      const key = event.key.toLowerCase()
      if (key === ' ') {
        if (event.repeat) return event.preventDefault()
        if (done) restart()
        if (isPlaying) pause()
        else play()
      } else if (key === 'arrowleft') stepBack()
      else if (key === 'arrowright') stepForward()
      else if (key === 'r') restart()
      else if (key === 'e' && onEdit) onEdit()
      else return
      event.preventDefault() // no page scroll, and no letter typed into a dialog that just opened
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isPlaying, done, play, pause, stepBack, stepForward, restart, onEdit])
}
