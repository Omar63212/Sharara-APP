import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X, Play, Clock, Users, HelpCircle, Volume2, VolumeX, Crown, Check,
  RotateCcw, Plus, Trash2, Dices, Trophy, Zap, ChevronRight, ChevronLeft, UserPlus,
} from 'lucide-react'
import { db } from '../lib/db'
import { Avatar, CoinsChip, Modal, NeonButton } from '../components/ui'
import { FREE_CHARACTERS, characterById, characterName } from '../gameData'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'
import { SPARK_QUESTIONS, sparkQuestionText, sparkType } from '../sparkData'

const DOC = 'spark'
const TURN_MS = 5000
const MAX_PLAYERS = 8
const MIN_PLAYERS = 2
const MUTE_KEY = 'spark:mute'

/* ────────────────────────── عناصر مساعدة ────────────────────────── */

function Atmos() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(680px 420px at 50% 14%, rgba(255,64,52,0.18), transparent 62%),' +
            'radial-gradient(620px 420px at -8% 6%, rgba(0,231,255,0.10), transparent 60%),' +
            'radial-gradient(720px 520px at 2% 106%, rgba(255,43,145,0.20), transparent 64%),' +
            'radial-gradient(520px 380px at 96% 96%, rgba(120,80,255,0.14), transparent 62%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),' +
            'linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
          maskImage: 'radial-gradient(circle at 50% 42%, black, transparent 76%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 42%, black, transparent 76%)',
        }}
      />
    </div>
  )
}

// شكل اللاعب يأتي من شخصيات المتجر — لا شخصيات مجانية خارجها
function CharCircle({ id, size = 44, dim = false }) {
  return <Avatar id={id} size={size} dim={dim} className="shrink-0" />
}

function Ring({ pct, color, secs }) {
  const size = 152
  const sw = 9
  const r = size / 2 - sw
  const c = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={sw} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{
            transition: 'stroke-dashoffset 0.1s linear, stroke 0.35s linear',
            filter: 'drop-shadow(0 0 10px ' + color + ')',
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="font-display text-5xl tabular-nums" style={{ color, textShadow: '0 0 22px ' + color }}>
          {secs}
        </span>
      </div>
    </div>
  )
}

function ringColor(pct) {
  if (pct > 0.55) return '#2ae8ff'
  if (pct > 0.3) return '#ffb02e'
  return '#ff2b91'
}

function Stat({ icon, value, label }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-2 py-3 flex flex-col items-center">
      <span style={{ color: '#6fe9ff' }}>{icon}</span>
      <span className="font-display text-xl sm:text-2xl text-white mt-1 leading-none">{value}</span>
      <span className="text-[10px] sm:text-[11px] text-white/40 mt-1">{label}</span>
    </div>
  )
}

/* ────────────────────────── منطق الجلسة ────────────────────────── */

function nextQuestion(used) {
  const all = SPARK_QUESTIONS.map((_, i) => i)
  const list = Array.isArray(used) ? used : []
  let avail = all.filter((i) => !list.includes(i))
  let nextUsed = list
  if (!avail.length) {
    avail = all
    nextUsed = []
  }
  const index = avail[Math.floor(Math.random() * avail.length)]
  return { index, used: [...nextUsed, index] }
}

function startTurn(s, roundIndex, turnIndex, order) {
  const askerId = order[turnIndex % order.length]
  const others = s.players.filter((p) => p.id !== askerId)
  const targetId = others.length ? others[Math.floor(Math.random() * others.length)].id : askerId
  const picked = nextQuestion(s.used)
  return {
    ...s,
    roundIndex,
    turnIndex,
    order,
    askerId,
    targetId,
    qIndex: picked.index,
    used: picked.used,
    phase: 'ready',
    ok: null,
    turnId: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  }
}

function buildSession(players) {
  const base = {
    players,
    roundIndex: 0,
    turnIndex: 0,
    order: players.map((p) => p.id),
    scores: Object.fromEntries(players.map((p) => [p.id, 0])),
    correct: Object.fromEntries(players.map((p) => [p.id, 0])),
    results: [],
    used: [],
    coinsAwarded: false,
    startedAt: new Date().toISOString(),
  }
  return startTurn(base, 0, 0, base.order)
}

const shuffleIds = (players) =>
  [...players].sort(() => Math.random() - 0.5).map((p) => p.id)

/* ────────────────────────── الشاشة الرئيسية ────────────────────────── */

