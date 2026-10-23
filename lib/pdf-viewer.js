import { Config, applyRole, inject } from "./index.js";
// lib/types/roles/pdf-viewer.js
/** Knowledge-work role plugin: pdf-viewer skills (ported from anthropics/knowledge-work-plugins). */
/** Cordis plugin identity; one identity per role keeps the Loader rows independent. */
const name = "skill-knowledge-work-pdf-viewer";
/**
* Register this role's knowledge-work skills.
* @param ctx - Context carrying the skill registry.
* @param config - Optional external assets directory for packaged applications.
*/
function apply(ctx, config = {}) {
	applyRole(ctx, config, "pdf-viewer");
}
export { Config, apply, inject, name };
