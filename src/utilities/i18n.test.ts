import { beforeEach, describe, expect, it, vi } from 'vitest'

import { locPlural } from './i18n'

const getMessage = vi.fn((key: string, substitution?: string) => `${key}:${substitution}`)
let uiLanguage = 'en-US'

beforeEach(() => {
  getMessage.mockClear()
  vi.stubGlobal('chrome', { i18n: { getMessage, getUILanguage: () => uiLanguage } })
})

describe('locPlural', () => {
  it('uses the _one variant for a singular count', () => {
    uiLanguage = 'en-US'
    expect(locPlural('upload_items_uploaded', 1)).toBe('upload_items_uploaded_one:1')
  })

  it('uses the _other variant for zero and plural counts in English', () => {
    uiLanguage = 'en-US'
    expect(locPlural('upload_items_uploaded', 0)).toBe('upload_items_uploaded_other:0')
    expect(locPlural('upload_items_uploaded', 2)).toBe('upload_items_uploaded_other:2')
  })

  it("follows the UI language's plural rules", () => {
    uiLanguage = 'fr'
    expect(locPlural('sidebar_items_uploaded', 0)).toBe('sidebar_items_uploaded_one:0')
    uiLanguage = 'ja'
    expect(locPlural('sidebar_items_uploaded', 1)).toBe('sidebar_items_uploaded_other:1')
  })
})