function SparkHome({ count, saved, onStart, onOpenSaved, onBack }) {
  const { L, dir } = useLang()
  const Back = dir === 'rtl' ? ChevronRight : ChevronLeft
  return (
    <div className="relative min-h-full flex flex-col bg-[#05070f] overflow-hidden">
      <Atmos />

      <header className="relative z-20 flex items-center justify-between px-4 pt-[max(0.85rem,var(--sat))] pb-2">
        <button
          onClick={() => { sfx.tap(); onBack() }}
          className="w-10 h-10 grid place-items-center rounded-full bg-white/[0.05] border border-white/10 text-white/70 active:scale-95 transition"
          aria-label={L('رجوع', 'Back')}
        >
          <Back size={20} />
        </button>
        <CoinsChip />
      </header>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-4 text-center">
        <div className="relative anim-rise">
          <div
            className="absolute -inset-8 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(255,64,52,0.55), transparent 68%)' }}
          />
          <Zap
            size={62}
            className="relative anim-glow"
            style={{ color: '#ffb02e', fill: '#ffb02e', filter: 'drop-shadow(0 0 22px rgba(255,84,40,0.95))' }}
          />
        </div>

        <h1
          className="font-display text-[3.6rem] sm:text-7xl leading-none mt-4 anim-rise"
          style={{ color: '#b6f6ff', textShadow: '0 0 14px rgba(0,231,255,0.8), 0 0 52px rgba(0,170,255,0.6)' }}
        >
          {L('وميض', 'Spark')}
        </h1>

        <p className="text-white/55 text-[11px] sm:text-sm leading-relaxed mt-3 max-w-xs anim-rise">
          {L('سؤال سريع… ولا وقت للتفكير.', 'A quick question — no time to think.')}
          <br />
          {L('جاوب قبل أن ينطفئ الوميض.', 'Answer before the glow fades.')}
        </p>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-md mt-7 anim-rise">
          <Stat icon={<Users size={15} />} value="8-2" label={L('لاعبين', 'players')} />
          <Stat icon={<Clock size={15} />} value="5" label={L('ثواني', 'seconds')} />
          <Stat icon={<HelpCircle size={15} />} value={count} label={L('سؤال', 'questions')} />
        </div>

        <button
          onClick={onStart}
          className="mt-6 w-full max-w-md rounded-full py-4 font-display text-2xl flex items-center justify-center gap-3 text-[#04121c] active:scale-[0.98] transition anim-rise"
          style={{
            background: 'linear-gradient(90deg,#5ee7ff 0%,#7bcfff 34%,#c37bff 70%,#ff4fa8 100%)',
            boxShadow: '0 14px 44px -14px rgba(94,231,255,0.75), 0 10px 40px -18px rgba(255,79,168,0.9)',
          }}
        >
          <Play size={20} className="fill-[#04121c]" />
          {L('ابدأ اللعب', 'Start playing')}
        </button>

        {saved && (
          <button
            onClick={onOpenSaved}
            className="mt-3 flex items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-3.5 py-2 text-[11px] font-bold text-cyan-100 active:scale-95 transition"
          >
            <RotateCcw size={13} /> {L('لعبتك محفوظة — اضغط للاستكمال', 'Your game is saved — tap to continue')}
          </button>
        )}

        <p className="text-[10px] sm:text-[11px] text-white/30 mt-4 max-w-sm leading-relaxed">
          {L(
            'ملاحظة: 5 ثوانٍ فقط لكل سؤال — كل إجابة صحيحة تمنح نقطة قبل أن ينطفئ الوميض.',
            'Note: 5 seconds per question — every correct answer is a point before the glow fades.',
          )}
        </p>
      </div>
    </div>
  )
}

/* ────────────────────────── تسجيل اللاعبين ────────────────────────── */

let seq = 0
const newSparkPlayer = (i, pool = FREE_CHARACTERS) => ({
  id: 'sp' + Date.now().toString(36) + (seq++).toString(36),
  name: '',
  char: pool[i % pool.length],
})

const NAMES_AR = ['سالم', 'نورة', 'فهد', 'ليان', 'خالد', 'مريم', 'عبدالله', 'ريم']
const NAMES_EN = ['Salem', 'Noura', 'Fahad', 'Layan', 'Khalid', 'Mariam', 'Abdullah', 'Reem']

