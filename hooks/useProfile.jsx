import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { db } from '../lib/db'
import { auth } from '../lib/auth'
import { FREE_CHARACTERS, DEFAULT_AVATAR, CHARACTER_IDS, characterById } from '../gameData'

const PENDING_KEY = 'sharara:pending-profile'
const ProfileCtx = createContext(null)

function freshProfile() {
  return { coins: 50, owned: [...FREE_CHARACTERS], avatar: DEFAULT_AVATAR }
}

// لا يُمنح أي لاعب إلا الشخصيات المجانية + ما اشتراه فعليًا
function normalize(row) {
  if (!row) return null
  const stored = Array.isArray(row.owned) ? row.owned : []
  const owned = Array.from(new Set([...FREE_CHARACTERS, ...stored])).filter((id) => CHARACTER_IDS.includes(id))
  const avatar = owned.includes(row.avatar) ? row.avatar : FREE_CHARACTERS[0]
  return { coins: Number(row.coins) || 0, owned, avatar }
}

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null)
  const [ready, setReady] = useState(false)
  const ref = useRef(null)
  ref.current = profile

  const load = useCallback(async () => {
    try {
      const row = await db.get('profiles', 'me')
      let next = normalize(row)
      if (!next) {
        next = freshProfile()
        await db.upsert('profiles', next, 'me')
      }

      // ضيف سجّل دخوله يحمل العملات التي كسبها على هذا الجهاز
      let pending = null
      try {
        const raw = localStorage.getItem(PENDING_KEY)
        if (raw) pending = JSON.parse(raw)
      } catch (e) {
        pending = null
      }
      if (pending) {
        const merged = {
          coins: Math.max(next.coins, Number(pending.coins) || 0),
          owned: Array.from(new Set([...(next.owned || []), ...(pending.owned || [])])).filter((id) => CHARACTER_IDS.includes(id)),
          avatar: next.avatar || pending.avatar || DEFAULT_AVATAR,
        }
        await db.upsert('profiles', merged, 'me')
        next = merged
        try { localStorage.removeItem(PENDING_KEY) } catch (e) { /* ignore */ }
      }
      setProfile(next)
    } catch (e) {
      setProfile(freshProfile())
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    const unsub = auth.onAuthChange(() => { load() })
    return () => { if (typeof unsub === 'function') unsub() }
  }, [load])

  const signIn = useCallback(async () => {
    try {
      localStorage.setItem(PENDING_KEY, JSON.stringify(ref.current || freshProfile()))
    } catch (e) { /* ignore */ }
    try {
      const user = await auth.signIn()
      if (user) await load()
    } catch (e) { /* dismissed */ }
  }, [load])

  const addCoins = useCallback(async (amount) => {
    setProfile((p) => (p ? { ...p, coins: p.coins + amount } : p))
    try {
      await db.increment('profiles', 'me', 'coins', amount)
    } catch (e) {
      try {
        const cur = ref.current
        if (cur) await db.upsert('profiles', { coins: cur.coins }, 'me')
      } catch (e2) { /* ignore */ }
    }
  }, [])

  // يُرجع { ok } أو { ok:false, code:'notready'|'owned'|'coins', need }
  const buy = useCallback(async (characterId) => {
    const cur = ref.current
    const ch = characterById(characterId)
    if (!cur) return { ok: false, code: 'notready' }
    if (cur.owned.includes(characterId)) return { ok: false, code: 'owned' }
    if (cur.coins < ch.price) return { ok: false, code: 'coins', need: ch.price - cur.coins }
    const next = { coins: cur.coins - ch.price, owned: [...cur.owned, characterId] }
    setProfile({ ...cur, ...next })
    try {
      await db.upsert('profiles', next, 'me')
    } catch (e) {
      return { ok: false, code: 'failed' }
    }
    return { ok: true }
  }, [])

  const setAvatar = useCallback(async (characterId) => {
    const cur = ref.current
    if (cur && !cur.owned.includes(characterId)) return
    setProfile((p) => (p ? { ...p, avatar: characterId } : p))
    try { await db.upsert('profiles', { avatar: characterId }, 'me') } catch (e) { /* ignore */ }
  }, [])

  const value = {
    profile: profile || freshProfile(),
    ready,
    signedIn: !!auth.getCurrentUser(),
    signIn,
    addCoins,
    buy,
    setAvatar,
  }

  return <ProfileCtx.Provider value={value}>{children}</ProfileCtx.Provider>
}

export function useProfile() {
  const ctx = useContext(ProfileCtx)
  if (!ctx) throw new Error('useProfile outside provider')
  return ctx
}
