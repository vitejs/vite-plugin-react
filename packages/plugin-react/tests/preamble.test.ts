import { getPreambleCode } from '@vitejs/react-common'
import { expect, test } from 'vitest'

test.each(['/app/', '/app$&/', '/app$$/'])(
  'preserves literal replacement characters in base %s',
  (base) => {
    expect(getPreambleCode(base)).toContain(`from "${base}@react-refresh";`)
  },
)
