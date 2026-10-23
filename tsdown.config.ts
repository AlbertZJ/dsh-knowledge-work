import { globSync } from 'node:fs'
import { basename } from 'node:path'
import { defineConfig } from 'tsdown'

/**
 * One entry per role, emitted beside `index.js` so the packaged asset URL
 * (`../assets/`) resolves from every entry. Role rows in `cordis.patch.yml`
 * name these subpaths, which is what makes each role an independently
 * switchable plugin row.
 */
const roles = globSync('lib/types/roles/*.js').map(path => basename(path, '.js')).sort()

export default defineConfig({
  entry: {
    index: 'lib/types/index.js',
    ...Object.fromEntries(roles.map(role => [role, `lib/types/roles/${role}.js`])),
  },
  outDir: 'lib',
  format: ['esm'],
  platform: 'node',
  target: 'es2024',
  fixedExtension: false,
  dts: false,
  clean: false,
})
