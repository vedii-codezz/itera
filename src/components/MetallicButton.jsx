// The primary button, adapted from beui.dev's Metallic Button (MIT, https://github.com/starc007/ui-components).
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useHref, useLinkClickHandler } from 'react-router'
import { cn } from './cn.js'
import { hasFastWebGL, watchVisibility } from './particleRenderer.js'
import './MetallicButton.css'

const SPRING_PRESS = { type: 'spring', stiffness: 500, damping: 30, mass: 0.6 }

// Every size is at least 44px tall.
const SIZES = {
  sm: 'min-h-11 px-3 py-1 text-sm',
  md: 'min-h-11 px-5 py-1 text-sm',
  lg: 'min-h-12 px-6 py-2 text-base',
  icon: 'size-11',
}

/** Whether the element is on screen in a visible tab. Returns a ref for it, too. */
function useVisible() {
  const [visible, setVisible] = useState(true)
  const ref = useRef(null)
  useEffect(() => watchVisibility(ref.current, setVisible), [])
  return [ref, visible]
}

/**
 * A button, or with `to` a link that looks like one.
 *
 * @param {{to?: string, size?: 'sm'|'md'|'lg'|'icon', paused?: boolean, className?: string,
 *          children: import('react').ReactNode} & Object} props the rest goes to the element
 */
export default function MetallicButton({ to, ...props }) {
  return to === undefined ? <Surface as={motion.button} type="button" {...props} /> : <AsLink to={to} {...props} />
}

// The router's own way to build a link: a real href, and clicks handled without a reload.
function AsLink({ to, onClick, ...props }) {
  const href = useHref(to)
  const follow = useLinkClickHandler(to)
  const handleClick = (event) => {
    onClick?.(event)
    if (!event.defaultPrevented) follow(event)
  }
  return <Surface as={motion.a} href={href} onClick={handleClick} {...props} />
}

function Surface({ as: Element, size = 'md', paused = false, className, children, ...rest }) {
  const reduce = useReducedMotion()
  const [ref, visible] = useVisible()
  // Without a GPU, an animation that never ends is drawn in software and stalls playback.
  const flat = !hasFastWebGL()
  const still = flat || paused || Boolean(reduce) || !visible || rest.disabled

  return (
    <Element
      ref={ref}
      whileTap={reduce || rest.disabled ? undefined : { scale: 0.97 }}
      transition={SPRING_PRESS}
      data-paused={still ? 'true' : 'false'}
      data-flat={flat || undefined}
      className={cn(
        'metallic relative isolate inline-flex items-center justify-center overflow-hidden rounded-full',
        'font-semibold select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {/* The chrome rim, the reflection that crosses it, and the face that leaves 2px of both showing. */}
      <span aria-hidden="true" className="metallic__rim" />
      <span aria-hidden="true" className="metallic__reflection" />
      <span aria-hidden="true" className="metallic__face" />
      <span className="metallic__label">{children}</span>
    </Element>
  )
}
