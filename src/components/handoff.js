// Whether /home was just opened from the Splash page, for its entrance. A module variable, not router
// state: a reload or a later visit must not replay it.

const FRESH_MS = 1500
let at = -Infinity

export const markEntrance = () => (at = performance.now())
export const isEntering = () => performance.now() - at < FRESH_MS
/** The Splash page is being left: its orb lets go. */
export const LEAVE_EVENT = 'itera:leave-splash'
/** Ends the entrance at once, everywhere that takes part in it. */
export const SKIP_EVENT = 'itera:skip-entrance'
