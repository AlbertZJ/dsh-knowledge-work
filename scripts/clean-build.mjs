// Remove the intermediate tsc output; only the bundled entries in lib/*.js ship.
import { rm } from 'node:fs/promises'

await rm(new URL('../lib/types/', import.meta.url), { recursive: true, force: true })