function SparkSetup({ onStart, onBack }) {
  const { L, isEn, dir } = useLang()
  const { profile } = useProfile()
  const navigate = useNavigate()
  const [players, setPlayers] = useState(() => [0, 1, 2].map((i) => newSparkPlayer(i)))
  const [picking, setPicking] = useState(null)
  const [error, setError] = useState('')
  const Back = dir === 'rtl' ? ChevronRight : ChevronLeft

  // فقط الشخصيات المجانية + ما اشتراه اللاعب فعليًا
  const owned = profile.owned && profile.owned.length ? profile.owned : FREE_CHARACTERS

  const warn = (msg) => {
    sfx.wrong()
    setError(msg)
    setTimeout(() => setError(''), 1900)
  }

  const setName = (id, name) =>
    setPlayers(players.map((p) => (p.id === id ? { ...p, name } : p)))

  const add = () => {
    if (players.length >= MAX_PLAYERS) { warn(L('الحد الأقصى 8 لاعبين', 'Maximum is 8 players')); return }
    sfx.tap()
    setPlayers([...players, newSparkPlayer(players.length)])
  }

  const remove = (id) => {
    if (players.length <= MIN_PLAYERS) { warn(L('وميض تحتاج لاعبين اثنين على الأقل', 'Spark needs at least 2 players')); return }
    sfx.tap()
    setPlayers(players.filter((p) => p.id !== id))
  }

  const fillRandom = () => {
    sfx.flip()
    const pool = [...(isEn ? NAMES_EN : NAMES_AR)].sort(() => Math.random() - 0.5)
    setPlayers(players.map((p, i) => (p.name.trim() ? p : { ...p, name: pool[i % pool.length] })))
  }

  const start = () => {
    const cleaned = players.map((p) => ({ ...p, name: p.name.trim() }))
    if (cleaned.some((p) => !p.name)) { warn(L('اكتب اسم كل لاعب أولًا', 'Write a name for every player')); return }
    if (new Set(cleaned.map((p) => p.name)).size !== cleaned.length) { warn(L('الأسماء مكررة', 'Duplicate names')); return }
    sfx.reveal()
    onStart(cleaned)
  }

  return (
    <div className="relative min-h-full flex flex-col bg-[#05070f] overflow-hidden">
      <Atmos />

      <div className="relative z-10 flex flex-col flex-1 max-w-2xl mx-auto w-full px-4 pt-[max(0.85rem,var(--sat))]">
        <div className="flex items-center justify-between">
          <button
            onClick={() => { sfx.tap(); onBack() }}
            className="w-10 h-10 grid place-items-center rounded-full bg-white/[0.05] border border-white/10 text-white/70 active:scale-95"
            aria-label={L('رجوع', 'Back')}
          >
            <Back size={20} />
          </button>
          <div className="text-center">
            <div className="font-display text-2xl text-glow">{L('وميض', 'Spark')}</div>
            <div className="text-[10px] text-white/40">{L('من سيلعب؟', 'Who is playing?')}</div>
          </div>
          <div className="w-10" />
        </div>

        <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.035] p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl flex items-center gap-2">
              <Users size={17} className="text-cyan-300" /> {L('اللاعبون', 'Players')}
              <span className="text-[11px] font-bold text-white/40">({players.length}/8)</span>
            </h2>
            <button
              onClick={fillRandom}
              className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white/70 active:scale-95"
            >
              <Dices size={13} /> {L('أسماء عشوائية', 'Random names')}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {players.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2.5 rounded-2xl bg-white/[0.04] border border-white/10 p-2">
                <button onClick={() => { sfx.tap(); setPicking(p.id) }} className="shrink-0 active:scale-95 transition">
                  <CharCircle id={p.char} size={42} />
                </button>
                <input
                  value={p.name}
                  onChange={(e) => setName(p.id, e.target.value.slice(0, 12))}
                  placeholder={L('لاعب ' + (i + 1), 'Player ' + (i + 1))}
                  className="flex-1 min-w-0 bg-transparent outline-none text-sm font-bold placeholder:text-white/25 py-1.5"
                />
                <button
                  onClick={() => remove(p.id)}
                  className="shrink-0 w-9 h-9 grid place-items-center rounded-xl text-white/30 hover:text-rose-300 active:scale-90"
                  aria-label={L('حذف', 'Remove')}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={add}
            disabled={players.length >= MAX_PLAYERS}
            className="mt-3 w-full rounded-2xl border border-dashed border-cyan-300/30 text-cyan-200/80 text-sm font-bold py-2.5 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-35 transition"
          >
            <Plus size={16} /> {L('إضافة لاعب', 'Add player')}
          </button>
        </div>

        <div className="mt-3 rounded-3xl border border-white/10 bg-white/[0.03] p-4 flex items-start gap-3">
          <UserPlus size={18} className="text-fuchsia-300 shrink-0 mt-0.5" />
          <p className="text-[11px] sm:text-xs text-white/50 leading-relaxed">
            {L(
              'اضغط على شكل اللاعب لتغيير شخصيته من الشخصيات التي تملكها. الهاتف يتنقل بينكم — كل لاعب يطرح سؤالًا مرة في كل جولة.',
              'Tap a player’s icon to change their character — only the ones you own. The phone moves between you — everyone asks one question per round.',
            )}
          </p>
        </div>

        <div className="flex-1" />

        <div className="sticky bottom-0 pt-3 pb-[calc(1rem_+_var(--sab))] bg-gradient-to-t from-[#05070f] via-[#05070f]/92 to-transparent">
          {error && <div className="text-center text-xs font-bold text-rose-300 mb-2 shake">{error}</div>}
          <button
            onClick={start}
            className="w-full rounded-full py-4 font-display text-2xl text-[#04121c] active:scale-[0.98] transition"
            style={{
              background: 'linear-gradient(90deg,#5ee7ff 0%,#7bcfff 34%,#c37bff 70%,#ff4fa8 100%)',
              boxShadow: '0 14px 44px -14px rgba(94,231,255,0.75)',
            }}
          >
            {L('ابدأ الأدوار', 'Start turns')}
          </button>
        </div>
      </div>

      <Modal open={!!picking} onClose={() => setPicking(null)} title={L('اختر الشخصية', 'Pick a character')}>
        <div className="grid grid-cols-4 gap-3">
          {owned.map((id) => {
            const p = players.find((x) => x.id === picking)
            const active = p && p.char === id
            return (
              <button
                key={id}
                onClick={() => {
                  sfx.flip()
                  setPlayers(players.map((x) => (x.id === picking ? { ...x, char: id } : x)))
                  setPicking(null)
                }}
                className={
                  'rounded-2xl p-2 flex flex-col items-center gap-1.5 active:scale-95 transition border ' +
                  (active ? 'border-white/40 bg-white/10' : 'border-transparent bg-white/[0.04]')
                }
              >
                <CharCircle id={id} size={46} />
                <span className="text-[10px] text-white/55">{characterName(characterById(id), isEn ? 'en' : 'ar')}</span>
              </button>
            )
          })}
        </div>
        <button
          onClick={() => { setPicking(null); navigate('/store') }}
          className="mt-4 w-full text-center text-[12px] font-bold text-cyan-300"
        >
          {L('المزيد من الشخصيات في المتجر', 'More characters in the store')}
        </button>
      </Modal>
    </div>
  )
}

