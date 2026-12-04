import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Dices, Users } from 'lucide-react'
import { Avatar, Modal } from './ui'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { FREE_CHARACTERS } from '../gameData'
import { sfx } from '../hooks/useSfx'

const NAMES_AR = ['سالم', 'نورة', 'فهد', 'ليان', 'خالد', 'مريم', 'عبدالله', 'ريم', 'يوسف', 'دانة', 'عمر', 'هيا', 'سعود', 'جنى', 'تركي', 'لمى']
const NAMES_EN = ['Salem', 'Noura', 'Fahad', 'Layan', 'Khalid', 'Mariam', 'Abdullah', 'Reem', 'Yousef', 'Dana', 'Omar', 'Haya', 'Saud', 'Jana', 'Turki', 'Lama']
const FALLBACK = FREE_CHARACTERS

let seq = 0
export const newPlayer = (i = 0) => ({
  id: 'p' + Date.now().toString(36) + (seq++).toString(36),
  name: '',
  avatar: FALLBACK[i % FALLBACK.length],
})

export default function PlayerEditor({ players, setPlayers, min = 2, max = 12, onError }) {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const { L, isEn } = useLang()
  const [picking, setPicking] = useState(null)

  const owned = useMemo(() => {
    const list = profile.owned && profile.owned.length ? profile.owned : FALLBACK
    return list
  }, [profile.owned])

  const setName = (id, name) => setPlayers(players.map((p) => (p.id === id ? { ...p, name } : p)))
  const setAvatar = (id, avatar) => setPlayers(players.map((p) => (p.id === id ? { ...p, avatar } : p)))

  const add = () => {
    if (players.length >= max) {
      onError && onError(L('الحد الأقصى ' + max + ' لاعبين', 'Maximum is ' + max + ' players'))
      return
    }
    sfx.tap()
    setPlayers([...players, newPlayer(players.length)])
  }

  const remove = (id) => {
    if (players.length <= min) {
      sfx.wrong()
      onError && onError(L('الحد الأدنى ' + min + ' لاعبين', 'Minimum is ' + min + ' players'))
      return
    }
    sfx.tap()
    setPlayers(players.filter((p) => p.id !== id))
  }

  const fillRandom = () => {
    sfx.flip()
    const pool = [...(isEn ? NAMES_EN : NAMES_AR)].sort(() => Math.random() - 0.5)
    const shown = new Set(players.map((p) => p.name).filter(Boolean))
    let k = 0
    setPlayers(
      players.map((p) => {
        if (p.name.trim()) return p
        let candidate = pool[k++ % pool.length]
        let guard = 0
        while (shown.has(candidate) && guard < 40) { candidate = pool[k++ % pool.length]; guard++ }
        shown.add(candidate)
        return { ...p, name: candidate }
      }),
    )
  }

  return (
    <section className="rounded-3xl glass p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-xl flex items-center gap-2 text-glow">
          <Users size={18} className="text-cyan-300" /> {L('اللاعبون', 'Players')}
          <span className="text-xs font-bold text-white/40">({players.length}/{max})</span>
        </h2>
        <button onClick={fillRandom} className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white/70 active:scale-95">
          <Dices size={13} /> {L('أسماء عشوائية', 'Random names')}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {players.map((p, i) => (
          <div key={p.id} className="flex items-center gap-2.5 rounded-2xl bg-white/[0.04] border border-white/10 p-2">
            <button
              onClick={() => { sfx.tap(); setPicking(p.id) }}
              className="shrink-0 active:scale-95 transition"
              title={L('تغيير الشكل', 'Change character')}
            >
              <Avatar id={p.avatar} size={42} />
            </button>
            <input
              value={p.name}
              onChange={(e) => setName(p.id, e.target.value.slice(0, 14))}
              placeholder={L('لاعب ' + (i + 1), 'Player ' + (i + 1))}
              className="flex-1 min-w-0 bg-transparent outline-none text-sm font-bold placeholder:text-white/25 py-1.5"
            />
            <button
              onClick={() => remove(p.id)}
              className="shrink-0 w-9 h-9 grid place-items-center rounded-xl text-white/35 hover:text-rose-300 active:scale-90 transition"
              aria-label={L('حذف', 'Remove')}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={add}
        disabled={players.length >= max}
        className="mt-3 w-full rounded-2xl border border-dashed border-cyan-300/30 text-cyan-200/80 text-sm font-bold py-2.5 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-35 transition"
      >
        <Plus size={16} /> {L('إضافة لاعب', 'Add player')}
      </button>

      <Modal open={!!picking} onClose={() => setPicking(null)} title={L('اختر الشكل', 'Pick a character')}>
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {owned.map((id) => {
            const p = players.find((x) => x.id === picking)
            const active = p && p.avatar === id
            return (
              <button
                key={id}
                onClick={() => { sfx.flip(); setAvatar(picking, id); setPicking(null) }}
                className={'rounded-2xl p-2 flex flex-col items-center gap-1 active:scale-95 transition ' + (active ? 'bg-fuchsia-500/20 neon-pink' : 'bg-white/5')}
              >
                <Avatar id={id} size={48} />
              </button>
            )
          })}
        </div>
        <p className="text-[11px] text-white/35 mt-4 text-center">
          {L('المزيد من الأشكال في المتجر', 'More characters in the store')}
        </p>
        <button onClick={() => { setPicking(null); navigate('/store') }} className="mt-1 w-full text-center text-[12px] font-bold text-cyan-300">
          {L('افتح المتجر', 'Open the store')}
        </button>
      </Modal>
    </section>
  )
}

export function validatePlayers(players, L) {
  const t = L || ((ar) => ar)
  const cleaned = players.map((p) => ({ ...p, name: p.name.trim() }))
  if (cleaned.some((p) => !p.name)) return { error: t('اكتب اسم كل لاعب أولًا', 'Write a name for every player') }
  if (new Set(cleaned.map((p) => p.name)).size !== cleaned.length) {
    return { error: t('الأسماء مكررة — اجعل كل اسم مختلفًا', 'Duplicate names — make each one different') }
  }
  return { players: cleaned }
}
