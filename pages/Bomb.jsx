import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X, Play, RotateCcw, Bomb as BombIcon, Hand, Trophy, Flame, Volume2, VolumeX, Type, Sparkles, Shuffle,
} from 'lucide-react'
import { db } from '../lib/db'
import { Avatar, NeonButton, TopBar } from '../components/ui'
import PlayerEditor, { newPlayer, validatePlayers } from '../components/PlayerEditor'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

const DOC = 'bomb'
const MUTE_KEY = 'sharara:bomb-muted'

const AR_LETTERS = ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي']
const EN_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

// مقاطع: بدايات (مـ…) ونهايات (…ـار)
const AR_STARTS = ['مـ', 'بـ', 'كـ', 'سـ', 'فـ', 'نـ', 'جـ', 'رـ', 'لـ', 'عـ', 'تـ', 'حـ', 'شـ', 'قـ', 'هـ']
const AR_ENDS = ['…ـار', '…ـان', '…ـور', '…ـية', '…ـين', '…ـاب', '…ـون', '…ـة', '…ـاد', '…ـيل']
const EN_STARTS = ['ST…', 'BR…', 'CH…', 'PL…', 'TR…', 'GR…', 'SP…', 'FL…', 'CR…', 'SH…']
const EN_ENDS = ['…ING', '…ER', '…TION', '…LY', '…NESS', '…MENT', '…OUS', '…AL']

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

function makePrompt(mode, lang) {
  const ar = lang !== 'en'
  const kinds = mode === 'mixed' ? ['letter', 'start', 'end'] : mode === 'syllables' ? ['start', 'end'] : ['letter']
  const kind = pick(kinds)
  if (kind === 'letter') {
    return { kind, label: ar ? pick(AR_LETTERS) : pick(EN_LETTERS), where: 'start' }
  }
  if (kind === 'start') {
    return { kind, label: ar ? pick(AR_STARTS) : pick(EN_STARTS), where: 'start' }
  }
  return { kind, label: ar ? pick(AR_ENDS) : pick(EN_ENDS), where: 'end' }
}

function buildSession({ players, mode }) {
  return {
    players,
    mode,
    roundIndex: 0,
    turnIndex: 0,
    order: players.map((p) => p.id),
    prompt: makePrompt(mode),
    results: [],
    loserId: null,
    phase: 'play',
    bombId: 'b' + Date.now().toString(36),
    coinsAwarded: false,
    startedAt: new Date().toISOString(),
  }
}

function loadMuted() {
  try { return localStorage.getItem(MUTE_KEY) === '1' } catch (e) { return false }
}

function BombLogo({ size = 40, className = '' }) {
  return (
    <div
      className={'grid place-items-center rounded-2xl anim-float ' + className}
      style={{
        width: size,
        height: size,
        background: 'radial-gradient(circle at 50% 40%, rgba(255,170,40,0.28), rgba(20,8,4,0.9))',
        boxShadow: '0 0 0 1px rgba(255,180,60,0.35), 0 0 26px -6px rgba(255,140,40,0.8)',
      }}
    >
      <BombIcon size={Math.round(size * 0.52)} className="text-amber-300" />
    </div>
  )
}

