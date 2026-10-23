/** Knowledge-work role plugin: cowork-plugin-management skills (ported from anthropics/knowledge-work-plugins). */

import type { Context } from '@deepseek-ai/cordis'
import { applyRole, Config, inject, type Config as ConfigShape } from '../index.ts'

/** Cordis plugin identity; one identity per role keeps the Loader rows independent. */
export const name = 'skill-knowledge-work-cowork-plugin-management'
export { Config, inject }

/**
 * Register this role's knowledge-work skills.
 * @param ctx - Context carrying the skill registry.
 * @param config - Optional external assets directory for packaged applications.
 */
export function apply(ctx: Context, config: ConfigShape = {}): void {
  applyRole(ctx, config, 'cowork-plugin-management')
}
