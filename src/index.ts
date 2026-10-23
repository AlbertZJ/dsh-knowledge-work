/** Bundled knowledge-work skills ported from anthropics/knowledge-work-plugins (Apache-2.0). */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { isAbsolute, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { BUNDLED_SKILL_RANK, type SkillCandidate, type SkillProvider } from '@deepseek-ai/dsh-skill'
import { parse as parseYaml } from 'yaml'

/** Cordis plugin identity. */
export const name = 'skill-knowledge-work'
/** Registry used by the bundled provider. */
export const inject = ['skills']

/** Knowledge-work skill resource location. */
export interface Config {
  /** Absolute assets directory containing `<plugin>/<skill>/SKILL.md` folders; defaults to packaged assets. */
  assetRoot?: string
}

/** Validated resource configuration. */
export const Config: z<Config> = z.object({
  assetRoot: z.string().min(1),
})

/** One discovered skill folder. */
interface DiscoveredSkill {
  /** Source plugin directory name (e.g. `sales`). */
  readonly plugin: string
  /** Skill folder name; kebab-case as shipped upstream. */
  readonly skillName: string
  /** Absolute skill directory. */
  readonly directory: string
  /** Absolute SKILL.md path. */
  readonly path: string
}

function parseSkill(raw: string, path: string): { description: string; content: string } {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (frontmatter?.[1] === undefined) throw new Error(`skill-knowledge-work: ${path} has no YAML frontmatter`)
  const metadata: unknown = parseYaml(frontmatter[1])
  const description = typeof metadata === 'object' && metadata !== null && 'description' in metadata
    ? metadata.description : undefined
  if (typeof description !== 'string' || description.length === 0) throw new Error(`skill-knowledge-work: ${path} has no description`)
  return { description, content: raw.slice(frontmatter[0].length).trim() }
}

/**
 * Discover every `<plugin>/<skill>/SKILL.md` folder under the asset root.
 * @param assetRoot - Absolute assets directory.
 * @returns Discovered skills in directory order.
 */
function discoverSkills(assetRoot: string): DiscoveredSkill[] {
  const discovered: DiscoveredSkill[] = []
  for (const plugin of readdirSync(assetRoot).sort()) {
    const pluginDirectory = join(assetRoot, plugin)
    if (!statSync(pluginDirectory).isDirectory()) continue
    for (const skillName of readdirSync(pluginDirectory).sort()) {
      const directory = join(pluginDirectory, skillName)
      const path = join(directory, 'SKILL.md')
      if (!statSync(directory).isDirectory() || !existsSync(path)) continue
      discovered.push({ plugin, skillName, directory, path })
    }
  }
  if (discovered.length === 0) throw new Error(`skill-knowledge-work: no skills under ${assetRoot}`)
  return discovered
}

/**
 * Upstream plugin directories packaged under `assets/`.
 *
 * The first seventeen are anthropics/knowledge-work-plugins' first-party role
 * plugins; the last five are its `partner-built/` plugins, kept in their own
 * rows because each one needs that partner's connector.
 */
export const ROLES = [
  'bio-research', 'cowork-plugin-management', 'customer-support', 'data', 'design',
  'engineering', 'enterprise-search', 'finance', 'human-resources', 'legal', 'marketing',
  'operations', 'pdf-viewer', 'productivity', 'product-management', 'sales', 'small-business',
  'apollo', 'brand-voice', 'common-room', 'slack', 'zoom-plugin',
] as const

/** One packaged upstream plugin directory. */
export type Role = typeof ROLES[number]

function assetRootOf(config: Config): string {
  const assetRoot = config.assetRoot ?? fileURLToPath(new URL('../assets/', import.meta.url))
  if (!isAbsolute(assetRoot)) throw new Error('skill-knowledge-work: assetRoot must be an absolute directory')
  return assetRoot
}

/**
 * Build the skill candidates one provider offers.
 *
 * Collision names are computed over every packaged role, not only the roles this
 * provider registers: splitting the catalog into per-role providers must not
 * rename a skill when a neighbouring role is switched off.
 * @param assetRoot - Absolute assets directory.
 * @param roles - Upstream plugin directories this provider registers.
 * @param providerName - Registry name recorded on every candidate.
 * @returns Candidates in discovery order.
 */
function candidatesOf(assetRoot: string, roles: readonly string[], providerName: string): SkillCandidate[] {
  const discovered = discoverSkills(assetRoot)
  const counts = new Map<string, number>()
  for (const { skillName } of discovered) counts.set(skillName, (counts.get(skillName) ?? 0) + 1)
  const selected = discovered.filter(({ plugin }) => roles.includes(plugin))
  if (selected.length === 0) throw new Error(`skill-knowledge-work: no skills under ${roles.join(', ')}`)
  return selected.map(({ plugin, skillName, directory, path }) => {
    const { description } = parseSkill(readFileSync(path, 'utf8'), path)
    const name = (counts.get(skillName) ?? 0) > 1 ? `${plugin}-${skillName}` : skillName
    return {
      name, description,
      invocation: { modelInvocable: true, userInvocable: true },
      provider: providerName, source: 'bundled', rank: BUNDLED_SKILL_RANK,
      resourceBase: { kind: 'directory', path: directory.split(sep).join('/') }, locator: path,
    }
  })
}

/** Register one provider serving `candidates`. */
function register(ctx: Context, providerName: string, candidates: readonly SkillCandidate[]): void {
  const provider: SkillProvider = {
    name: providerName,
    list: () => Promise.resolve([...candidates]),
    async get(candidate, options) {
      const { rank: _rank, locator, ...summary } = candidate
      const raw = await readFile(locator as string, { encoding: 'utf8', signal: options.signal })
      const content = parseSkill(raw, locator as string).content
      return { ...summary, content }
    },
  }
  ctx.skills.registerProvider(() => provider)
}

/** Registry name of the provider serving one role. */
export function providerNameOf(role: Role): string {
  return `dsh-knowledge-work-${role}`
}

/**
 * Register one role's skills, so the profile can switch roles independently.
 * @param ctx - Context carrying the skill registry.
 * @param config - Optional external assets directory for packaged applications.
 * @param role - Upstream plugin directory to serve.
 */
export function applyRole(ctx: Context, config: Config, role: Role): void {
  const providerName = providerNameOf(role)
  register(ctx, providerName, candidatesOf(assetRootOf(config), [role], providerName))
}

/**
 * Register the ported knowledge-work skills with the skill registry.
 * @param ctx - Context carrying the skill registry.
 * @param config - Optional external assets directory for packaged applications.
 */
export function apply(ctx: Context, config: Config = {}): void {
  register(ctx, 'dsh-knowledge-work', candidatesOf(assetRootOf(config), ROLES, 'dsh-knowledge-work'))
}
