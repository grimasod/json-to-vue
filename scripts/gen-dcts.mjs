import { readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const typesDir = resolve(process.cwd(), 'dist/types')
const entries = await readdir(typesDir)

for (const file of entries) {
  if (!file.endsWith('.d.ts')) {
    continue
  }
  const source = await readFile(resolve(typesDir, file), 'utf8')
  const cjsSource = source.replace(/(from\s+['"]\.\/[^'"]+)\.js(['"])/g, '$1.cjs$2')
  const target = file.replace(/\.d\.ts$/, '.d.cts')
  await writeFile(resolve(typesDir, target), cjsSource, 'utf8')
}
