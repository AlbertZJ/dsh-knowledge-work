import { Config, applyRole, inject } from "./index.js";
// lib/types/roles/product-management.js
/** Knowledge-work role plugin: product-management skills (ported from anthropics/knowledge-work-plugins). */
/** Cordis plugin identity; one identity per role keeps the Loader rows independent. */
const name = "skill-knowledge-work-product-management";
/**
* Register this role's knowledge-work skills.
* @param ctx - Context carrying the skill registry.
* @param config - Optional external assets directory for packaged applications.
*/
function apply(ctx, config = {}) {
	applyRole(ctx, config, "product-management");
}
export { Config, apply, inject, name };
