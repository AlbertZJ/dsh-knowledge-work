# Attribution

The skill folders under `assets/` are ported from the open-source repository
[anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins)
(cloned 2026-10-23; upstream `master` at commit `33d3dea41a34`, 2026-10-21), licensed
under the [Apache License 2.0](kwp-LICENSE.txt).

## What was carried over

Unchanged except directory grouping by source plugin:

- Every upstream `<plugin>/skills/<skill>/` folder for the seventeen first-party
  plugins, including `SKILL.md` and any `references/`, `scripts/`, or template
  assets the skill ships.
- Every upstream `partner-built/<partner>/skills/<skill>/` folder, flattened to
  `assets/<partner>/<skill>/` here. The partner `LICENSE` and `CONNECTORS.md`
  files are copied beside them; each partner keeps its own license (MIT for
  Apollo, brand-voice, Slack, and Zoom; Apache-2.0 for Common Room).
- 252 `SKILL.md` files in total. Of those, 225 are top-level skill folders that
  the skill registry exposes; the remaining 27 are platform-specific
  sub-documents nested inside skills such as `zoom-plugin/meeting-sdk/` and stay
  reachable through the relative links in their parent skill.

## Runtime adaptations

- Upstream keeps `productivity/skills/dashboard.html` outside any skill folder,
  while this package exposes each skill folder as its resource directory. A copy
  of `dashboard.html` therefore also sits inside `productivity/start/` and
  `productivity/task-management/`, and those two `SKILL.md` files point at the
  sibling copy instead of `${CLAUDE_PLUGIN_ROOT}/skills/dashboard.html`.
- Flattening removes the `skills/` level, so links from a top-level `SKILL.md`
  to the plugin root lose one `../`. The four Zoom skills that linked to
  `../../CONNECTORS.md` now link to `../CONNECTORS.md`; relative links between
  skills and their own sub-documents keep working.

## What was not carried over

- `.mcp.json` connector definitions (their OAuth client registrations belong to
  Anthropic's hosted services or the partner; wire your own MCP connections in
  dsh instead).
- Slash commands, sub-agent definitions, and plugin settings, which have no dsh
  skill-registry equivalent here.
- The upstream root `LICENSE` file is preserved as `kwp-LICENSE.txt`.

The imported English skill documents are not translated; `README.zh.md` is the
Chinese guide for this package, not for the upstream skill bodies.

## Licensing of this repository

- The plugin code (`src/`, `scripts/`, `lib/`, `cordis.patch.yml`) is MIT, see
  [LICENSE](LICENSE).
- The copied skill assets under `assets/` remain Apache-2.0 (first-party) or
  their partner license (partner-built), see above.

Skill bodies reference connectors (Slack, HubSpot, Apollo, Common Room, Zoom, …)
but are written to degrade gracefully: their own text directs the model to work
from uploaded files and to say plainly which tools answered and which did not.
The partner-built rows need their vendor connector; without it those skills can
describe the workflow but cannot read or write partner data.
