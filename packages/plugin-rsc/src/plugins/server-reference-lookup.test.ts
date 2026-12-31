import fs from 'node:fs'
import path from 'node:path'
import { createServer, type RunnableDevEnvironment } from 'vite'
import { afterEach, describe, expect, it } from 'vitest'
import rsc from '../plugin'

describe('dev server reference export validation', () => {
  const tempDirs: string[] = []

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  function createTempRoot() {
    const cacheBase = path.resolve(
      import.meta.dirname,
      '../../node_modules/.cache',
    )
    fs.mkdirSync(cacheBase, { recursive: true })
    const root = fs.mkdtempSync(path.join(cacheBase, 'vite-rsc-1424-'))
    tempDirs.push(root)
    return root
  }

  it('rejects non-action exports on modules containing inline use server', async () => {
    const root = createTempRoot()

    fs.writeFileSync(
      path.join(root, 'mixed-actions.js'),
      [
        'export async function allowedAction() {',
        "  'use server'",
        "  return 'allowed-ok'",
        '}',
        'export async function plainHelper() {',
        "  return 'should-not-be-exposed'",
        '}',
      ].join('\n'),
    )

    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [rsc({ serverHandler: false })],
    })

    try {
      const rscEnv = server.environments.rsc as RunnableDevEnvironment
      const rscRuntime = (await rscEnv.runner.import(
        '@vitejs/plugin-rsc/rsc',
      )) as typeof import('../rsc/server.node')

      // Rejects non-action export even on an unrouted module loaded on demand
      await expect(
        rscRuntime.loadServerAction('/mixed-actions.js#plainHelper'),
      ).rejects.toThrow(
        "server reference not found '/mixed-actions.js#plainHelper'",
      )

      const mixedMod = await rscEnv.runner.import('/mixed-actions.js')
      const allowed = await rscRuntime.loadServerAction(
        mixedMod.allowedAction.$$id,
      )
      await expect(allowed()).resolves.toBe('allowed-ok')

      await expect(
        rscRuntime.loadServerAction('/mixed-actions.js#constructor'),
      ).rejects.toThrow(
        "server reference not found '/mixed-actions.js#constructor'",
      )

      await expect(
        rscRuntime.loadServerAction('/mixed-actions.js#toString'),
      ).rejects.toThrow(
        "server reference not found '/mixed-actions.js#toString'",
      )
    } finally {
      await server.close()
    }
  })

  it('supports default and aliased exports in top-level use server modules', async () => {
    const root = createTempRoot()

    fs.writeFileSync(
      path.join(root, 'top-level-actions.js'),
      [
        "'use server'",
        'export default async function defaultAction() {',
        "  return 'default-ok'",
        '}',
        'async function shared() {',
        "  return 'shared-ok'",
        '}',
        'export { shared as aliasA, shared as aliasB }',
      ].join('\n'),
    )

    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [rsc({ serverHandler: false })],
    })

    try {
      const rscEnv = server.environments.rsc as RunnableDevEnvironment
      const rscRuntime = (await rscEnv.runner.import(
        '@vitejs/plugin-rsc/rsc',
      )) as typeof import('../rsc/server.node')

      const def = await rscRuntime.loadServerAction(
        '/top-level-actions.js#default',
      )
      await expect(def()).resolves.toBe('default-ok')

      const aliasA = await rscRuntime.loadServerAction(
        '/top-level-actions.js#aliasA',
      )
      await expect(aliasA()).resolves.toBe('shared-ok')

      const aliasB = await rscRuntime.loadServerAction(
        '/top-level-actions.js#aliasB',
      )
      await expect(aliasB()).resolves.toBe('shared-ok')

      await expect(
        rscRuntime.loadServerAction('/top-level-actions.js#nonExistent'),
      ).rejects.toThrow(
        "server reference not found '/top-level-actions.js#nonExistent'",
      )
    } finally {
      await server.close()
    }
  })

  it('updates allowed export names after module invalidation (HMR)', async () => {
    const root = createTempRoot()
    const filePath = path.join(root, 'hmr-actions.js')

    fs.writeFileSync(
      filePath,
      [
        'export async function initialAction() {',
        "  'use server'",
        "  return 'initial-ok'",
        '}',
        'export async function plainHelper() {',
        "  return 'plain'",
        '}',
      ].join('\n'),
    )

    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [rsc({ serverHandler: false })],
    })

    try {
      const rscEnv = server.environments.rsc as RunnableDevEnvironment
      const rscRuntime = (await rscEnv.runner.import(
        '@vitejs/plugin-rsc/rsc',
      )) as typeof import('../rsc/server.node')
      const initialMod = await rscEnv.runner.import('/hmr-actions.js')
      const initialActionId: string = initialMod.initialAction.$$id

      const initial = await rscRuntime.loadServerAction(initialActionId)
      await expect(initial()).resolves.toBe('initial-ok')
      await expect(
        rscRuntime.loadServerAction('/hmr-actions.js#plainHelper'),
      ).rejects.toThrow(
        "server reference not found '/hmr-actions.js#plainHelper'",
      )

      // Edit module: add a new action and remove 'use server' from initialAction
      fs.writeFileSync(
        filePath,
        [
          'export async function initialAction() {',
          "  return 'no-longer-action'",
          '}',
          'export async function addedAction() {',
          "  'use server'",
          "  return 'added-ok'",
          '}',
          'export async function plainHelper() {',
          "  return 'plain'",
          '}',
        ].join('\n'),
      )

      const mod = rscEnv.moduleGraph.urlToModuleMap.get('/hmr-actions.js')
      expect(mod).toBeDefined()
      const invalidated = new Set<NonNullable<typeof mod>>()
      rscEnv.moduleGraph.invalidateModule(mod!, invalidated)
      for (const m of invalidated) {
        if (m.id) {
          const evalMod = rscEnv.runner.evaluatedModules.getModuleById(m.id)
          if (evalMod) {
            rscEnv.runner.evaluatedModules.invalidateModule(evalMod)
          }
        }
      }

      // Directly calling loadServerAction after invalidation refreshes exportNames
      await expect(
        rscRuntime.loadServerAction(initialActionId),
      ).rejects.toThrow(`server reference not found '${initialActionId}'`)

      const updatedMod = await rscEnv.runner.import('/hmr-actions.js')
      const addedActionId: string = updatedMod.addedAction.$$id

      const added = await rscRuntime.loadServerAction(addedActionId)
      await expect(added()).resolves.toBe('added-ok')

      // Edit module again: remove all 'use server' directives
      fs.writeFileSync(
        filePath,
        ['export async function plainHelper() {', "  return 'plain'", '}'].join(
          '\n',
        ),
      )

      const mod2 = rscEnv.moduleGraph.urlToModuleMap.get('/hmr-actions.js')
      expect(mod2).toBeDefined()
      const invalidated2 = new Set<NonNullable<typeof mod2>>()
      rscEnv.moduleGraph.invalidateModule(mod2!, invalidated2)
      for (const m of invalidated2) {
        if (m.id) {
          const evalMod = rscEnv.runner.evaluatedModules.getModuleById(m.id)
          if (evalMod) {
            rscEnv.runner.evaluatedModules.invalidateModule(evalMod)
          }
        }
      }

      await expect(rscRuntime.loadServerAction(addedActionId)).rejects.toThrow(
        "invalid server reference '/hmr-actions.js'",
      )
    } finally {
      await server.close()
    }
  })

  it('re-transforms in rsc when meta was populated by another environment', async () => {
    const root = createTempRoot()
    const filePath = path.join(root, 'ssr-first-actions.js')

    fs.writeFileSync(
      filePath,
      [
        "'use server'",
        'export async function actionA() {',
        "  return 'a-ok'",
        '}',
        'export async function actionB() {',
        "  return 'b-ok'",
        '}',
      ].join('\n'),
    )

    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [rsc({ serverHandler: false })],
    })

    try {
      // Populate shared serverReferences metadata from ssr while rsc has not
      // transformed this module yet.
      await server.environments.ssr!.transformRequest('/ssr-first-actions.js')

      // Edit the file on disk so actionB becomes a plain non-action helper.
      fs.writeFileSync(
        filePath,
        [
          'export async function actionA() {',
          "  'use server'",
          "  return 'a-inline-ok'",
          '}',
          'export async function actionB() {',
          "  return 'should-not-be-exposed'",
          '}',
        ].join('\n'),
      )

      const rscEnv = server.environments.rsc as RunnableDevEnvironment
      const rscRuntime = (await rscEnv.runner.import(
        '@vitejs/plugin-rsc/rsc',
      )) as typeof import('../rsc/server.node')

      await expect(
        rscRuntime.loadServerAction('/ssr-first-actions.js#actionB'),
      ).rejects.toThrow(
        "server reference not found '/ssr-first-actions.js#actionB'",
      )

      const mod = await rscEnv.runner.import('/ssr-first-actions.js')
      const actionA = await rscRuntime.loadServerAction(mod.actionA.$$id)
      await expect(actionA()).resolves.toBe('a-inline-ok')
    } finally {
      await server.close()
    }
  })
})
