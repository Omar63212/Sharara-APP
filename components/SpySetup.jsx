import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Dices, Users, Layers, Repeat2 } from 'lucide-react'
import { CATEGORIES, categoryName, FREE_CHARACTERS } from '../gameData'
import { Avatar, Modal, NeonButton, TopBar } from '../components/ui'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

const NAMES_AR = ['سالم', 'نورة', 'فهد', 'ليان', 'خالد', 'مريم', 'عبدالله', 'ريم', 'يوسف', 'دانة', 'عمر', 'هيا', 'سعود', 'جنى']
const NAMES_EN = ['Salem', 'Noura', 'Fahad', 'Layan', 'Khalid', 'Mariam', 'Abdullah', 'Reem', 'Yousef', 'Dana', 'Omar', 'Haya', 'Saud', 'Jana']
const AVATARS = FREE_CHARACTERS

let seq = 0
const newId = () => 'p' + Date.now().toString(36) + (seq++).toString(36)

function makePlayer(i) {
  return { id: newId(), name: '', avatar: AVATARS[i % AVATARS.length] }
}

export default function SpySetup({ onStart }) {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const { L, lang, isEn } = useLang()
  const [players, setPlayers] = useState(() => [0, 1, 2, 3].map(makePlayer))
  const [categoryId, setCategoryId] = useState('football')
  const [rounds, setRounds] = useState(3)
  const [picking, setPicking] = useState(null)
  const [error, setError] = useState('')

  const ownedAvatars = useMemo(() => {
    const owned = profile.owned && profile.owned.length ? profile.owned : AVATARS
    return owned
  }, [profile.owned])

  const setName = (id, name) => setPlayers((p) => p.map((x) => (x.id === id ? { ...x, name } : x)))
  const setPlayerAvatar = (id, avatar) => setPlayers((p) => p.map((x) => (x.id === id ? { ...x, avatar } : x)))

  const addPlayer = () => {
    if (players.length >= 12) return
    sfx.tap()
    setPlayers((p) => [...p, makePlayer(p.length)])
  }
  const removePlayer = (id) => {
    if (players.length <= 4) {
      sfx.wrong()
      setError(L('الحد الأدنى 4 لاعبين', 'Minimum is 4 players'))
      setTimeout(() => setError(''), 1800)
      return
    }
    sfx.tap()
    setPlayers((p) => p.filter((x) => x.id !== id))
  }

  const fillRandom = () => {
    sfx.flip()
    const pool = [...(isEn ? NAMES_EN : NAMES_AR)].sort(() => Math.random() - 0.5)
    setPlayers((p) =>
      p.map((x, i) => ({ ...x, name: x.name.trim() ? x.name : pool[i % pool.length] })),
    )
  }

  const start = () => {
    const cleaned = players.map((p) => ({ ...p, name: p.name.trim() }))
    if (cleaned.some((p) => !p.name)) {
      sfx.wrong()
      setError(L('اكتب اسم كل لاعب أولًا', 'Write a name for every player'))
      setTimeout(() => setError(''), 1800)
      return
    }
    if (new Set(cleaned.map((p) => p.name)).size !== cleaned.length) {
      sfx.wrong()
      setError(L('الأسماء مكررة — اجعل كل اسم مختلفًا', 'Duplicate names — make each one different'))
      setTimeout(() => setError(''), 1800)
      return
    }
    sfx.reveal()
    onStart({ players: cleaned, categoryId, rounds })
  }

  return (
    <div className="min-h-full neon-bg flex flex-col">
      <TopBar title={L('الجاسوس بيننا', 'Spy Among Us')} />

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 md:px-6 py-4">
        <div className="text-center mb-5 anim-rise">
          <div className="text-5xl mb-2">🕵️</div>
          <p className="text-xs text-white/50 leading-relaxed">
            {L(
              'الجميع يعرف الكلمة… إلا الجاسوس. اسألوا، صوّتوا، ثم اكشفوه.',
              'Everyone knows the word… except the spy. Ask, vote, then unmask them.',
            )}
          </p>
        </div>

        {/* اللاعبون */}
        <section className="rounded-3xl glass p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl flex items-center gap-2 text-glow">
              <Users size={18} className="text-cyan-300" /> {L('اللاعبون', 'Players')}
              <span className="text-xs font-bold text-white/40">({players.length}/12)</span>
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
                  onClick={() => removePlayer(p.id)}
                  className="shrink-0 w-9 h-9 grid place-items-center rounded-xl text-white/35 hover:text-rose-300 active:scale-90 transition"
                  aria-label={L('حذف', 'Remove')}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={addPlayer}
            disabled={players.length >= 12}
            className="mt-3 w-full rounded-2xl border border-dashed border-cyan-300/30 text-cyan-200/80 text-sm font-bold py-2.5 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-35 transition"
          >
            <Plus size={16} /> {L('إضافة لاعب', 'Add player')}
          </button>
        </section>

        {/* الفئة */}
        <section className="rounded-3xl glass p-4 mt-3">
          <h2 className="font-display text-xl flex items-center gap-2 mb-3 text-glow">
            <Layers size={18} className="text-fuchsia-300" /> {L('فئة الكلمات', 'Word category')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CATEGORIES.map((c) => {
              const active = categoryId === c.id
              return (
                <button
                  key={c.id}
                  onClick={() => { sfx.tap(); setCategoryId(c.id) }}
                  className={
                    'rounded-2xl px-3 py-3 text-sm font-bold flex items-center gap-2 transition active:scale-95 ' +
                    (active
                      ? 'bg-gradient-to-l from-fuchsia-500/30 to-cyan-400/20 text-white neon-pink'
                      : 'bg-white/[0.04] border border-white/10 text-white/60 hover:bg-white/10')
                  }
                >
                  <span className="text-base">{c.emoji}</span>
                  <span className="truncate">{categoryName(c, lang)}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* الجولات */}
        <section className="rounded-3xl glass p-4 mt-3">
          <h2 className="font-display text-xl flex items-center gap-2 mb-3 text-glow">
            <Repeat2 size={18} className="text-emerald-300" /> {L('عدد الجولات', 'Rounds')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => { sfx.tap(); setRounds(n) }}
                className={
                  'w-11 h-11 rounded-2xl font-display text-lg transition active:scale-90 ' +
                  (rounds === n
                    ? 'bg-gradient-to-br from-cyan-300 to-blue-500 text-[#031018] neon-cyan'
                    : 'bg-white/[0.04] border border-white/10 text-white/60')
                }
              >
                {n}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 z-30 px-4 pb-[calc(0.9rem_+_var(--sab))] pt-3 bg-gradient-to-t from-[#08040f] via-[#08040f]/90 to-transparent">
        <div className="max-w-3xl mx-auto">
          {error && <div className="text-center text-xs font-bold text-rose-300 mb-2 shake">{error}</div>}
          <NeonButton onClick={start} className="w-full py-4 text-2xl">{L('ابدأ الدور', 'Start round')}</NeonButton>
        </div>
      </div>

      <Modal open={!!picking} onClose={() => setPicking(null)} title={L('اختر الشكل', 'Pick a character')}>
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
          {ownedAvatars.map((id) => {
            const p = players.find((x) => x.id === picking)
            const active = p && p.avatar === id
            return (
              <button
                key={id}
                onClick={() => { sfx.flip(); setPlayerAvatar(picking, id); setPicking(null) }}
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
    </div>
  )
}
