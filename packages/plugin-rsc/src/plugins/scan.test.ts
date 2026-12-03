import * as esModuleLexer from 'es-module-lexer'
import { beforeAll, describe, expect, it } from 'vitest'
import { transformScanBuildStrip } from './scan'

describe(transformScanBuildStrip, () => {
  beforeAll(async () => {
    await esModuleLexer.init
  })

  it('basic', async () => {
    const input = `\
import { a } from "a";
import "b";
import(String("c"))
import.meta.glob("d", {
  query: "?e",
})
import.meta.globee("d", { query: "?e" })
export default "foo";
`
    expect(await transformScanBuildStrip(input)).toMatchInlineSnapshot(`
      "import "a";
      import "b";
      console.log(import.meta.glob("d", {
        query: "?e",
      }));
      "
    `)
  })

  it.each(['"./debug.js"', '`./debug.js`', '"./c*d.js"'])(
    'preserves control flow around import(%s)',
    async (specifier) => {
      const input = `if (import.meta.env.DEV) import(${specifier})`
      expect(await transformScanBuildStrip(input)).toBe(input)
    },
  )

  it('skips template literal glob imports', async () => {
    const input = `\
import "./static.js";
import(/* @vite-ignore */ \`file://\${path}\`)
import(\`\${file}?v=\${version}\`)
import(\`./locales/\${locale}.js\`)
`
    expect(await transformScanBuildStrip(input)).toMatchInlineSnapshot(`
      "import "./static.js";
      "
    `)
  })
})
