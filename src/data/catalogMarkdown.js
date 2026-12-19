import { CATEGORIES, catalog, SUBCATEGORIES } from './catalog.js'

const HEADER = `# Itera: DSA catalog

Made from \`src/data/catalog.js\`; a test fails if the two differ. To rebuild:

    node -e "import('./src/data/catalogMarkdown.js').then((m) => require('fs').writeFileSync('docs/CATALOG.md', m.catalogMarkdown()))"

Status: **visualized** runs in the Visualizer, **sketch** is covered by an Approach Sketch pattern,
**planned** has a page only. Times are best / average / worst; for a data structure they are for the
operation named in the idea. An entry that belongs to two categories is listed once, under its first.
`

const row = (e) => {
  const notes = e.stable === undefined ? '' : ` (${e.stable ? 'stable' : 'not stable'}, ${e.inPlace ? 'in place' : 'not in place'})`
  const time = [e.time.best, e.time.average, e.time.worst].join(' / ')
  const cells = [e.name, e.status, e.difficulty, `${e.idea}${notes}`, time, e.space, e.prerequisites.join(', '), e.problems.join('; ')]
  return `| ${cells.map((c) => c.replaceAll('|', '\\|')).join(' | ')} |`
}

const table = (entries) =>
  ['| Name | Status | Level | Idea | Time | Space | Prerequisites | Practice |', '|---|---|---|---|---|---|---|---|', ...entries.map(row)].join('\n')

export function catalogMarkdown() {
  const sections = CATEGORIES.map((category) => {
    const own = catalog.filter((e) => e.category === category)
    const subs = SUBCATEGORIES[category]
    const body = subs
      ? subs.map((sub) => `### ${sub}\n\n${table(own.filter((e) => e.subcategory === sub))}`).join('\n\n')
      : table(own)
    return `## ${category}\n\n${body}`
  })
  return `${HEADER}\n${sections.join('\n\n')}\n`
}
