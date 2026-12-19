'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useResource } from './api'
import de from './locales/de.json'
import en from './locales/en.json'

// Die Schlüssel in de.json und en.json gehören jeweils zum selben Text.
const messages = { de, en }
const Locale = createContext(null)
const key = 'streamapp.lang'

function initialLanguage() {
  try {
    // Meine Auswahl hat Vorrang vor der Sprache des Browsers.
    const saved = localStorage.getItem(key)
    if (Object.hasOwn(messages, saved)) return saved
  } catch { /* Der Sprachwechsel funktioniert auch ohne Browserspeicher. */ }
  for (const tag of navigator.languages || [navigator.language]) {
    // Aus de-AT wird de. Das Angebotsland wählen wir separat.
    const code = tag.split('-')[0].toLowerCase()
    if (Object.hasOwn(messages, code)) return code
  }
  return 'de'
}

export function LocaleProvider({ children }) {
  const [lang, setLang] = useState('de')
  const { data: codes } = useResource('/api/countries')
  // Erst nach dem ersten Rendern im Browser wechseln, damit das HTML anfangs zum Server passt.
  useEffect(() => { setLang(initialLanguage()) }, [])
  const t = messages[lang]
  // Karte und Auswahl verwenden dieselben Ländernamen. Die Übersetzungen bringt der Browser mit.
  const regions = useMemo(() => {
    const names = new Intl.DisplayNames(lang, { type: 'region' })
    const countryName = code => t[code] || names.of(code)
    // Die bisherigen drei Länder stehen schon zur Auswahl, während die API noch lädt.
    const countries = [...(codes || ['DE', 'AT', 'US'])]
    countries.sort((a, b) => countryName(a).localeCompare(countryName(b), lang))
    return { countries, countryName }
  }, [codes, lang, t])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'StreamApp · ' + t.catalogTitle
  }, [lang, t])

  function changeLanguage(code) {
    setLang(code)
    try { localStorage.setItem(key, code) } catch { /* Nur für diese Sitzung. */ }
  }
  return <Locale.Provider value={{ lang, t, changeLanguage, ...regions }}>{children}</Locale.Provider>
}

export const useLocale = () => useContext(Locale)
