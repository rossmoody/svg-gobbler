import messages from '../../_locales/en/messages.json'

export type LocKey = keyof typeof messages

/**
 * Message key stems that have `<stem>_one` and `<stem>_other` variants.
 */
export type LocPluralKey = {
  [K in LocKey]: K extends `${infer Stem}_one`
    ? `${Stem}_other` extends LocKey
      ? Stem
      : never
    : never
}[LocKey]

/**
 * Helper for i18n translation.
 */
export const loc = (key: LocKey): string => {
  return chrome.i18n.getMessage(key)
}

/**
 * Translate a message that contains a count, picking the `_one` or `_other` variant with the
 * plural rules of the browser's UI language. Each variant takes the count as its first
 * substitution (`$COUNT$`). Languages with more plural forms than one/other phrase their
 * `_other` message so it reads correctly for every number.
 */
export const locPlural = (key: LocPluralKey, count: number): string => {
  const category = new Intl.PluralRules(chrome.i18n.getUILanguage()).select(count)
  const variant: LocKey = category === 'one' ? `${key}_one` : `${key}_other`
  return chrome.i18n.getMessage(variant, String(count))
}
