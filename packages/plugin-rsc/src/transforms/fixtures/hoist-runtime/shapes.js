'use strict'
import { setup } from './setup'

export const obj = {
  async method(y) {
    'use server'
    return setup(y)
  },
}

export class C {
  static async method() {
    'use server'
  }
}

export const arrow = async () => {
  'use server'
}

export default async function action() {
  'use server'
}
