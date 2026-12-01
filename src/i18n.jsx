'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import de from './locales/de.json'
import en from './locales/en.json'

const messages = { de, en }
const Locale = createContext(null)
const key = 'streamapp.lang'

function initialLanguage() {
  try {
    const saved = localStorage.getItem(key)
    if (Object.hasOwn(messages, saved)) return saved
  } catch { /* Der Sprachwechsel funktioniert auch ohne Browserspeicher. */ }
  for (const tag of navigator.languages || [navigator.language]) {
    const code = tag.split('-')[0].toLowerCase()
    if (Object.hasOwn(messages, code)) return code
  }
  return 'de'
}

export function LocaleProvider({ children }) {
  const [lang, setLang] = useState('de')
  useEffect(() => { setLang(initialLanguage()) }, [])
  const t = messages[lang]
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'StreamApp · ' + t.catalogTitle
  }, [lang, t])

  function changeLanguage(code) {
    setLang(code)
    try { localStorage.setItem(key, code) } catch { /* Nur für diese Sitzung. */ }
  }
  return <Locale.Provider value={{ lang, t, changeLanguage }}>{children}</Locale.Provider>
}

export const useLocale = () => useContext(Locale)