/* ────────────────────────── الإعداد ────────────────────────── */
function Setup({ saved, onStart, onResume, onDiscard }) {
  const { L, lang } = useLang()
  const [players, setPlayers] = useState(() => [0, 1, 2, 3].map((i) => newPlayer(i)))
  const [mode, setMode] = useState('letters')
  const [error, setError] = useState('')

  const warn = (msg) => {
    sfx.wrong()
    setError(msg)
    setTimeout(() => setError(''), 1900)
  }

  if (saved) {
    return (
      <div className="min-h-full neon-bg">
        <TopBar title={L('قنبلة الحروف', 'Letter Bomb')} />
        <div className="max-w-md mx-auto w-full px-5 py-8">
          <div className="rounded-3xl glass neon-pink p-5 text-center anim-rise">
            <div className="flex justify-center mb-2"><BombLogo size={64} /></div>
            <div className="text-[11px] text-white/45 mb-1">{L('لديك دور محفوظ', 'You have a saved round')}</div>
            <div className="font-display text-2xl text-glow">
              {L('الجولة ' + (saved.roundIndex + 1), 'Round ' + (saved.roundIndex + 1))}
            </div>
            <div className="text-xs text-white/55 mt-2">
              {L(saved.players.length + ' لاعبين', saved.players.length + ' players')}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 mt-4">
              {saved.players.map((p) => <Avatar key={p.id} id={p.avatar} size={34} />)}
            </div>
          </div>
          <div className="grid gap-3 mt-5">
            <NeonButton onClick={onResume} className="w-full py-4 flex items-center justify-center gap-2 text-xl">
              <Play size={18} className="fill-white" /> {L('متابعة الدور', 'Resume round')}
            </NeonButton>
            <NeonButton onClick={onDiscard} variant="ghost" className="w-full py-3.5 flex items-center justify-center gap-2 text-base">
              <RotateCcw size={16} /> {L('دور جديد من البداية', 'Start a new round')}
            </NeonButton>
          </div>
        </div>
      </div>
    )
  }

  const start = () => {
    const res = validatePlayers(players, L)
    if (res.error) { warn(res.error); return }
    if (res.players.length < 2) { warn(L('قنبلة الحروف تحتاج لاعبين اثنين على الأقل', 'Letter Bomb needs at least 2 players')); return }
    sfx.reveal()
    onStart({ players: res.players, mode })
  }

  const modes = [
    { id: 'letters', name: L('حروف', 'Letters'), desc: L('كلمة تبدأ بحرف', 'A word starting with a letter'), Icon: Type },
    { id: 'syllables', name: L('مقاطع', 'Syllables'), desc: L('«مـ…» أو «…ـار»', '“M…” or “…AR”'), Icon: Sparkles },
    { id: 'mixed', name: L('مختلط', 'Mixed'), desc: L('حروف ومقاطع معًا', 'Letters and syllables'), Icon: Shuffle },
  ]

  return (
    <div className="min-h-full neon-bg flex flex-col">
      <TopBar title={L('قنبلة الحروف', 'Letter Bomb')} />
      <div className="flex-1 max-w-3xl mx-auto w-full px-4 md:px-6 py-4">
        <div className="text-center mb-5 anim-rise">
          <div className="flex justify-center mb-1"><BombLogo size={70} /></div>
          <p className="text-xs text-white/50 leading-relaxed max-w-md mx-auto mt-2">
            {L(
              'قنبلة مخفية الوقت… قل كلمة صحيحة ثم مرّر الهاتف. من تنفجر عنده يخسر الجولة.',
              'The bomb’s timer is secret… say a valid word, then pass the phone. Whoever holds it when it blows loses the round.',
            )}
          </p>
        </div>

        <PlayerEditor players={players} setPlayers={setPlayers} min={2} max={12} onError={warn} />

        <section className="rounded-3xl glass p-4 mt-3">
          <h2 className="font-display text-xl mb-3 text-glow">{L('نوع التحدي', 'Challenge type')}</h2>
          <div className="grid grid-cols-3 gap-2">
            {modes.map(({ id, name, desc, Icon }) => (
              <button
                key={id}
                onClick={() => { sfx.tap(); setMode(id) }}
                className={
                  'rounded-2xl px-2 py-3 flex flex-col items-center gap-1 transition active:scale-95 ' +
                  (mode === id
                    ? 'bg-gradient-to-b from-amber-400/30 to-rose-500/20 text-white neon-pink'
                    : 'bg-white/[0.04] border border-white/10 text-white/60 hover:bg-white/10')
                }
              >
                <Icon size={17} className={mode === id ? 'text-amber-200' : 'text-white/40'} />
                <span className="text-sm font-black">{name}</span>
                <span className="text-[9px] text-white/40 text-center leading-tight">{desc}</span>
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
    </div>
  )
}

/* ────────────────────────── اللعب ────────────────────────── */
function BombPlay({ session, persist, addCoins, onExit, onNewGame }) {
  const { L, lang } = useLang()
  const s = session
  const [progress, setProgress] = useState(0)
  const [muted, setMuted] = useState(loadMuted)
  const [shake, setShake] = useState(false)
  const [flash, setFlash] = useState(false)

  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const sessionRef = useRef(session)
  sessionRef.current = session
  const endsAt = useRef(0)
  const currentIdRef = useRef(null)

  const players = s.players || []
  const round = { turnIndex: s.turnIndex || 0, order: s.order || players.map((p) => p.id), loserId: s.loserId }
  const current = useMemo(
    () => players.find((p) => p.id === round.order[round.turnIndex % round.order.length]) || players[0],
    [players, round.turnIndex, round.loserId], // eslint-disable-line react-hooks/exhaustive-deps
  )
  currentIdRef.current = current ? current.id : null

  const play = useCallback((name, arg) => {
    if (mutedRef.current) return
    const fn = sfx[name]
    if (typeof fn === 'function') fn(arg)
  }, [])

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    try { localStorage.setItem(MUTE_KEY, next ? '1' : '0') } catch (e) { /* ignore */ }
    if (!next) play('tap')
    else try { sfx.tap() } catch (e) { /* ignore */ }
  }

  const apply = useCallback((patch) => {
    const cur = sessionRef.current
    const next = typeof patch === 'function' ? patch(cur) : { ...cur, ...patch }
    persist(next)
  }, [persist])

  const boom = useCallback(() => {
    play('boom')
    setFlash(true)
    setShake(true)
    try { if (navigator.vibrate) navigator.vibrate([0, 220, 90, 380]) } catch (e) { /* ignore */ }
    setTimeout(() => setShake(false), 700)
    setTimeout(() => setFlash(false), 900)
    apply((prev) => ({
      ...prev,
      phase: 'boom',
      loserId: currentIdRef.current,
      results: [...prev.results, { index: prev.roundIndex, prompt: prev.prompt, loserId: currentIdRef.current }],
    }))
  }, [apply, play])

  /* القنبلة: وقت عشوائي 10–40 ثانية، تكتكة تتسارع، بلا عدّاد ظاهر */
  useEffect(() => {
    if (s.phase !== 'play') { setProgress(0); return }
    const total = 10000 + Math.random() * 30000
    const started = Date.now()
    endsAt.current = started + total
    let tickTimer = null
    let beatTimer = null
    let dead = false

    const scheduleTick = () => {
      if (dead) return
      const left = endsAt.current - Date.now()
      if (left <= 0) { boom(); return }
      const p = Math.min(1, 1 - left / total)
      setProgress(p)
      play('bombTick', p)
      try {
        if (navigator.vibrate) navigator.vibrate(Math.round(8 + p * 45))
      } catch (e) { /* ignore */ }
      const gap = 950 - p * 720
      tickTimer = setTimeout(scheduleTick, Math.max(190, gap))
    }

    const beat = () => {
      if (dead) return
      const left = endsAt.current - Date.now()
      if (left <= 0) return
      const p = Math.min(1, 1 - left / total)
      play('heartbeat', p)
      beatTimer = setTimeout(beat, Math.max(520, 1250 - p * 700))
    }

    scheduleTick()
    beatTimer = setTimeout(beat, 600)

    return () => {
      dead = true
      clearTimeout(tickTimer)
      clearTimeout(beatTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.bombId])

  const pass = () => {
    play('tick')
    try { if (navigator.vibrate) navigator.vibrate(12) } catch (e) { /* ignore */ }
    apply((prev) => ({ ...prev, turnIndex: (prev.turnIndex + 1) % prev.order.length }))
  }

  const nextRound = () => {
    sfx.reveal()
    apply((prev) => ({
      ...prev,
      roundIndex: prev.roundIndex + 1,
      turnIndex: 0,
      order: [...prev.order].sort(() => Math.random() - 0.5),
      prompt: makePrompt(prev.mode, lang),
      loserId: null,
      phase: 'play',
      bombId: 'b' + Date.now().toString(36),
    }))
  }

  const finish = () => {
    if (!s.coinsAwarded) addCoins(5)
    sfx.win()
    apply({ phase: 'finished', coinsAwarded: true })
  }

  const tally = useMemo(() => {
    const t = {}
    players.forEach((p) => { t[p.id] = 0 })
    ;(s.results || []).forEach((r) => { if (r.loserId) t[r.loserId] = (t[r.loserId] || 0) + 1 })
    return t
  }, [players, s.results])

  const promptHint = (prompt) => {
    if (!prompt) return ''
    if (prompt.where === 'end') {
      return L('كلمة تنتهي بالمقطع', 'A word ending with')
    }
    return prompt.kind === 'letter'
      ? L('كلمة تبدأ بحرف', 'A word starting with')
      : L('كلمة تبدأ بالمقطع', 'A word starting with')
  }

  /* ── النتيجة النهائية ── */
  if (s.phase === 'finished') {
    const sorted = [...players].sort((a, b) => tally[a.id] - tally[b.id])
    const winner = sorted[0]
    return (
      <div className="min-h-full neon-bg">
        <div className="max-w-xl mx-auto w-full px-4 py-6">
          <div className="text-center anim-pop">
            <Trophy size={52} className="mx-auto text-amber-300 anim-float" style={{ filter: 'drop-shadow(0 0 20px rgba(255,200,60,0.9))' }} />
            <h1 className="font-display text-3xl text-glow mt-2">{L('النتيجة النهائية', 'Final results')}</h1>
            <p className="text-xs text-white/50 mt-1">{L('أقل عدد انفجارات يصمد في الصدارة', 'Fewest explosions wins')}</p>
          </div>

          <div className="mt-5 rounded-3xl glass neon-cyan p-4 text-center">
            <div className="text-[11px] text-white/45">{L('الفائز', 'Winner')}</div>
            <div className="mt-2 flex items-center justify-center gap-2">
              <Avatar id={winner.avatar} size={44} />
              <span className="font-display text-2xl">{winner.name}</span>
            </div>
            <div className="text-[11px] text-white/45 mt-1">
              {L(tally[winner.id] + ' انفجار', tally[winner.id] + ' explosions')}
            </div>
          </div>

          <div className="mt-4 grid gap-2">
            {sorted.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.05] border border-white/10 px-3 py-2.5">
                <span className="w-5 text-center text-xs font-black text-white/40">{i + 1}</span>
                <Avatar id={p.avatar} size={34} />
                <span className="flex-1 font-bold text-sm truncate">{p.name}</span>
                <span className="flex items-center gap-1 text-xs font-black text-amber-200">
                  <Flame size={12} /> {tally[p.id]}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-emerald-400/10 border border-emerald-300/30 px-4 py-3 text-center text-sm font-bold text-emerald-200">
            {L('+5 عملات — أكملت دورًا كاملًا', '+5 coins — round completed')}
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <NeonButton onClick={onNewGame} className="w-full py-3.5 flex items-center justify-center gap-2">
              <RotateCcw size={16} /> {L('دور جديد', 'New round')}
            </NeonButton>
            <NeonButton onClick={onExit} variant="ghost" className="w-full py-3.5 flex items-center justify-center gap-2">
              {L('الرئيسية', 'Home')}
            </NeonButton>
          </div>
        </div>
      </div>
    )
  }

  /* ── الانفجار ── */
  if (s.phase === 'boom') {
    const loser = players.find((p) => p.id === s.loserId) || current
    return (
      <div className={'min-h-full neon-bg relative ' + (shake ? 'shake-hard' : '')}>
        {flash && <div className="flash-red fixed inset-0 z-50 pointer-events-none" />}
        <div className="max-w-md mx-auto w-full px-5 py-10 text-center">
          <div className="text-6xl anim-pop">💥</div>
          <h1 className="font-display text-4xl text-glow mt-3">{L('انفجرت!', 'Boom!')}</h1>
          <p className="text-white/50 text-sm mt-2">{L('القنبلة كانت في يد', 'The bomb was with')}</p>
          <div className="mt-4 inline-flex items-center gap-3 rounded-3xl glass neon-pink px-5 py-3">
            <Avatar id={loser.avatar} size={46} />
            <span className="font-display text-2xl">{loser.name}</span>
          </div>

          <div className="mt-5 rounded-2xl bg-white/[0.05] border border-white/10 px-4 py-3">
            <div className="text-[11px] text-white/45">{promptHint(s.prompt)}</div>
            <div className="font-display text-4xl text-amber-200 mt-1">{s.prompt ? s.prompt.label : '—'}</div>
          </div>

          <div className="mt-4 rounded-2xl glass p-3 text-start">
            <div className="text-[11px] text-white/40 mb-2 px-1">{L('عدد الانفجارات', 'Explosions')}</div>
            <div className="grid gap-1.5">
              {players
                .slice()
                .sort((a, b) => tally[b.id] - tally[a.id])
                .map((p) => (
                  <div key={p.id} className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-2.5 py-1.5">
                    <Avatar id={p.avatar} size={26} />
                    <span className="flex-1 text-xs font-bold truncate">{p.name}</span>
                    <span className="flex items-center gap-1 text-[11px] font-black text-amber-200">
                      <Flame size={11} /> {tally[p.id]}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-5">
            <NeonButton onClick={nextRound} className="w-full py-3.5 flex items-center justify-center gap-2">
              <RotateCcw size={15} /> {L('جولة جديدة', 'New round')}
            </NeonButton>
            <NeonButton onClick={finish} variant="ghost" className="w-full py-3.5 flex items-center justify-center gap-2">
              <Trophy size={15} /> {L('النتيجة النهائية', 'Final results')}
            </NeonButton>
          </div>
        </div>
      </div>
    )
  }

  /* ── اللعب ── */
  const p = progress
  const hot = p > 0.78
  const warm = p > 0.5
  const glowColor = hot ? 'rgba(255,60,60,0.6)' : warm ? 'rgba(255,150,40,0.5)' : 'rgba(255,190,70,0.28)'

  return (
    <div className={'min-h-full neon-bg flex flex-col ' + (shake ? 'shake-hard' : '')}>
      {flash && <div className="flash-red fixed inset-0 z-50 pointer-events-none" />}

      <header className="sticky top-0 z-30 px-3 pt-3 pb-2 backdrop-blur-xl bg-[#08040f]/80 border-b border-white/5">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BombLogo size={38} />
            <div className="leading-tight">
              <div className="font-display text-lg">{L('قنبلة الحروف', 'Letter Bomb')}</div>
              <div className="text-[10px] text-white/40">{L('الجولة ' + (s.roundIndex + 1), 'Round ' + (s.roundIndex + 1))}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={toggleMute}
              className="w-10 h-10 grid place-items-center rounded-xl glass text-white/70 active:scale-95"
              aria-label={muted ? L('تشغيل الصوت', 'Unmute') : L('كتم الصوت', 'Mute')}
            >
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <button
              onClick={() => { sfx.tap(); onExit() }}
              className="w-10 h-10 grid place-items-center rounded-xl glass text-white/60 active:scale-95"
              aria-label={L('خروج', 'Exit')}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-2xl mx-auto w-full px-5 py-4 flex flex-col">
        <div className="text-center">
          <div className="text-[11px] text-white/40">{L('الدور على', 'Turn')}</div>
          <div className="mt-1 inline-flex items-center gap-2 rounded-full glass neon-pink px-4 py-1.5">
            <Avatar id={current.avatar} size={30} />
            <span className="font-display text-xl">{current.name}</span>
          </div>
        </div>

        {/* البطاقة الدائرية النيون */}
        <div className="relative grid place-items-center mt-5">
          <div
            className="absolute w-64 h-64 rounded-full blur-3xl transition-all duration-500"
            style={{ background: glowColor, opacity: 0.5 + p * 0.5 }}
          />
          <div
            className="relative grid place-items-center rounded-full transition-transform duration-500"
            style={{
              width: 238,
              height: 238,
              transform: 'scale(' + (1 + p * 0.07) + ')',
              background: 'radial-gradient(circle at 50% 38%, rgba(255,190,70,0.20), rgba(10,5,16,0.94) 70%)',
              boxShadow:
                '0 0 0 2px rgba(255,190,70,' + (0.35 + p * 0.5) + '), 0 0 60px -14px ' + glowColor +
                ', inset 0 0 60px -30px rgba(255,190,70,0.9)',
            }}
          >
            <div className="text-center px-4">
              <div className="text-[10px] tracking-[0.25em] text-amber-200/70 font-black">{promptHint(s.prompt)}</div>
              <div
                className="font-display leading-none mt-2 text-amber-200"
                style={{
                  fontSize: s.prompt && String(s.prompt.label).length > 3 ? 58 : 88,
                  textShadow: '0 0 24px rgba(255,190,70,0.85), 0 0 70px rgba(255,120,40,0.5)',
                }}
              >
                {s.prompt ? s.prompt.label : '—'}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-white/35 mt-4">
          {L('قل كلمة صحيحة بصوت عالٍ… الوقت مجهول!', 'Say a valid word out loud… nobody knows the timer!')}
        </p>

        <div className="flex-1" />

        <NeonButton onClick={pass} className="w-full py-4 text-xl flex items-center justify-center gap-2">
          <Hand size={20} /> {L('مرّرت الهاتف', 'Passed the phone')}
        </NeonButton>

        {/* شريط اللاعبين مع عدد الانفجارات */}
        <div className="mt-3 rounded-2xl glass px-2 py-2 flex items-center gap-2 overflow-x-auto">
          {players.map((pl) => (
            <div
              key={pl.id}
              className={
                'flex flex-col items-center gap-0.5 shrink-0 min-w-[3rem] rounded-xl px-1 py-1 ' +
                (pl.id === current.id ? 'bg-amber-400/15' : '')
              }
            >
              <Avatar id={pl.avatar} size={28} dim={pl.id !== current.id} />
              <span className="text-[9px] text-white/50 truncate max-w-[3.4rem]">{pl.name}</span>
              <span className="text-[10px] font-black text-amber-200 tabular-nums flex items-center gap-0.5">
                <Flame size={9} /> {tally[pl.id]}
              </span>
            </div>
          ))}
        </div>

        <p className="text-center text-[10px] text-white/25 mt-2 flex items-center justify-center gap-1">
          <Trophy size={10} /> {L('أكمل الدور لتحصل على 5 عملات', 'Finish the round to earn 5 coins')}
        </p>
      </div>
    </div>
  )
}

/* ────────────────────────── الصفحة ────────────────────────── */
export default function BombPage() {
  const navigate = useNavigate()
  const { addCoins } = useProfile()
  const [stage, setStage] = useState('loading')
  const [session, setSession] = useState(null)
  const [saved, setSaved] = useState(null)

  useEffect(() => {
    let alive = true
    db.get('sessions', DOC)
      .then((row) => {
        if (!alive) return
        const sv = row && row[DOC]
        if (
          sv && sv.phase && sv.phase !== 'finished' &&
          Array.isArray(sv.players) && sv.players.length &&
          sv.prompt && Array.isArray(sv.order)
        ) setSaved(sv)
        setStage('setup')
      })
      .catch(() => { if (alive) setStage('setup') })
    return () => { alive = false }
  }, [])

  const persist = useCallback(async (next) => {
    setSession(next)
    try {
      await db.upsert('sessions', { [DOC]: next, savedAt: new Date().toISOString() }, DOC)
    } catch (e) { /* الحفظ التلقائي اختياري */ }
  }, [])

  const startNew = (config) => {
    setSaved(null)
    persist(buildSession(config))
    setStage('play')
  }

  if (stage === 'loading') {
    return (
      <div className="min-h-full neon-bg grid place-items-center">
        <BombLogo size={72} />
      </div>
    )
  }

  if (stage === 'play' && session) {
    return (
      <BombPlay
        session={session}
        persist={persist}
        addCoins={addCoins}
        onExit={() => navigate('/games')}
        onNewGame={() => { setSaved(null); setSession(null); setStage('setup') }}
      />
    )
  }

  return (
    <Setup
      saved={saved}
      onStart={startNew}
      onResume={() => { sfx.tap(); setSession(saved); setStage('play') }}
      onDiscard={() => { sfx.tap(); setSaved(null) }}
    />
  )
}
