import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X, Play, RotateCcw, Check, SkipForward, Volume2, VolumeX, Users, Clock,
  Repeat2, Settings2, Home as HomeIcon, Ban, ChevronRight,
} from 'lucide-react'
import { db } from '../lib/db'
import { NeonButton, TopBar } from '../components/ui'
import { GLOW_CARDS, glowCardView } from '../gameData'
import { useProfile } from '../hooks/useProfile'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

const DOC = 'glow'
const SETTINGS_KEY = 'sharara:glow-settings'
const MUTE_KEY = 'sharara:glow-muted'
const DURATIONS = [60, 90, 120]
const DEFAULT_NAMES = ['الفريق الأول', 'الفريق الثاني', 'الفريق الثالث', 'الفريق الرابع']

function defaultNames(L) {
  return [
    L('الفريق الأول', 'Team One'),
    L('الفريق الثاني', 'Team Two'),
    L('الفريق الثالث', 'Team Three'),
    L('الفريق الرابع', 'Team Four'),
  ]
}

/* ────────────────────────── إعدادات محفوظة على الجهاز ────────────────────────── */
function loadSettings() {
  const base = { teamCount: 2, names: [...DEFAULT_NAMES], duration: 60, roundsPerTeam: 2 }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return base
    const p = JSON.parse(raw)
    return {
      teamCount: [2, 3, 4].includes(Number(p.teamCount)) ? Number(p.teamCount) : 2,
      names: Array.isArray(p.names) && p.names.length === 4
        ? p.names.map((n, i) => (typeof n === 'string' && n.trim() ? n : DEFAULT_NAMES[i]))
        : [...DEFAULT_NAMES],
      duration: DURATIONS.includes(Number(p.duration)) ? Number(p.duration) : 60,
      roundsPerTeam: Number(p.roundsPerTeam) >= 1 && Number(p.roundsPerTeam) <= 5 ? Number(p.roundsPerTeam) : 2,
    }
  } catch (e) {
    return base
  }
}

function saveSettings(s) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)) } catch (e) { /* تجاهل */ }
}

function loadMuted() {
  try { return localStorage.getItem(MUTE_KEY) === '1' } catch (e) { return false }
}

/* ────────────────────────── منطق الجلسة ────────────────────────── */
function drawCard(used) {
  let pool = GLOW_CARDS.map((_, i) => i).filter((i) => !used.includes(i))
  let nextUsed = used
  if (!pool.length) {
    nextUsed = []
    pool = GLOW_CARDS.map((_, i) => i)
  }
  const idx = pool[Math.floor(Math.random() * pool.length)]
  return { card: { ...GLOW_CARDS[idx], i: idx }, used: [...nextUsed, idx] }
}

function buildSession({ names, duration, roundsPerTeam }) {
  const { card, used } = drawCard([])
  return {
    teams: names.map((name, i) => ({ id: 't' + i, name, score: 0 })),
    duration,
    roundsPerTeam,
    roundIndex: 0,
    phase: 'countdown',
    used,
    card,
    seen: [],
    timeLeft: duration,
    coinsAwarded: false,
    startedAt: new Date().toISOString(),
  }
}

const totalRoundsOf = (s) => s.teams.length * s.roundsPerTeam
const teamIndexOf = (s, roundIndex) => roundIndex % s.teams.length

