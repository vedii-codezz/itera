import { useEffect } from 'react'
import { Link } from 'react-router'

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const HOME_LINKS = [
  ['/', 'Back to the start'],
  ['/home', 'Go to the home page'],
]

/** For an unknown address. The Algorithm Library passes its own wording for an unknown id. */
export default function NotFound({
  title = 'Page not found',
  message = 'There is no page at this address.',
  links = HOME_LINKS,
}) {
  useEffect(() => {
    const before = document.title
    document.title = 'Not found'
    return () => {
      document.title = before
    }
  }, [])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-4">
      <h1 className="font-display text-2xl font-semibold text-text">{title}</h1>
      <p>{message}</p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {links.map(([to, name]) => (
          <li key={to}>
            <Link to={to} className={`underline underline-offset-4 ${ring}`}>
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
