import { Config, applyRole, inject } from "./index.js";
// lib/types/roles/design.js
/** Knowledge-work role plugin: design skills (ported from anthropics/knowledge-work-plugins). */
/** Cordis plugin identity; one identity per role keeps the Loader rows independent. */
const name = "skill-knowledge-work-design";
/**
* Register this role's knowledge-work skills.
* @param ctx - Context carrying the skill registry.
* @param config - Optional external assets directory for packaged applications.
*/
function apply(ctx, config = {}) {
	applyRole(ctx, config, "design");
}
export { Config, apply, inject, name };
