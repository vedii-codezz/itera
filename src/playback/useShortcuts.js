import { useEffect } from 'react'

// Where a key already means something else: typing, or a button's or select's own action.
function keyIsTaken(event) {
  const { target, key } = event
  if (!(target instanceof Element)) return false
  if (target.closest('select, textarea, [contenteditable], input:not([type="range"], [type="radio"])')) return true
  // Space clicks a focused button or link. Arrows change a focused radio.
  return key === ' ' ? Boolean(target.closest('button, a')) : target.matches('[type="radio"]')
}

/** Space plays or pauses, Left and Right step. */
export function useShortcuts({ isPlaying, play, pause, stepBack, stepForward }) {
  // On window, because after page load the focus is on the body.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || keyIsTaken(event)) return
      if (event.key === ' ') {
        if (!event.repeat) (isPlaying ? pause : play)()
      } else if (event.key === 'ArrowLeft') stepBack()
      else if (event.key === 'ArrowRight') stepForward()
      else return
      event.preventDefault() // no page scroll, and no second step from a focused slider
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isPlaying, play, pause, stepBack, stepForward])
}
