/**
 * Repository self-check. Runs with plain Node and no dependencies:
 *
 *   node scripts/verify.mjs
 *
 * It cross-checks the role list, the built entries, the locale files, the
 * bundle patch, and the copied upstream assets, so a partial re-sync cannot
 * silently ship a role that the patch, the registry, or the locale never sees.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const failures = []

function fail(message) {
  failures.push(message)
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

const manifest = readJson(join(root, 'package.json'))
const source = readFileSync(join(root, 'src/index.ts'), 'utf8')

const rolesBlock = /export const ROLES = \[([\s\S]*?)\] as const/u.exec(source)
if (rolesBlock === null) {
  console.error('verify: src/index.ts: cannot find the ROLES array')
  process.exit(1)
}
const roles = [...rolesBlock[1].matchAll(/'([^']+)'/gu)].map(match => match[1])

// --- role list -----------------------------------------------------------------
if (roles.length !== 22) fail(`expected 22 roles, found ${roles.length}`)
if (new Set(roles).size !== roles.length) fail('ROLES contains duplicates')

// --- manifest ------------------------------------------------------------------
if (manifest.engines?.dsh === undefined) fail('package.json: engines.dsh is missing')
if (manifest.dsh?.bundle?.patch !== './cordis.patch.yml') fail('package.json: dsh.bundle.patch must point at ./cordis.patch.yml')
const exportKeys = Object.keys(manifest.exports ?? {})
for (const key of ['.', './*', './*/locale/en.json', './*/locale/zh.json', './locale/*.json']) {
  if (!exportKeys.includes(key)) fail(`package.json: exports is missing ${key}`)
}
if (manifest.dependencies?.yaml === undefined) fail('package.json: yaml must stay a runtime dependency')

// --- per-role files ------------------------------------------------------------
for (const role of roles) {
  for (const path of [`src/roles/${role}.ts`, `lib/${role}.js`, `locale/${role}/en.json`, `locale/${role}/zh.json`]) {
    if (!existsSync(join(root, path))) fail(`missing ${path} (role ${role})`)
  }
  for (const language of ['en', 'zh']) {
    const path = join(root, `locale/${role}/${language}.json`)
    if (!existsSync(path)) continue
    const meta = readJson(path).meta
    if (typeof meta?.title !== 'string' || meta.title.trim() === '') fail(`${path}: meta.title is missing`)
    if (typeof meta?.description !== 'string' || meta.description.trim() === '') fail(`${path}: meta.description is missing`)
  }
}

// --- bundle patch rows ---------------------------------------------------------
const patch = readFileSync(join(root, 'cordis.patch.yml'), 'utf8')
const rows = [...patch.matchAll(/- id: (\S+)\n\s+name: '?([^'\n]+)'?/gu)]
  .map(match => ({ id: match[1], name: match[2] }))
  .filter(row => row.name !== 'cordis:group')
const expected = roles.map(role => ({ id: `dsh-knowledge-work-${role}`, name: `dsh-knowledge-work/${role}` }))
const byId = (a, b) => a.id.localeCompare(b.id)
if (JSON.stringify([...rows].sort(byId)) !== JSON.stringify([...expected].sort(byId))) {
  fail(`cordis.patch.yml rows do not match ROLES\n  found:    ${JSON.stringify(rows)}\n  expected: ${JSON.stringify(expected)}`)
}
if (new Set(rows.map(row => row.id)).size !== rows.length) fail('cordis.patch.yml contains duplicate row ids')

// --- packaged assets -----------------------------------------------------------
const assetRoot = join(root, 'assets')
let skillFiles = 0
let topLevelSkills = 0

function countSkillFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) countSkillFiles(path)
    else if (entry.name === 'SKILL.md' && entry.isFile()) skillFiles += 1
  }
}

for (const plugin of readdirSync(assetRoot).sort()) {
  const pluginDirectory = join(assetRoot, plugin)
  if (!statSync(pluginDirectory).isDirectory()) continue
  for (const skill of readdirSync(pluginDirectory).sort()) {
    const directory = join(pluginDirectory, skill)
    if (!statSync(directory).isDirectory()) continue
    countSkillFiles(directory)
    const skillPath = join(directory, 'SKILL.md')
    if (!existsSync(skillPath)) continue
    topLevelSkills += 1
    const raw = readFileSync(skillPath, 'utf8')
    if (!/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/u.test(raw)) fail(`${skillPath}: missing YAML frontmatter`)
    else if (!/\ndescription:/u.test(raw.slice(0, raw.indexOf('\n---')))) fail(`${skillPath}: frontmatter has no description`)
  }
}
if (skillFiles !== 252) fail(`expected 252 SKILL.md files, found ${skillFiles}`)
if (topLevelSkills !== 225) fail(`expected 225 top-level skills, found ${topLevelSkills}`)

// --- package self-resolution ---------------------------------------------------
for (const specifier of [
  'dsh-knowledge-work',
  ...roles.map(role => `dsh-knowledge-work/${role}`),
  'dsh-knowledge-work/locale/en.json',
  'dsh-knowledge-work/locale/zh.json',
  ...roles.map(role => `dsh-knowledge-work/${role}/locale/en.json`),
]) {
  let target
  try {
    target = fileURLToPath(import.meta.resolve(specifier))
  } catch (error) {
    fail(`cannot resolve ${specifier}: ${String(error)}`)
    continue
  }
  if (!existsSync(target)) fail(`${specifier} resolves to a missing file: ${target}`)
}

report()

function report() {
  if (failures.length > 0) {
    console.error(`verify: ${failures.length} problem(s)`)
    for (const message of failures) console.error(`  - ${message}`)
    process.exit(1)
  }
  console.log(`verify: ok — ${roles.length} roles, ${topLevelSkills} skills (${skillFiles} SKILL.md), locale and patch in sync`)
}
