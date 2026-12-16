import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import App from '../App.jsx'

vi.mock('../components/ShaderBackground.jsx', () => ({ default: () => null }))

test('the landing route renders its heading and both buttons', () => {
  const html = renderToString(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )
  expect(html).toMatch(/<h1[^>]*>Itera<\/h1>/)
  expect(html).toMatch(/href="\/visualizer"[^>]*>Open visualizer</)
  expect(html).toMatch(/href="\/library"[^>]*>Browse algorithms</)
})
