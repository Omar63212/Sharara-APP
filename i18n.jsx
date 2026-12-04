import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'sharara:lang'
const Ctx = createContext(null)

function readLang() {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'
  } catch (e) {
    return 'ar'
  }
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(readLang)

  const setLang = (v) => {
    setLangState(v)
    try { localStorage.setItem(KEY, v) } catch (e) { /* ignore */ }
  }

  const toggle = () => setLang(lang === 'ar' ? 'en' : 'ar')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const value = useMemo(() => {
    const isEn = lang === 'en'
    return {
      lang,
      isEn,
      dir: isEn ? 'ltr' : 'rtl',
      setLang,
      toggle,
      L: (ar, en) => (isEn ? en : ar),
      pick: (ar, en) => (isEn ? en : ar),
    }
  }, [lang])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useLang outside provider')
  return ctx
}
