import { value } from './dep.js'

const path = require('node:path')

let topLevelOptional
try {
  topLevelOptional = require('./missing.js')
} catch {
  topLevelOptional = 'caught'
}

export function nested() {
  return require('./dep.js').value
}

export function optional() {
  try {
    return require('./missing.js')
  } catch {
    return 'caught'
  }
}

export function guarded() {
  return typeof require === 'function' ? require('./missing.js') : 'fallback'
}

export function nonLiteral(id) {
  try {
    return require(id)
  } catch (e) {
    return e.name
  }
}

export class Fields {
  dep = require('./dep.js').value
  static basename = require('node:path').basename('/static')
}

export const topLevel = {
  value,
  basename: path.basename('/ok'),
  topLevelOptional,
}
