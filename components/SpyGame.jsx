import { useCallback, useEffect, useMemo, useState } from 'react'
import { X, Eye, ChevronLeft, ChevronRight, Vote as VoteIcon, Sparkles, Trophy, Crown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { Avatar, NeonButton } from './ui'
import { wordsForCategory, categoryById, categoryName } from '../gameData'
import { useLang } from '../i18n'
import { sfx } from '../hooks/useSfx'

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function makeRound(players, categoryId, number, lang) {
  const words = wordsForCategory(categoryId, lang)
  const word = words[Math.floor(Math.random() * words.length)]
  const others = words.filter((w) => w !== word)
  const options = shuffle([word, ...shuffle(others).slice(0, 3)])
  const spy = players[Math.floor(Math.random() * players.length)]
  return {
    number,
    word,
    spyId: spy.id,
    options,
    revealIndex: 0,
    voteOrder: shuffle(players.map((p) => p.id)),
    votes: {},
    guessed: null,
    result: null,
  }
}

export function buildSession({ players, categoryId, rounds, lang }) {
  const scores = {}
  players.forEach((p) => { scores[p.id] = 0 })
  return {
    categoryId,
    rounds,
    players,
    scores,
    currentRound: 0,
    phase: 'reveal',
    round: makeRound(players, categoryId, 1, lang),
    coinsAwarded: false,
    startedAt: new Date().toISOString(),
  }
}

function computeResult(session, guessed) {
  const r = session.round
  const tally = {}
  Object.values(r.votes).forEach((id) => { tally[id] = (tally[id] || 0) + 1 })
  const scores = { ...session.scores }
  const awards = []
  Object.entries(r.votes).forEach(([voter, target]) => {
    if (target === r.spyId) {
      scores[voter] = (scores[voter] || 0) + 10
      awards.push({ id: voter, points: 10, why: 'vote' })
    }
  })
  const spyCorrect = guessed === r.word
  if (spyCorrect) {
    scores[r.spyId] = (scores[r.spyId] || 0) + 10
    awards.push({ id: r.spyId, points: 10, why: 'spy' })
  }
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]
  return { scores, awards, spyCorrect, topId: top ? top[0] : null, topVotes: top ? top[1] : 0 }
}

function Header({ label, onExit }) {
  const { L } = useLang()
  return (
    <div className="sticky top-0 z-30 px-3 pt-3 pb-2 backdrop-blur-xl bg-[#08040f]/80 border-b border-white/5">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 grid place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-cyan-400/20 border border-white/10">🕵️</div>
          <span className="font-display text-lg text-glow">{label}</span>
        </div>
        <button
          onClick={() => { sfx.tap(); onExit() }}
          className="w-10 h-10 grid place-items-center rounded-xl glass text-white/60 active:scale-95"
          aria-label={L('خروج', 'Exit')}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  )
}

