import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

type Messages = Record<string, { description?: string; message: string }>

const localesDirectory = path.resolve(__dirname, '_locales')
const read = (locale: string): Messages =>
  JSON.parse(readFileSync(path.join(localesDirectory, locale, 'messages.json'), 'utf8')) as Messages

const en = read('en')
const enKeys = Object.keys(en).sort()
const placeholderTokens = (text: string) => (text.match(/\$[A-Za-z0-9_]+\$/g) ?? []).sort()

// Locale codes accepted by chrome.i18n / the Chrome Web Store.
// https://developer.chrome.com/docs/extensions/reference/api/i18n#locales
const chromeLocales = new Set([
  'am', 'ar', 'bg', 'bn', 'ca', 'cs', 'da', 'de', 'el', 'en', 'en_AU', 'en_GB', 'en_US', 'es',
  'es_419', 'et', 'fa', 'fi', 'fil', 'fr', 'gu', 'he', 'hi', 'hr', 'hu', 'id', 'it', 'ja', 'kn',
  'ko', 'lt', 'lv', 'ml', 'mr', 'ms', 'nl', 'no', 'pl', 'pt_BR', 'pt_PT', 'ro', 'ru', 'sk', 'sl',
  'sr', 'sv', 'sw', 'ta', 'te', 'th', 'tr', 'uk', 'vi', 'zh_CN', 'zh_TW',
]) // prettier-ignore

const locales = readdirSync(localesDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

describe('_locales', () => {
  it.each(locales)('%s is a locale Chrome supports', (locale) => {
    expect(chromeLocales.has(locale)).toBe(true)
  })

  it.each(locales)('%s has the same keys as en', (locale) => {
    expect(Object.keys(read(locale)).sort()).toEqual(enKeys)
  })

  it.each(locales)(
    '%s has a non-empty message and matching placeholders for every key',
    (locale) => {
      const messages = read(locale)
      for (const key of enKeys) {
        const entry = messages[key]
        expect(typeof entry.message, `${locale}.${key}`).toBe('string')
        expect(entry.message.trim(), `${locale}.${key}`).not.toBe('')
        expect(placeholderTokens(entry.message), `${locale}.${key}`).toEqual(
          placeholderTokens(en[key].message),
        )
        expect(entry.description, `${locale}.${key}`).toBe(en[key].description)
      }
    },
  )
})