/* ────────────────────────── الإعداد ────────────────────────── */
function Setup({ saved, initial, onStart, onResume, onDiscard }) {
  const { L } = useLang()
  const defaults = defaultNames(L)
  const [teamCount, setTeamCount] = useState(initial.teamCount)
  const [names, setNames] = useState(() => initial.names.map((n, i) => (DEFAULT_NAMES.includes(n) ? defaults[i] : n)))
  const [duration, setDuration] = useState(initial.duration)
  const [roundsPerTeam, setRoundsPerTeam] = useState(initial.roundsPerTeam)

  const setName = (i, v) => setNames((n) => n.map((x, j) => (j === i ? v : x)))
  const begin = () => {
    const finalNames = names
      .slice(0, teamCount)
      .map((n, i) => (n.trim() ? n.trim() : defaults[i]))
    const cfg = { teamCount, names, duration, roundsPerTeam }
    saveSettings(cfg)
    sfx.reveal()
    onStart({ names: finalNames, duration, roundsPerTeam })
  }

  return (
    <div className="min-h-full neon-bg flex flex-col">
      <TopBar title={L('وهج الكلمة', 'Word Glow')} />

      <div className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 py-4">
        <div className="text-center mb-5 anim-rise">
          <div className="text-5xl mb-1 anim-glow">✨</div>
          <h2 className="font-display text-2xl md:text-3xl text-glow">
            {L('اشرح… بدون أن تنطق المحظور', 'Explain it — without the banned words')}
          </h2>
          <p className="text-xs md:text-sm text-white/45 mt-1 leading-relaxed max-w-md mx-auto">
            {L(
              'بطاقة فيها كلمة سرية وثلاث كلمات محظورة. وصّل الكلمة لفريقك قبل أن ينتهي الوقت.',
              'A card with one secret word and three forbidden ones. Get your team to guess it before time runs out.',
            )}
          </p>
        </div>

        {saved && (
          <div className="mb-4 rounded-3xl glass neon-pink p-4 anim-rise">
            <div className="flex items-center gap-3">
              <div className="text-3xl">💾</div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] text-white/45">{L('لديك دور محفوظ', 'You have a saved round')}</div>
                <div className="font-display text-xl truncate">
                  {L('الجولة ' + Math.min(saved.roundIndex + 1, totalRoundsOf(saved)) + ' من ' + totalRoundsOf(saved), 'Round ' + Math.min(saved.roundIndex + 1, totalRoundsOf(saved)) + ' of ' + totalRoundsOf(saved))}
                  {' · '}
                  {saved.teams[teamIndexOf(saved, saved.roundIndex)]?.name}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <NeonButton onClick={onResume} className="w-full py-3 flex items-center justify-center gap-2 text-base">
                <Play size={16} className="fill-white" /> {L('متابعة', 'Resume')}
              </NeonButton>
              <NeonButton onClick={onDiscard} variant="ghost" className="w-full py-3 flex items-center justify-center gap-2 text-base">
                <RotateCcw size={16} /> {L('دور جديد', 'New round')}
              </NeonButton>
            </div>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-2 items-start">
          <section className="rounded-3xl glass p-4">
            <h3 className="font-display text-xl flex items-center gap-2 mb-3 text-glow">
              <Users size={18} className="text-emerald-300" /> {L('الفرق', 'Teams')}
            </h3>
            <div className="flex gap-2 mb-3">
              {[2, 3, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => { sfx.tap(); setTeamCount(n) }}
                  className={
                    'flex-1 rounded-2xl py-2.5 font-display text-lg transition active:scale-95 ' +
                    (teamCount === n
                      ? 'bg-gradient-to-br from-emerald-300 to-teal-500 text-[#031018] neon-cyan'
                      : 'bg-white/[0.05] border border-white/10 text-white/60')
                  }
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="grid gap-2">
              {Array.from({ length: teamCount }).map((_, i) => (
                <div key={i} className="flex items-center gap-2 rounded-2xl bg-white/[0.04] border border-white/10 px-3">
                  <span className="w-6 h-6 shrink-0 grid place-items-center rounded-full bg-emerald-400/20 text-[11px] font-black text-emerald-200">
                    {i + 1}
                  </span>
                  <input
                    value={names[i] || ''}
                    onChange={(e) => setName(i, e.target.value)}
                    maxLength={16}
                    placeholder={defaults[i]}
                    className="flex-1 bg-transparent py-2.5 text-sm text-white placeholder:text-white/30 outline-none min-w-0"
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-3">
            <section className="rounded-3xl glass p-4">
              <h3 className="font-display text-xl flex items-center gap-2 mb-3 text-glow">
                <Clock size={18} className="text-fuchsia-300" /> {L('مدة الجولة', 'Round length')}
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    onClick={() => { sfx.tap(); setDuration(d) }}
                    className={
                      'rounded-2xl py-3 font-display text-lg transition active:scale-95 ' +
                      (duration === d
                        ? 'bg-gradient-to-br from-fuchsia-400 to-purple-600 text-white neon-pink'
                        : 'bg-white/[0.05] border border-white/10 text-white/60')
                    }
                  >
                    {d} {L('ث', 's')}
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-3xl glass p-4">
              <h3 className="font-display text-xl flex items-center gap-2 mb-3 text-glow">
                <Repeat2 size={18} className="text-cyan-300" /> {L('جولات لكل فريق', 'Rounds per team')}
              </h3>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => { sfx.tap(); setRoundsPerTeam(n) }}
                    className={
                      'h-11 rounded-2xl font-display text-lg transition active:scale-90 ' +
                      (roundsPerTeam === n
                        ? 'bg-gradient-to-br from-cyan-300 to-blue-500 text-[#031018] neon-cyan'
                        : 'bg-white/[0.05] border border-white/10 text-white/60')
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-white/35 mt-2">
                {L('مجموع الجولات: ' + teamCount * roundsPerTeam, 'Total rounds: ' + teamCount * roundsPerTeam)}
              </p>
            </section>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 z-30 px-4 pb-[calc(0.9rem_+_var(--sab))] pt-3 bg-gradient-to-t from-[#08040f] via-[#08040f]/92 to-transparent">
        <div className="max-w-4xl mx-auto">
          <NeonButton onClick={begin} className="w-full py-4 text-2xl">
            {L('ابدأ اللعب', 'Start playing')}
          </NeonButton>
        </div>
      </div>
    </div>
  )
}

/* ────────────────────────── المؤقّت الدائري ────────────────────────── */
function TimerRing({ left, total }) {
  const r = 26
  const c = 2 * Math.PI * r
  const frac = Math.max(0, Math.min(1, left / total))
  const danger = left <= 10
  return (
    <div className="relative w-16 h-16 md:w-[70px] md:h-[70px] shrink-0">
      <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="5" />
        <circle
          cx="32" cy="32" r={r} fill="none"
          stroke={danger ? '#fb7185' : '#34d399'}
          strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - frac)}
          style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s' }}
        />
      </svg>
      <div className={'absolute inset-0 grid place-items-center font-display text-2xl tabular-nums ' + (danger ? 'text-rose-300' : 'text-emerald-200')}>
        {left}
      </div>
    </div>
  )
}

/* ────────────────────────── اللعب ────────────────────────── */
function GlowPlay({ session, persist, addCoins, onExit, onReplay, onEditSettings }) {
  const { L, lang } = useLang()
  const s = session
  const [timeLeft, setTimeLeft] = useState(typeof s.timeLeft === 'number' ? s.timeLeft : s.duration)
  const [countdown, setCountdown] = useState(3)
  const [muted, setMuted] = useState(loadMuted)
  const [pulse, setPulse] = useState(null)
  const timeRef = useRef(timeLeft)
  timeRef.current = timeLeft
  const finishingRef = useRef(false)
  const tapRef = useRef(0)
  const mutedRef = useRef(muted)
  mutedRef.current = muted

  const play = useCallback((name) => {
    if (mutedRef.current) return
    const fn = sfx[name]
    if (typeof fn === 'function') fn()
  }, [])

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    try { localStorage.setItem(MUTE_KEY, next ? '1' : '0') } catch (e) { /* تجاهل */ }
  }

  const save = useCallback((patch) => {
    persist({ ...s, timeLeft: timeRef.current, ...patch })
  }, [s, persist])

  /* عدّ تنازلي ٣-٢-١ قبل الجولة */
  useEffect(() => {
    if (s.phase !== 'countdown') return
    let n = 3
    setCountdown(3)
    play('tap')
    const id = setInterval(() => {
      n -= 1
      if (n <= 0) {
        clearInterval(id)
        setCountdown(0)
        setTimeLeft(s.duration)
        timeRef.current = s.duration
        persist({ ...s, phase: 'play', timeLeft: s.duration })
      } else {
        setCountdown(n)
        play('tick')
      }
    }, 750)
    return () => clearInterval(id)
  }, [s.phase, s.roundIndex, s.duration, persist, play, s])

  /* المؤقّت */
  useEffect(() => {
    if (s.phase !== 'play') return
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [s.phase, s.roundIndex])

  const finishRound = useCallback(() => {
    if (finishingRef.current) return
    finishingRef.current = true
    const teamIdx = teamIndexOf(s, s.roundIndex)
    const correct = s.seen.filter((x) => x.ok).length
    const teams = s.teams.map((t, i) => (i === teamIdx ? { ...t, score: t.score + correct } : t))
    persist({ ...s, teams, phase: 'roundEnd', timeLeft: 0 })
    play('wrong')
    setTimeout(() => { finishingRef.current = false }, 400)
  }, [s, persist, play])

  useEffect(() => {
    if (s.phase !== 'play') return
    if (timeLeft <= 0) {
      finishRound()
      return
    }
    if (timeLeft <= 10) play('tick')
  }, [timeLeft, s.phase, finishRound, play])

  /* بطاقة جديدة */
  const nextCard = (ok) => {
    if (s.phase !== 'play' || timeLeft <= 0) return
    const now = Date.now()
    if (now - tapRef.current < 260) return
    tapRef.current = now
    const seen = [...s.seen, { word: glowCardView(s.card, lang).w, ok }]
    const { card, used } = drawCard(s.used)
    setPulse(ok ? 'ok' : 'skip')
    setTimeout(() => setPulse(null), 320)
    play(ok ? 'coin' : 'flip')
    save({ seen, card, used })
  }

  /* الجولة التالية */
  const nextRound = () => {
    const total = totalRoundsOf(s)
    const next = s.roundIndex + 1
    if (next >= total) {
      if (!s.coinsAwarded) addCoins(5)
      play('win')
      persist({ ...s, phase: 'finished', coinsAwarded: true })
      return
    }
    const { card, used } = drawCard(s.used)
    play('reveal')
    persist({
      ...s,
      roundIndex: next,
      card,
      used,
      seen: [],
      phase: 'countdown',
      timeLeft: s.duration,
    })
  }

  const exit = () => {
    save({})
    onExit()
  }

  /* ── النتائج النهائية ── */
  if (s.phase === 'finished') {
    const ranked = [...s.teams].sort((a, b) => b.score - a.score)
    const top = ranked[0]
    const tied = ranked.filter((t) => t.score === top.score)
    return (
      <div className="min-h-full neon-bg">
        <div className="max-w-xl mx-auto w-full px-4 md:px-6 py-6">
          <div className="text-center anim-pop">
            <div className="text-6xl mb-2">{tied.length > 1 ? '🤝' : '🏆'}</div>
            <h1 className="font-display text-3xl text-glow">
              {tied.length > 1 ? L('تعادل!', 'It’s a tie!') : L('الفائز: ' + top.name, 'Winner: ' + top.name)}
            </h1>
            <p className="text-xs text-white/45 mt-1">
              {tied.length > 1
                ? L(tied.map((t) => t.name).join(' و ') + ' بنفس النقاط', tied.map((t) => t.name).join(' & ') + ' on the same score')
                : L('أفضل فريق في وهج الكلمة', 'The best team in Word Glow')}
            </p>
          </div>

          <div className="mt-5 grid gap-2">
            {ranked.map((t, i) => (
              <div
                key={t.id}
                className={
                  'flex items-center gap-3 rounded-2xl px-3 py-3 border ' +
                  (i === 0 ? 'bg-amber-400/12 border-amber-300/40' : 'bg-white/[0.05] border-white/10')
                }
              >
                <span className={'w-7 h-7 grid place-items-center rounded-full text-xs font-black ' + (i === 0 ? 'bg-amber-300 text-amber-950' : 'bg-white/10 text-white/60')}>
                  {i + 1}
                </span>
                <span className="flex-1 font-bold truncate">{t.name}</span>
                <span className="font-display text-2xl text-amber-200 tabular-nums">{t.score}</span>
                <span className="text-[10px] text-white/35">{L('كلمة', 'words')}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-2xl bg-emerald-400/10 border border-emerald-300/30 px-4 py-3 text-center text-sm font-bold text-emerald-200">
            {L('+5 عملات — أكملت دورًا كاملًا', '+5 coins — round completed')}
          </div>

          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <NeonButton onClick={onReplay} className="w-full py-3.5 flex items-center justify-center gap-2">
              <RotateCcw size={16} /> {L('العب مرة أخرى', 'Play again')}
            </NeonButton>
            <NeonButton onClick={onEditSettings} variant="ghost" className="w-full py-3.5 flex items-center justify-center gap-2">
              <Settings2 size={16} /> {L('تعديل الإعدادات', 'Edit settings')}
            </NeonButton>
          </div>
          <button
            onClick={onExit}
            className="w-full mt-3 rounded-2xl glass py-3 text-sm font-bold text-white/70 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <HomeIcon size={16} /> {L('الرئيسية', 'Home')}
          </button>
        </div>
      </div>
    )
  }

  /* ── نهاية الجولة ── */
  if (s.phase === 'roundEnd') {
    const team = s.teams[teamIndexOf(s, s.roundIndex)]
    const correct = s.seen.filter((x) => x.ok).length
    const skipped = s.seen.length - correct
    const total = totalRoundsOf(s)
    return (
      <div className="min-h-full neon-bg">
        <div className="max-w-xl mx-auto w-full px-4 md:px-6 py-6">
          <div className="text-center">
            <div className="text-[11px] tracking-widest text-white/40 font-black">{L('انتهى الوقت', 'Time’s up')}</div>
            <h1 className="font-display text-3xl text-glow mt-1">{team.name}</h1>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-3xl glass neon-cyan px-4 py-4 text-center">
              <div className="text-[11px] text-white/45">{L('صحيحة', 'Correct')}</div>
              <div className="font-display text-4xl text-emerald-300 tabular-nums">{correct}</div>
            </div>
            <div className="rounded-3xl glass px-4 py-4 text-center">
              <div className="text-[11px] text-white/45">{L('تم تخطّيها', 'Skipped')}</div>
              <div className="font-display text-4xl text-rose-300 tabular-nums">{skipped}</div>
            </div>
          </div>

          {s.seen.length > 0 && (
            <div className="mt-4 rounded-3xl glass p-3">
              <div className="text-[11px] text-white/40 mb-2 px-1">{L('ما خمّنتموه', 'What you guessed')}</div>
              <div className="grid gap-1.5 max-h-72 overflow-y-auto">
                {s.seen.map((x, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-xl bg-white/[0.05] px-3 py-2 text-sm">
                    <span className={x.ok ? 'text-emerald-300' : 'text-rose-300'}>
                      {x.ok ? <Check size={14} /> : <X size={14} />}
                    </span>
                    <span className={'flex-1 truncate ' + (x.ok ? 'text-white' : 'text-white/50 line-through')}>{x.word}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 text-xs text-white/50 text-center">
            {L('الجولة المكتملة ' + Math.min(s.roundIndex + 1, total) + ' من ' + total, 'Completed round ' + Math.min(s.roundIndex + 1, total) + ' of ' + total)}
          </div>

          <NeonButton onClick={nextRound} className="w-full mt-4 py-4 text-xl">
            {s.roundIndex + 1 >= total ? L('اعرض النتائج', 'Show results') : L('الجولة التالية', 'Next round')}
          </NeonButton>
          <button
            onClick={exit}
            className="w-full mt-2 rounded-2xl glass py-3 text-xs font-bold text-white/55 active:scale-[0.98]"
          >
            {L('اخرج واحفظ الدور', 'Exit and save the round')}
          </button>
        </div>
      </div>
    )
  }

  /* ── عدّ تنازلي / لعب ── */
  const team = s.teams[teamIndexOf(s, s.roundIndex)]
  const total = totalRoundsOf(s)
  const correct = s.seen.filter((x) => x.ok).length
  const skipped = s.seen.length - correct
  const card = glowCardView(s.card || GLOW_CARDS[0], lang)

  return (
    <div className="min-h-full flex flex-col neon-bg">
      <header className="sticky top-0 z-30 px-3 pt-3 pb-2 backdrop-blur-xl bg-[#08040f]/85 border-b border-white/5">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <TimerRing left={s.phase === 'play' ? timeLeft : s.duration} total={s.duration} />
            <div className="min-w-0 leading-tight">
              <div className="font-display text-lg truncate text-glow">{team.name}</div>
              <div className="text-[10px] text-white/40">
                {L('الجولة ' + Math.min(s.roundIndex + 1, total) + ' من ' + total, 'Round ' + Math.min(s.roundIndex + 1, total) + ' of ' + total)}
              </div>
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
              onClick={exit}
              className="w-10 h-10 grid place-items-center rounded-xl glass text-white/60 active:scale-95"
              aria-label={L('خروج', 'Exit')}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 w-full max-w-4xl mx-auto px-3 md:px-6 py-3">
        <div className="flex items-center justify-between text-[11px] mb-3">
          <span className="rounded-full bg-white/[0.05] border border-white/10 px-3 py-1.5 text-white/60">
            {card.c}
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-400/12 border border-emerald-300/30 px-3 py-1.5 font-black text-emerald-200 tabular-nums">
              {L('صحيح', 'Correct')} {correct}
            </span>
            <span className="rounded-full bg-rose-500/10 border border-rose-400/30 px-3 py-1.5 font-black text-rose-200 tabular-nums">
              {L('تخطّي', 'Skip')} {skipped}
            </span>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 md:gap-5 items-start">
          {/* الكلمة السرية */}
          <section
            className={
              'relative rounded-[28px] overflow-hidden border border-emerald-300/25 px-5 py-8 md:py-14 text-center ' +
              (pulse === 'ok' ? 'anim-pop' : '')
            }
            style={{
              background: 'radial-gradient(circle at 50% 32%, rgba(80,255,190,0.20), rgba(8,4,15,0.92) 72%)',
              boxShadow: '0 0 0 1px rgba(80,255,190,0.16), 0 18px 60px -26px rgba(80,255,190,0.75)',
            }}
          >
            <div className="absolute -top-16 start-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-emerald-400/20 blur-3xl anim-glow" />
            <div className="relative">
              <div className="text-[10px] tracking-[0.3em] text-emerald-200/70 font-black">{L('الكلمة السرية', 'SECRET WORD')}</div>
              <div
                className="font-display text-4xl sm:text-5xl md:text-6xl mt-3 text-white break-words"
                style={{ textShadow: '0 0 22px rgba(80,255,190,0.9), 0 0 64px rgba(80,255,190,0.45)' }}
              >
                {card.w}
              </div>
              <div className="mt-4 text-[11px] text-white/40 leading-relaxed">
                {L('وصّلها لفريقك — بلا ذكر الكلمات المحظورة ولا جذرها', 'Get your team to say it — without the banned words or their roots')}
              </div>
            </div>
          </section>

          {/* الكلمات المحظورة */}
          <section className="rounded-[28px] glass border-rose-400/25 p-4">
            <div className="flex items-center gap-2 text-rose-200 text-xs font-black mb-3 px-1">
              <Ban size={14} /> {L('ممنوع أن تقول', 'You cannot say')}
            </div>
            <div className="grid gap-2">
              {card.f.map((w) => (
                <div
                  key={w}
                  className="rounded-2xl border border-rose-400/45 bg-rose-500/10 px-4 py-3.5 text-center font-display text-xl text-rose-50"
                  style={{ boxShadow: 'inset 0 0 24px -14px rgba(255,80,120,0.9)' }}
                >
                  {w}
                </div>
              ))}
            </div>
            <p className="text-[10px] text-white/30 mt-3 text-center">
              {L('تخطّي أو خطأ يخصم من وقتك… لا من نقاطك', 'A skip or a miss costs you time, not points')}
            </p>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 z-30 px-3 pb-[calc(0.75rem_+_var(--sab))] pt-3 bg-gradient-to-t from-[#08040f] via-[#08040f]/94 to-transparent">
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-2.5">
          <button
            onClick={() => nextCard(false)}
            disabled={s.phase !== 'play'}
            className="rounded-2xl glass py-4 font-display text-lg text-white/80 flex items-center justify-center gap-2 active:scale-[0.97] disabled:opacity-40"
          >
            <SkipForward size={18} /> {L('تخطّي', 'Skip')}
          </button>
          <button
            onClick={() => nextCard(true)}
            disabled={s.phase !== 'play'}
            className="rounded-2xl py-4 font-display text-lg text-[#03140d] bg-gradient-to-l from-teal-300 via-emerald-400 to-lime-400 shadow-[0_10px_40px_-8px_rgba(52,211,153,0.85)] flex items-center justify-center gap-2 active:scale-[0.97] disabled:opacity-40"
          >
            <Check size={20} /> {L('صحيح', 'Correct')}
          </button>
        </div>
      </div>

      {s.phase === 'countdown' && (
        <div
          className="fixed inset-0 z-40 grid place-items-center bg-[#08040f]/92 backdrop-blur-md"
          style={{ height: 'var(--visual-height, 100dvh)' }}
        >
          <div className="text-center px-6">
            <div className="text-[11px] tracking-[0.3em] text-emerald-200/70 font-black mb-3">{L('استعد', 'GET READY')}</div>
            <div key={countdown} className="font-display text-8xl text-white anim-tick text-glow">
              {countdown > 0 ? countdown : L('يلا!', 'GO!')}
            </div>
            <div className="mt-4 text-xs text-white/45 max-w-[16rem] mx-auto leading-relaxed">
              {L(team.name + ' — اشرح أكبر عدد من الكلمات قبل انتهاء ' + s.duration + ' ثانية', team.name + ' — explain as many words as you can in ' + s.duration + ' seconds')}
              <ChevronRight size={12} className="inline mx-1" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ────────────────────────── الصفحة ────────────────────────── */
export default function GlowPage() {
  const navigate = useNavigate()
  const { addCoins } = useProfile()
  const [stage, setStage] = useState('loading')
  const [session, setSession] = useState(null)
  const [saved, setSaved] = useState(null)
  const [settings] = useState(loadSettings)
  const [lastConfig, setLastConfig] = useState(null)

  const isPlayable = (sv) =>
    !!sv && Array.isArray(sv.teams) && sv.teams.length > 1 && sv.duration && sv.roundsPerTeam

  useEffect(() => {
    let alive = true
    db.get('sessions', DOC)
      .then((row) => {
        if (!alive) return
        const sv = row && row[DOC]
        if (isPlayable(sv) && sv.phase && sv.phase !== 'finished') setSaved(sv)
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

  const start = (config) => {
    setLastConfig(config)
    setSaved(null)
    const next = buildSession(config)
    persist(next)
    setStage('play')
  }

  if (stage === 'loading') {
    return (
      <div className="min-h-full neon-bg grid place-items-center">
        <div className="text-5xl anim-float">✨</div>
      </div>
    )
  }

  if (stage === 'play' && session) {
    return (
      <GlowPlay
        session={session}
        persist={persist}
        addCoins={addCoins}
        onExit={() => navigate('/games')}
        onReplay={() => {
          const cfg = lastConfig || {
            names: session.teams.map((t) => t.name),
            duration: session.duration,
            roundsPerTeam: session.roundsPerTeam,
          }
          start(cfg)
        }}
        onEditSettings={() => { setSession(null); setStage('setup') }}
      />
    )
  }

  return (
    <Setup
      saved={saved}
      initial={settings}
      onStart={start}
      onResume={() => {
        sfx.tap()
        setLastConfig({ names: saved.teams.map((t) => t.name), duration: saved.duration, roundsPerTeam: saved.roundsPerTeam })
        setSession(saved)
        setStage('play')
      }}
      onDiscard={() => { sfx.tap(); setSaved(null) }}
    />
  )
}