export default function SpyGame({ session, persist, onExit, onNewGame, addCoins }) {
  const { L, lang, dir } = useLang()
  const s = session
  const r = s.round
  const [revealed, setRevealed] = useState(false)
  const [count, setCount] = useState(3)
  const [spyGate, setSpyGate] = useState(false)

  const Next = dir === 'rtl' ? ChevronLeft : ChevronRight

  const apply = useCallback((patch) => {
    const next = typeof patch === 'function' ? patch(session) : { ...session, ...patch }
    persist(next)
  }, [session, persist])

  // إعادة ضبط الحالة المحلية عند كل لاعب/مرحلة
  useEffect(() => {
    setRevealed(false)
  }, [r.revealIndex, s.currentRound])
  useEffect(() => {
    setSpyGate(false)
  }, [s.phase, s.currentRound])

  // العد التنازلي
  useEffect(() => {
    if (s.phase !== 'countdown') return
    setCount(3)
    const t1 = setTimeout(() => { setCount(2); sfx.tick() }, 1000)
    const t2 = setTimeout(() => { setCount(1); sfx.tick() }, 2000)
    const t3 = setTimeout(() => { sfx.reveal(); apply({ phase: 'spyReveal' }) }, 3000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [s.phase])   // eslint-disable-line react-hooks/exhaustive-deps

  const players = s.players
  const byId = useMemo(() => {
    const map = {}
    players.forEach((p) => { map[p.id] = p })
    return map
  }, [players])

  const finish = useCallback(() => {
    if (!s.coinsAwarded) {
      addCoins(5)
      sfx.coin()
    }
    apply({ phase: 'finished', coinsAwarded: true })
  }, [s.coinsAwarded, addCoins, apply])

  const nextRound = () => {
    sfx.tap()
    const n = s.currentRound + 1
    if (n >= s.rounds) { finish(); return }
    apply({
      currentRound: n,
      phase: 'reveal',
      round: makeRound(players, s.categoryId, n + 1, lang),
    })
  }

  const castVote = (voterId, suspectId) => {
    sfx.flip()
    const votes = { ...r.votes, [voterId]: suspectId }
    if (Object.keys(votes).length >= players.length) {
      apply({ phase: 'countdown', round: { ...r, votes } })
    } else {
      apply({ round: { ...r, votes } })
    }
  }

  const answerSpy = (option) => {
    const result = computeResult(s, option)
    if (result.spyCorrect) sfx.win(); else sfx.wrong()
    apply({ phase: 'result', scores: result.scores, round: { ...r, guessed: option, result } })
  }

  const roundLabel = L('الجولة ' + (s.currentRound + 1) + ' من ' + s.rounds, 'Round ' + (s.currentRound + 1) + ' of ' + s.rounds)

  /* ───────────── كشف البطاقات ───────────── */
  if (s.phase === 'reveal') {
    const player = players[r.revealIndex]
    const isSpy = player.id === r.spyId
    const cat = categoryById(s.categoryId)
    const last = r.revealIndex >= players.length - 1
    return (
      <div className="min-h-full neon-bg flex flex-col">
        <Header label={roundLabel} onExit={onExit} />
        <div className="flex-1 flex flex-col items-center justify-center px-5 py-6 max-w-md w-full mx-auto">
          <div className="text-[11px] text-white/40 mb-3 tracking-widest">
            {r.revealIndex + 1} / {players.length}
          </div>

          {!revealed ? (
            <div className="w-full anim-pop">
              <div className="relative rounded-[32px] glass neon-cyan p-8 flex flex-col items-center gap-4 overflow-hidden">
                <div className="neon-grid absolute inset-0 opacity-40" />
                <Avatar id={player.avatar} size={92} />
                <div className="font-display text-3xl text-glow text-center">{player.name}</div>
                <p className="text-xs text-white/50 text-center leading-relaxed">
                  {L('خذ الجهاز، ولا تدع أحدًا يرى الشاشة', 'Take the phone — don’t let anyone see the screen')}
                </p>
                <NeonButton onClick={() => { sfx.flip(); setRevealed(true) }} variant="cyan" className="w-full mt-2 flex items-center justify-center gap-2">
                  <Eye size={18} /> {L('اكشف دوري', 'Reveal my role')}
                </NeonButton>
              </div>
            </div>
          ) : (
            <div className="w-full anim-pop">
              <div
                className={
                  'rounded-[32px] p-8 flex flex-col items-center gap-3 text-center ' +
                  (isSpy ? 'glass neon-pink' : 'glass neon-cyan')
                }
              >
                <Avatar id={player.avatar} size={64} />
                <div className="text-sm font-bold text-white/70">{player.name}</div>
                {isSpy ? (
                  <>
                    <div className="text-6xl my-1">🕵️</div>
                    <div className="font-display text-4xl text-fuchsia-300 text-glow">{L('أنت الجاسوس', 'You are the spy')}</div>
                    <p className="text-xs text-white/55 mt-1 leading-relaxed">
                      {L('لا تعرف الكلمة. الفئة هي ', 'You don’t know the word. The category is ')}
                      <span className="text-cyan-200 font-bold">{cat.emoji} {categoryName(cat, lang)}</span>
                      {L(' — تخمّن وتقلّد… ولا تُكشف.', ' — guess, blend in… don’t get caught.')}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-[11px] text-cyan-200/70 tracking-widest mt-2">{L('الكلمة السرية', 'SECRET WORD')}</div>
                    <div className="font-display text-4xl sm:text-5xl text-cyan-200 text-glow break-words">{r.word}</div>
                    <p className="text-xs text-white/45 mt-1">{cat.emoji} {categoryName(cat, lang)}</p>
                  </>
                )}
              </div>
              <NeonButton
                onClick={() => {
                  if (last) {
                    sfx.tap()
                    apply({ phase: 'discussion' })
                  } else {
                    setRevealed(false)
                    apply({ round: { ...r, revealIndex: r.revealIndex + 1 } })
                  }
                }}
                className="w-full mt-4 py-4 flex items-center justify-center gap-2"
              >
                {last ? L('انتهينا — لنبدأ الأسئلة', 'Done — start the questions') : L('تم، أخفِ الشاشة', 'OK, hide the screen')} <Next size={18} />
              </NeonButton>
            </div>
          )}
        </div>
      </div>
    )
  }

  /* ───────────── النقاش ───────────── */
  if (s.phase === 'discussion') {
    return (
      <div className="min-h-full neon-bg flex flex-col">
        <Header label={roundLabel} onExit={onExit} />
        <div className="flex-1 flex flex-col justify-center px-5 py-8 max-w-lg w-full mx-auto">
          <div className="text-center anim-rise">
            <div className="text-6xl mb-4 anim-float">💬</div>
            <h2 className="font-display text-3xl text-glow leading-snug">
              {L('اسألوا بعضكم سؤالًا واحدًا', 'Ask each other one question')}
            </h2>
            <p className="text-sm text-white/55 mt-3 leading-relaxed">
              {L(
                'كل لاعب يسأل لاعبًا آخر سؤالًا عن الكلمة… بطريقة لا تكشف أنه يعرفها. من يجاوب بغرابة؟ من يتجنّب النظر؟',
                'Each player asks someone else a question about the word — without revealing that you know it. Who answers oddly? Who avoids eye contact?',
              )}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 my-6">
            {players.map((p) => (
              <div key={p.id} className="flex flex-col items-center gap-1 w-16">
                <Avatar id={p.avatar} size={42} />
                <span className="text-[10px] text-white/50 truncate w-full text-center">{p.name}</span>
              </div>
            ))}
          </div>

          <NeonButton onClick={() => apply({ phase: 'vote' })} variant="pink" className="w-full py-4 flex items-center justify-center gap-2 text-xl">
            <VoteIcon size={20} /> {L('ابدأ التصويت', 'Start voting')}
          </NeonButton>
        </div>
      </div>
    )
  }

  /* ───────────── التصويت ───────────── */
  if (s.phase === 'vote') {
    const votedCount = Object.keys(r.votes).length
    const voter = byId[r.voteOrder[votedCount]] || players[0]
    const suspects = players.filter((p) => p.id !== voter.id)
    return (
      <div className="min-h-full neon-bg flex flex-col">
        <Header label={roundLabel} onExit={onExit} />
        <div className="flex-1 flex flex-col justify-center px-5 py-6 max-w-lg w-full mx-auto">
          <div className="text-center mb-5 anim-rise">
            <div className="text-[11px] text-white/40 mb-2">
              {L('التصويت ' + (votedCount + 1) + ' / ' + players.length, 'Vote ' + (votedCount + 1) + ' / ' + players.length)}
            </div>
            <div className="flex items-center justify-center gap-3">
              <Avatar id={voter.avatar} size={52} />
              <div className="text-start">
                <div className="font-display text-2xl text-glow">{voter.name}</div>
                <div className="text-[11px] text-cyan-200/70">{L('من هو الجاسوس في رأيك؟', 'Who do you think the spy is?')}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {suspects.map((p) => (
              <button
                key={p.id}
                onClick={() => castVote(voter.id, p.id)}
                className="rounded-2xl glass px-3 py-4 flex flex-col items-center gap-2 active:scale-95 transition hover:neon-pink"
              >
                <Avatar id={p.avatar} size={46} />
                <span className="text-sm font-bold truncate w-full text-center">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  /* ───────────── العد التنازلي ───────────── */
  if (s.phase === 'countdown') {
    return (
      <div className="min-h-full neon-bg flex flex-col">
        <Header label={roundLabel} onExit={onExit} />
        <div className="flex-1 grid place-items-center px-5">
          <div className="text-center">
            <div className="text-sm text-white/50 mb-6 tracking-widest">{L('كشف الجاسوس بعد', 'Unmasking in')}</div>
            <div key={count} className="anim-tick font-display text-[9rem] leading-none text-glow text-fuchsia-300">
              {count}
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ───────────── كشف الجاسوس ───────────── */
  if (s.phase === 'spyReveal') {
    const spy = byId[r.spyId]
    const tally = {}
    Object.values(r.votes).forEach((id) => { tally[id] = (tally[id] || 0) + 1 })
    const topId = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]
    const topPlayer = topId ? byId[topId[0]] : null
    const caught = topId ? topId[0] === r.spyId : false
    return (
      <div className="min-h-full neon-bg flex flex-col">
        <Header label={roundLabel} onExit={onExit} />
        <div className="flex-1 flex flex-col justify-center px-5 py-8 max-w-md w-full mx-auto text-center">
          <div className="anim-pop">
            <div className="text-sm text-white/50 mb-4">{L('الجاسوس كان…', 'The spy was…')}</div>
            <div className="rounded-[32px] glass neon-pink p-7 flex flex-col items-center gap-2">
              <div className="relative">
                <div className="absolute inset-0 blur-2xl bg-fuchsia-500/50 rounded-full anim-glow" />
                <Avatar id={spy.avatar} size={104} className="relative" />
              </div>
              <div className="font-display text-4xl text-fuchsia-200 text-glow mt-2">{spy.name}</div>
              <div className="text-[11px] text-white/45 mt-1">🕵️ {L('الجاسوس', 'The spy')}</div>
            </div>

            <div className="mt-4 rounded-2xl glass px-4 py-3 text-xs text-white/60 leading-relaxed">
              {topPlayer ? (
                <>
                  {L('أكثر من صوّت له: ', 'Most voted: ')}
                  <span className="text-white font-bold">{topPlayer.name}</span> ({topId[1]} {L('أصوات', 'votes')}) —{' '}
                  {caught
                    ? <span className="text-emerald-300 font-bold">{L('أصبتم!', 'You got them!')}</span>
                    : <span className="text-rose-300 font-bold">{L('أخطأتم، الجاسوس هرب', 'Wrong — the spy escaped')}</span>}
                </>
              ) : (
                <>{L('لم يصوّت أحد؟', 'Nobody voted?')}</>
              )}
            </div>
          </div>

          <NeonButton
            onClick={() => apply({ phase: 'spyQuestion' })}
            variant="pink"
            className="w-full mt-5 py-4 flex items-center justify-center gap-2 text-xl"
          >
            {L('سؤال الجاسوس', 'The spy’s question')} <Next size={20} />
          </NeonButton>
        </div>
      </div>
    )
  }

  /* ───────────── سؤال الجاسوس ───────────── */
  if (s.phase === 'spyQuestion') {
    const spy = byId[r.spyId]
    const cat = categoryById(s.categoryId)
    if (!spyGate) {
      return (
        <div className="min-h-full neon-bg flex flex-col">
          <Header label={roundLabel} onExit={onExit} />
          <div className="flex-1 flex flex-col justify-center px-5 py-8 max-w-md w-full mx-auto text-center">
            <div className="anim-pop">
              <Avatar id={spy.avatar} size={84} className="mx-auto" />
              <div className="font-display text-3xl mt-3 text-glow">{spy.name}</div>
              <p className="text-sm text-white/55 mt-2">
                {L('مرّر الجهاز إلى الجاسوس — سؤال أخير قبل كشف الكلمة', 'Pass the phone to the spy — one last question before the reveal')}
              </p>
              <NeonButton onClick={() => { sfx.flip(); setSpyGate(true) }} variant="cyan" className="w-full mt-6 py-4 text-xl">
                {L('أنا الجاسوس، اسألني', 'I’m the spy — ask me')}
              </NeonButton>
            </div>
          </div>
        </div>
      )
    }
    return (
      <div className="min-h-full neon-bg flex flex-col">
        <Header label={roundLabel} onExit={onExit} />
        <div className="flex-1 flex flex-col justify-center px-5 py-6 max-w-lg w-full mx-auto">
          <div className="text-center mb-5 anim-rise">
            <div className="text-[11px] text-cyan-200/70 tracking-widest mb-1">{L('سؤال للجاسوس', 'Question for the spy')}</div>
            <h2 className="font-display text-3xl text-glow">{L('ما هي الكلمة السرية؟', 'What is the secret word?')}</h2>
            <p className="text-[11px] text-white/40 mt-1">{cat.emoji} {L('الفئة: ', 'Category: ')}{categoryName(cat, lang)}</p>
          </div>
          <div className="grid gap-2.5">
            {r.options.map((opt) => (
              <button
                key={opt}
                onClick={() => answerSpy(opt)}
                className="rounded-2xl glass px-4 py-4 text-center font-display text-xl active:scale-[0.98] transition hover:neon-cyan"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  /* ───────────── نتيجة الجولة ───────────── */
  if (s.phase === 'result') {
    const spy = byId[r.spyId]
    const res = r.result || { scores: s.scores, awards: [], spyCorrect: false, topId: null, topVotes: 0 }
    const ranked = players
      .map((p) => ({ ...p, score: res.scores[p.id] || 0 }))
      .sort((a, b) => b.score - a.score)
    const lastRound = s.currentRound + 1 >= s.rounds
    return (
      <div className="min-h-full neon-bg">
        <Header label={roundLabel} onExit={onExit} />
        <div className="max-w-lg mx-auto w-full px-5 py-6 pb-14">
          <div className="text-center anim-pop">
            <div className="text-[11px] text-white/45 tracking-widest">{L('الكلمة كانت', 'The word was')}</div>
            <div className="font-display text-5xl text-cyan-200 text-glow mt-1 break-words">{r.word}</div>
          </div>

          <div className={'mt-5 rounded-3xl p-4 flex items-center gap-3 ' + (res.spyCorrect ? 'glass neon-pink' : 'glass neon-cyan')}>
            <Avatar id={spy.avatar} size={52} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-black">{spy.name} <span className="text-[10px] text-white/40">— {L('الجاسوس', 'the spy')}</span></div>
              <div className="text-[11px] text-white/55 mt-0.5">
                {res.spyCorrect ? L('✅ عرف الكلمة وحصل على 10 نقاط', '✅ Guessed the word — 10 points') : L('❌ لم يعرف الكلمة', '❌ Missed the word')}
                {r.guessed && r.guessed !== r.word ? L(' (اختار: ' + r.guessed + ')', ' (picked: ' + r.guessed + ')') : ''}
              </div>
            </div>
            {res.spyCorrect && <span className="text-amber-300 font-display text-xl">+10</span>}
          </div>

          <div className="mt-3 rounded-3xl glass p-4">
            <div className="text-[11px] text-white/45 mb-2 flex items-center gap-1.5">
              <Sparkles size={12} /> {L('نقاط هذه الجولة', 'This round’s points')}
            </div>
            {res.awards.length === 0 ? (
              <p className="text-xs text-white/40">
                {L('لا نقاط لأحد هذه الجولة — الجميع أخطأ الطريق.', 'No points this round — everyone missed.')}
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {res.awards.map((a, i) => {
                  const why = a.why === 'vote'
                    ? L('خمّن الجاسوس', 'Found the spy')
                    : a.why === 'spy'
                      ? L('الجاسوس عرف الكلمة', 'The spy got the word')
                      : a.why
                  return (
                    <div key={a.id + i} className="flex items-center gap-2 text-xs">
                      <Avatar id={byId[a.id] ? byId[a.id].avatar : 'spark'} size={26} />
                      <span className="font-bold">{byId[a.id] ? byId[a.id].name : '—'}</span>
                      <span className="text-white/40">{why}</span>
                      <span className="ms-auto text-amber-300 font-black">+{a.points}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="mt-3 rounded-3xl glass p-4">
            <div className="text-[11px] text-white/45 mb-2 flex items-center gap-1.5">
              <Trophy size={12} /> {L('الترتيب حتى الآن', 'Standings so far')}
            </div>
            <div className="flex flex-col gap-1.5">
              {ranked.map((p, i) => (
                <div key={p.id} className="flex items-center gap-2 text-xs">
                  <span className={'w-5 text-center font-black ' + (i === 0 ? 'text-amber-300' : 'text-white/35')}>{i + 1}</span>
                  <Avatar id={p.avatar} size={26} />
                  <span className="font-bold truncate">{p.name}</span>
                  <span className="ms-auto font-display text-base text-cyan-200 tabular-nums">{p.score}</span>
                </div>
              ))}
            </div>
          </div>

          <NeonButton onClick={nextRound} className="w-full mt-5 py-4 text-xl">
            {lastRound ? L('اعرض النتائج النهائية', 'Show final results') : L('الجولة التالية', 'Next round')}
          </NeonButton>
        </div>
      </div>
    )
  }

  /* ───────────── النهاية ───────────── */
  const ranked = players
    .map((p) => ({ ...p, score: s.scores[p.id] || 0 }))
    .sort((a, b) => b.score - a.score)
  const winner = ranked[0]
  return (
    <div className="min-h-full neon-bg">
      <Header label={L('النتائج النهائية', 'Final results')} onExit={onExit} />
      <div className="max-w-lg mx-auto w-full px-5 py-6 pb-16">
        <div className="text-center anim-pop">
          <div className="inline-grid place-items-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 to-yellow-600 text-4xl text-amber-950 mx-auto shadow-[0_0_50px_-6px_rgba(255,200,70,0.8)]">
            <Crown size={38} />
          </div>
          <div className="text-[11px] text-white/45 mt-3 tracking-widest">{L('الفائز', 'Winner')}</div>
          <div className="font-display text-4xl text-amber-200 text-glow mt-1">{winner ? winner.name : '—'}</div>
          <div className="text-sm text-white/50 mt-1">
            {L((winner ? winner.score : 0) + ' نقطة', (winner ? winner.score : 0) + ' points')}
          </div>
        </div>

        <div className="mt-5 rounded-3xl glass p-4 flex flex-col gap-2">
          {ranked.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2.5">
              <span className={'w-6 text-center font-black ' + (i === 0 ? 'text-amber-300' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-orange-400' : 'text-white/30')}>
                {i + 1}
              </span>
              <Avatar id={p.avatar} size={34} />
              <span className="font-bold text-sm truncate">{p.name}</span>
              <span className="ms-auto font-display text-lg text-cyan-200 tabular-nums">{p.score}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl bg-amber-400/10 border border-amber-300/25 px-4 py-3 text-center text-xs font-bold text-amber-200 flex items-center justify-center gap-2">
          <span className="grid place-items-center w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-yellow-600 text-[11px] text-amber-950">⛁</span>
          {L('أكملت الدور — حصلت على 5 عملات', 'Round completed — you earned 5 coins')}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <NeonButton onClick={onNewGame} variant="pink" className="py-3.5 flex items-center justify-center gap-2 text-base">
            <RotateCcw size={17} /> {L('دور جديد', 'New round')}
          </NeonButton>
          <NeonButton onClick={onExit} variant="ghost" className="py-3.5 text-base">
            {L('الرئيسية', 'Home')}
          </NeonButton>
        </div>
      </div>
    </div>
  )
}
