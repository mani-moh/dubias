import { execFileSync } from 'node:child_process'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const outdirIndex = process.argv.indexOf('--outdir')
const outdir = outdirIndex < 0 ? undefined : process.argv[outdirIndex + 1]
if (!outdir || outdir.startsWith('--')) throw new Error('Usage: bun run build:opencode-plugin --outdir <plugin-directory>')

const directory = resolve(outdir)
await mkdir(directory, { recursive: true })
const output = resolve(directory, 'dubias-detector.cjs')
execFileSync('bun', [
  'build', resolve(root, 'shared/opencode-plugin.ts'), '--outfile', output,
  '--target', 'browser', '--format', 'cjs', '--minify',
], { cwd: root, stdio: 'inherit' })
if ((await stat(output)).size === 0) throw new Error('The OpenCode scorer bundle is empty.')
const bundle = await readFile(output, 'utf8')
if (!bundle.includes('generateChallenges') || !bundle.includes('analyzeSharedOutputs')) {
  throw new Error('The OpenCode scorer bundle is missing required exports.')
}
console.log(`Built ${output}`)
