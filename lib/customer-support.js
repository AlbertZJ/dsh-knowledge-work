import { Config, applyRole, inject } from "./index.js";
// lib/types/roles/customer-support.js
/** Knowledge-work role plugin: customer-support skills (ported from anthropics/knowledge-work-plugins). */
/** Cordis plugin identity; one identity per role keeps the Loader rows independent. */
const name = "skill-knowledge-work-customer-support";
/**
* Register this role's knowledge-work skills.
* @param ctx - Context carrying the skill registry.
* @param config - Optional external assets directory for packaged applications.
*/
function apply(ctx, config = {}) {
	applyRole(ctx, config, "customer-support");
}
export { Config, apply, inject, name };