/* ────────────────────────── اللعب ────────────────────────── */

function SparkPlay({ session, persist, addCoins, onExit, onRestart, onNewPlayers }) {
  const { L, lang } = useLang()
  const s = session
  const sessionRef = useRef(session)
  sessionRef.current = session

  const [remaining, setRemaining] = useState(TURN_MS)
  const [muted, setMuted] = useState(() => {
    try { return localStorage.getItem(MUTE_KEY) === '1' } catch (e) { return false }
  })
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const tickRef = useRef(5)

  const say = useCallback((fn) => {
    if (mutedRef.current) return
    try { fn() } catch (e) { /* ignore */ }
  }, [])

  const apply = useCallback((patch) => {
    const cur = sessionRef.current
    const next = typeof patch === 'function' ? patch(cur) : { ...cur, ...patch }
    persist(next)
  }, [persist])

  const toggleMute = () => {
    const v = !muted
    setMuted(v)
    try { localStorage.setItem(MUTE_KEY, v ? '1' : '0') } catch (e) { /* ignore */ }
    if (!v) { try { sfx.tap() } catch (e) { /* ignore */ } }
  }

  const timeUp = useCallback(() => {
    say(sfx.wrong)
    try { if (navigator.vibrate) navigator.vibrate([40, 60, 40]) } catch (e) { /* ignore */ }
    apply((prev) => {
      if (prev.phase !== 'ask') return prev
      return {
        ...prev,
        phase: 'result',
        ok: false,
        results: [
          ...prev.results,
          { turnId: prev.turnId, askerId: prev.askerId, targetId: prev.targetId, qIndex: prev.qIndex, ok: false },
        ],
      }
    })
  }, [apply, say])

  const answered = useCallback(() => {
    say(sfx.win)
    try { if (navigator.vibrate) navigator.vibrate(28) } catch (e) { /* ignore */ }
    apply((prev) => {
      if (prev.phase !== 'ask') return prev
      return {
        ...prev,
        phase: 'result',
        ok: true,
        scores: { ...prev.scores, [prev.targetId]: (prev.scores[prev.targetId] || 0) + 1 },
        correct: { ...prev.correct, [prev.targetId]: (prev.correct[prev.targetId] || 0) + 1 },
        results: [
          ...prev.results,
          { turnId: prev.turnId, askerId: prev.askerId, targetId: prev.targetId, qIndex: prev.qIndex, ok: true },
        ],
      }
    })
  }, [apply, say])

  const begin = useCallback(() => {
    say(sfx.tick)
    apply((prev) => (prev.phase === 'ready' ? { ...prev, phase: 'ask' } : prev))
  }, [apply, say])

  const advance = useCallback(() => {
    const cur = sessionRef.current
    if (cur.phase !== 'result') return
    const nextTurnIndex = cur.turnIndex + 1
    if (nextTurnIndex >= cur.players.length) {
      apply({ ...cur, phase: 'roundEnd' })
    } else {
      apply(startTurn(cur, cur.roundIndex, nextTurnIndex, cur.order))
    }
  }, [apply])

  // العدّاد
  useEffect(() => {
    if (s.phase !== 'ask') return
    const started = Date.now()
    tickRef.current = 5
    setRemaining(TURN_MS)
    const iv = setInterval(() => {
      const left = TURN_MS - (Date.now() - started)
      setRemaining(Math.max(0, left))
      const secs = Math.ceil(left / 1000)
      if (secs < tickRef.current) {
        tickRef.current = secs
        if (secs > 0) say(sfx.tick)
      }
      if (left <= 0) {
        clearInterval(iv)
        timeUp()
      }
    }, 70)
    return () => clearInterval(iv)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.turnId])

  // انتقال تلقائي بعد النتيجة
  useEffect(() => {
    if (s.phase !== 'result') return
    const t = setTimeout(() => advance(), 1500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.turnId])

  const nextRound = () => {
    const cur = sessionRef.current
    say(sfx.reveal)
    apply(startTurn(cur, cur.roundIndex + 1, 0, shuffleIds(cur.players)))
  }

  const declareWinner = () => {
    const cur = sessionRef.current
    const completed = cur.results.length >= cur.players.length
    if (completed && !cur.coinsAwarded) addCoins(5)
    say(sfx.win)
    apply({ ...cur, phase: 'finished', coinsAwarded: completed ? true : cur.coinsAwarded })
  }

  const ranked = useMemo(() => {
    return [...s.players].sort(
      (a, b) =>
        (s.scores[b.id] || 0) - (s.scores[a.id] || 0) ||
        (s.correct[b.id] || 0) - (s.correct[a.id] || 0),
    )
  }, [s.players, s.scores, s.correct])

  const asker = s.players.find((p) => p.id === s.askerId) || s.players[0]
  const target = s.players.find((p) => p.id === s.targetId) || s.players[1] || s.players[0]
  const question = SPARK_QUESTIONS[s.qIndex] || SPARK_QUESTIONS[0]
  const type = sparkType(question.t)
  const typeName = lang === 'en' ? type.nameEn || type.name : type.name

  /* ── شاشة الترتيب بين الجولات ── */
  if (s.phase === 'roundEnd') {
    return (
      <div className="relative min-h-full flex flex-col bg-[#05070f] overflow-hidden">
        <Atmos />
        <div className="relative z-10 flex flex-col flex-1 max-w-lg mx-auto w-full px-4 pt-[max(0.9rem,var(--sat))] pb-[calc(1rem+var(--sab))]">
          <div className="text-center py-4 anim-pop">
            <div className="text-4xl">📊</div>
            <h1 className="font-display text-3xl text-glow mt-1">
              {L('انتهت الجولة ' + (s.roundIndex + 1), 'Round ' + (s.roundIndex + 1) + ' done')}
            </h1>
            <p className="text-[11px] text-white/45 mt-1">
              {L('الترتيب بعد الجولة — كل لاعب سأل مرة', 'Standings after the round — everyone asked once')}
            </p>
          </div>

          <div className="grid gap-2">
            {ranked.map((p, i) => (
              <div
                key={p.id}
                className={
                  'flex items-center gap-3 rounded-2xl border px-3 py-2.5 ' +
                  (i === 0 ? 'border-amber-300/40 bg-amber-300/10' : 'border-white/10 bg-white/[0.04]')
                }
              >
                <span className="w-5 text-center text-xs font-black text-white/40">{i + 1}</span>
                <CharCircle id={p.char} size={36} />
                <span className="flex-1 font-bold text-sm truncate">{p.name}</span>
                <span className="text-[11px] text-white/40">{L((s.correct[p.id] || 0) + ' إجابة', (s.correct[p.id] || 0) + ' answers')}</span>
                <span className="font-display text-xl text-amber-200 tabular-nums">{s.scores[p.id] || 0}</span>
              </div>
            ))}
          </div>

          <div className="flex-1" />

          <div className="grid gap-2.5 mt-5">
            <button
              onClick={nextRound}
              className="w-full rounded-full py-4 font-display text-xl text-[#04121c] active:scale-[0.98] transition"
              style={{
                background: 'linear-gradient(90deg,#5ee7ff 0%,#7bcfff 38%,#ff7ae0 100%)',
                boxShadow: '0 14px 40px -16px rgba(94,231,255,0.8)',
              }}
            >
              {L('الجولة التالية', 'Next round')}
            </button>
            <button
              onClick={declareWinner}
              className="w-full rounded-full py-3 border border-white/15 bg-white/[0.05] font-bold text-white/80 active:scale-[0.98] transition"
            >
              {L('إنهاء وإعلان الفائز', 'Finish and crown the winner')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ── الشاشة النهائية ── */
  if (s.phase === 'finished') {
    const winner = ranked[0]
    const completed = (s.results || []).length >= s.players.length
    return (
      <div className="relative min-h-full flex flex-col bg-[#05070f] overflow-hidden">
        <Atmos />
        <div className="relative z-10 flex-1 max-w-lg mx-auto w-full px-4 pt-[max(1rem,var(--sat))] pb-[calc(1rem+var(--sab))]">
          <div className="text-center py-4 anim-pop">
            <Crown size={44} className="mx-auto text-amber-300 anim-float" style={{ filter: 'drop-shadow(0 0 18px rgba(255,200,60,0.9))' }} />
            <p className="text-[11px] text-white/45 mt-2">
              {L('الفائز بعد ' + (s.roundIndex + 1) + ' جولة', 'Winner after ' + (s.roundIndex + 1) + ' round(s)')}
            </p>
            <div className="mt-2 flex items-center justify-center gap-2.5">
              <CharCircle id={winner.char} size={54} />
              <span className="font-display text-4xl text-glow">{winner.name}</span>
            </div>
            <p className="text-sm text-amber-200 font-bold mt-1">
              {L((s.scores[winner.id] || 0) + ' نقطة', (s.scores[winner.id] || 0) + ' points')}
            </p>
          </div>

          <div className="grid gap-2 mt-2">
            {ranked.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                <span className="w-5 text-center text-xs font-black text-white/40">{i + 1}</span>
                <CharCircle id={p.char} size={34} />
                <span className="flex-1 font-bold text-sm truncate">{p.name}</span>
                <span className="text-[11px] text-white/40">{L((s.correct[p.id] || 0) + ' إجابة', (s.correct[p.id] || 0) + ' answers')}</span>
                <span className="font-display text-lg text-amber-200 tabular-nums">{s.scores[p.id] || 0}</span>
              </div>
            ))}
          </div>

          {completed ? (
            <div className="mt-4 rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-4 py-3 text-center text-sm font-bold text-emerald-200">
              {L('+5 عملات — أكملت دورًا كاملًا', '+5 coins — round completed')}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-rose-300/25 bg-rose-400/10 px-4 py-3 text-center text-sm font-bold text-rose-200">
              {L('لم يكتمل الدور — لا عملات هذه المرة', 'Round not completed — no coins this time')}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-2.5 mt-4">
            <NeonButton onClick={onRestart} className="w-full py-3.5 flex items-center justify-center gap-2">
              <RotateCcw size={16} /> {L('نفس اللاعبين', 'Same players')}
            </NeonButton>
            <NeonButton onClick={onNewPlayers} variant="ghost" className="w-full py-3.5 flex items-center justify-center gap-2">
              <Users size={16} /> {L('لاعبون جدد', 'New players')}
            </NeonButton>
          </div>
          <button
            onClick={onExit}
            className="mt-2 w-full text-center text-[12px] font-bold text-white/40 py-2 active:scale-95 transition"
          >
            {L('الخروج للرئيسية', 'Back to home')}
          </button>
        </div>
      </div>
    )
  }

  /* ── الدور ── */
  const pct = Math.max(0, Math.min(1, remaining / TURN_MS))
  const color = ringColor(pct)
  const secs = Math.max(0, Math.ceil(remaining / 1000))

  return (
    <div className="relative min-h-full flex flex-col bg-[#05070f] overflow-hidden">
      <Atmos />

      <div className="relative z-10 flex flex-col flex-1 max-w-xl mx-auto w-full px-4 pt-[max(0.85rem,var(--sat))] pb-[calc(1rem+var(--sab))]">
        <div className="flex items-center justify-between">
          <button
            onClick={() => { sfx.tap(); onExit() }}
            className="w-10 h-10 grid place-items-center rounded-full bg-white/[0.05] border border-white/10 text-white/70 active:scale-95"
            aria-label={L('خروج', 'Exit')}
          >
            <X size={18} />
          </button>
          <div className="text-center">
            <div className="font-display text-xl leading-none">{L('وميض', 'Spark')}</div>
            <div className="text-[10px] text-white/40 mt-0.5">
              {L('الجولة ' + (s.roundIndex + 1) + ' · الدور ' + (s.turnIndex + 1) + ' من ' + s.players.length, 'Round ' + (s.roundIndex + 1) + ' · turn ' + (s.turnIndex + 1) + ' of ' + s.players.length)}
            </div>
          </div>
          <button
            onClick={toggleMute}
            className="w-10 h-10 grid place-items-center rounded-full bg-white/[0.05] border border-white/10 text-white/70 active:scale-95"
            aria-label={L('الصوت', 'Sound')}
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-center py-4">
          {/* من يسأل من */}
          <div className="flex items-center justify-center gap-2.5">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] ps-3 pe-1.5 py-1.5">
              <CharCircle id={asker.char} size={30} />
              <span className="text-xs font-bold truncate max-w-[5.5rem]">{asker.name}</span>
            </div>
            <span className="text-[10px] font-bold text-white/35">{L('يسأل', 'asks')}</span>
            <div
              className="flex items-center gap-2 rounded-full ps-3 pe-1.5 py-1.5 border"
              style={{ borderColor: type.color + '55', background: type.soft }}
            >
              <CharCircle id={target.char} size={30} />
              <span className="text-xs font-bold truncate max-w-[5.5rem]">{target.name}</span>
            </div>
          </div>

          {/* بطاقة السؤال */}
          <div
            className="mt-4 rounded-[26px] border p-5 text-center anim-rise"
            style={{
              borderColor: type.color + '66',
              background: 'linear-gradient(180deg,' + type.soft + ', rgba(255,255,255,0.02))',
              boxShadow: '0 0 46px -22px ' + type.color,
            }}
          >
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black"
              style={{ color: type.color, background: 'rgba(255,255,255,0.07)' }}
            >
              {type.emoji} {typeName}
            </span>
            <div className="font-display text-[1.6rem] sm:text-3xl leading-snug mt-3 text-white min-h-[4.5rem] grid place-items-center">
              {sparkQuestionText(question, lang)}
            </div>
          </div>

          {/* منطقة التفاعل */}
          <div className="mt-5">
            {s.phase === 'ready' && (
              <div className="grid gap-3">
                <p className="text-center text-[11px] text-white/40">
                  {L('اقرأ السؤال بصوت عالٍ ثم اضغط لبدء العد', 'Read the question out loud, then start the clock')}
                </p>
                <button
                  onClick={begin}
                  className="w-full rounded-full py-4 font-display text-2xl text-[#04121c] active:scale-[0.98] transition"
                  style={{
                    background: 'linear-gradient(90deg,#5ee7ff 0%,#7bcfff 40%,#ff7ae0 100%)',
                    boxShadow: '0 14px 40px -16px rgba(94,231,255,0.8)',
                  }}
                >
                  {L('ابدأ السؤال', 'Start the question')}
                </button>
              </div>
            )}

            {s.phase === 'ask' && (
              <div className="grid gap-4 place-items-center">
                <Ring pct={pct} color={color} secs={secs} />
                <button
                  onClick={answered}
                  className="w-full rounded-full py-4 font-display text-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition"
                  style={{
                    background: 'linear-gradient(90deg,#7bffc0 0%,#b7ff6b 48%,#f4ff5e 100%)',
                    color: '#062014',
                    boxShadow: '0 14px 40px -16px rgba(150,255,150,0.85)',
                  }}
                >
                  <Check size={22} strokeWidth={3} /> {L('أجاب!', 'Answered!')}
                </button>
              </div>
            )}

            {s.phase === 'result' && (
              <div className="grid gap-2 place-items-center anim-pop">
                <div
                  className="text-5xl"
                  style={{ filter: s.ok ? 'drop-shadow(0 0 20px rgba(120,255,150,0.9))' : 'drop-shadow(0 0 20px rgba(255,80,120,0.9))' }}
                >
                  {s.ok ? '⚡' : '💤'}
                </div>
                <div className={'font-display text-2xl ' + (s.ok ? 'text-emerald-200' : 'text-rose-200')}>
                  {s.ok ? L('نقطة لـ ' + target.name + '!', 'Point for ' + target.name + '!') : L('انطفأ الوميض!', 'The glow went out!')}
                </div>
                <div className="text-[11px] text-white/40">
                  {s.ok ? L('إجابة في الوقت', 'Answered in time') : L('انتهى الوقت قبل الإجابة', 'Time ran out')}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* شريط اللاعبين والنقاط */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.035] px-2.5 py-2 flex items-center justify-between gap-2 overflow-x-auto">
          {s.players.map((p) => (
            <div key={p.id} className="flex flex-col items-center gap-0.5 shrink-0 min-w-[2.6rem]">
              <CharCircle id={p.char} size={28} dim={p.id !== s.askerId && p.id !== s.targetId} />
              <span className="text-[9px] text-white/45 truncate max-w-[3.2rem]">{p.name}</span>
              <span className="text-[10px] font-black text-amber-200 tabular-nums">{s.scores[p.id] || 0}</span>
            </div>
          ))}
        </div>

        <p className="text-center text-[10px] text-white/25 mt-2 flex items-center justify-center gap-1">
          <Trophy size={10} /> {L('أكمل الجولات لتحصل على 5 عملات', 'Finish the rounds to earn 5 coins')}
        </p>
      </div>
    </div>
  )
}

/* ────────────────────────── الصفحة ────────────────────────── */

export default function SparkPage() {
  const navigate = useNavigate()
  const { addCoins } = useProfile()
  const { L } = useLang()
  const [stage, setStage] = useState('loading')
  const [session, setSession] = useState(null)
  const [saved, setSaved] = useState(null)
  const [askResume, setAskResume] = useState(false)

  useEffect(() => {
    let alive = true
    db.get('sessions', DOC)
      .then((row) => {
        if (!alive) return
        const sv = row && row[DOC]
        if (sv && sv.phase && sv.phase !== 'finished' && Array.isArray(sv.players) && sv.players.length) {
          setSaved(sv)
          setAskResume(true)
        }
        setStage('home')
      })
      .catch(() => { if (alive) setStage('home') })
    return () => { alive = false }
  }, [])

  const persist = useCallback(async (next) => {
    setSession(next)
    try {
      await db.upsert('sessions', { [DOC]: next, savedAt: new Date().toISOString() }, DOC)
    } catch (e) { /* الحفظ التلقائي اختياري */ }
  }, [])

  const startWith = (players) => {
    setSaved(null)
    setAskResume(false)
    persist(buildSession(players))
    setStage('play')
  }

  if (stage === 'loading') {
    return (
      <div className="relative min-h-full grid place-items-center bg-[#05070f]">
        <Atmos />
        <Zap size={54} className="relative anim-float" style={{ color: '#ffb02e', filter: 'drop-shadow(0 0 22px rgba(255,84,40,0.9))' }} />
      </div>
    )
  }

  if (stage === 'play' && session) {
    return (
      <SparkPlay
        session={session}
        persist={persist}
        addCoins={addCoins}
        onExit={() => navigate('/games')}
        onRestart={() => startWith(session.players)}
        onNewPlayers={() => { setSession(null); setStage('setup') }}
      />
    )
  }

  if (stage === 'setup') {
    return (
      <SparkSetup
        onStart={startWith}
        onBack={() => setStage('home')}
      />
    )
  }

  const savedAsker = saved ? (saved.players || []).find((p) => p.id === saved.askerId) : null

  return (
    <>
      <SparkHome
        count={SPARK_QUESTIONS.length}
        saved={saved}
        onStart={() => { sfx.reveal(); setStage('setup') }}
        onOpenSaved={() => { sfx.tap(); setAskResume(true) }}
        onBack={() => navigate('/games')}
      />

      <Modal open={askResume && !!saved} onClose={() => setAskResume(false)} title={L('لعبتك محفوظة', 'Your game is saved')}>
        {saved && (
          <>
            <div className="flex flex-wrap justify-center gap-1.5 mb-3">
              {(saved.players || []).map((p) => (
                <CharCircle key={p.id} id={p.char} size={36} />
              ))}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center">
              <div className="text-sm font-bold">
                {L(
                  'الجولة ' + ((saved.roundIndex || 0) + 1) + ' · الدور ' + ((saved.turnIndex || 0) + 1) + ' من ' + (saved.players || []).length,
                  'Round ' + ((saved.roundIndex || 0) + 1) + ' · turn ' + ((saved.turnIndex || 0) + 1) + ' of ' + (saved.players || []).length,
                )}
              </div>
              <div className="text-[11px] text-white/45 mt-1">
                {L(
                  (saved.players || []).length + ' لاعبين — على الدور: ' + (savedAsker ? savedAsker.name : '—'),
                  (saved.players || []).length + ' players — turn: ' + (savedAsker ? savedAsker.name : '—'),
                )}
              </div>
            </div>

            <div className="grid gap-2.5 mt-4">
              <NeonButton
                onClick={() => { setAskResume(false); setSession(saved); setStage('play') }}
                className="w-full py-3.5 flex items-center justify-center gap-2"
              >
                <Play size={17} className="fill-white" /> {L('استكمال الدور', 'Continue the round')}
              </NeonButton>
              <NeonButton
                variant="ghost"
                onClick={() => startWith(saved.players)}
                className="w-full py-3 flex items-center justify-center gap-2 text-base"
              >
                <RotateCcw size={15} /> {L('دور جديد بنفس اللاعبين', 'New round, same players')}
              </NeonButton>
              <button
                onClick={() => { sfx.tap(); setAskResume(false); setSaved(null); setStage('setup') }}
                className="w-full rounded-2xl border border-rose-300/25 bg-rose-400/10 py-3 text-sm font-bold text-rose-200 active:scale-[0.98] transition"
              >
                {L('البدء من الصفر', 'Start from scratch')}
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  )
}
